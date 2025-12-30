import type { NextApiRequest, NextApiResponse } from "next";
import * as https from "https";
import * as http from "http";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

interface SpeechToTextResponse {
  success: boolean;
  text?: string;
  duration?: number;
  error?: string;
}

function downloadFile(url: string, destPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith("https") ? https : http;
    
    protocol.get(url, (response) => {
      if (response.statusCode === 302 || response.statusCode === 301) {
        const redirectUrl = response.headers.location;
        if (redirectUrl) {
          downloadFile(redirectUrl, destPath).then(resolve).catch(reject);
          return;
        }
      }

      if (response.statusCode !== 200) {
        reject(new Error(`Failed to download: ${response.statusCode}`));
        return;
      }

      const fileStream = fs.createWriteStream(destPath);
      response.pipe(fileStream);

      fileStream.on("finish", () => {
        fileStream.close();
        resolve();
      });

      fileStream.on("error", (err) => {
        fs.unlink(destPath, () => {});
        reject(err);
      });
    }).on("error", reject);
  });
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.RAPIDAPI_KEY;

  if (!apiKey) {
    console.error("❌ RAPIDAPI_KEY not found in environment");
    return res.status(500).json({
      error: "RapidAPI key not configured",
      message: "Please add RAPIDAPI_KEY to your .env.local file",
    });
  }

  const tempFile = path.join(os.tmpdir(), `video_${Date.now()}.mp4`);

  try {
    const { videoUrl, platform } = req.body;

    if (!videoUrl) {
      return res.status(400).json({ error: "Video URL is required" });
    }

    console.log("📥 Downloading video from:", videoUrl.substring(0, 100) + "...");
    
    // Download the video file
    await downloadFile(videoUrl, tempFile);
    
    console.log("✅ Video downloaded to temp file");

    // Read the video file and convert to base64
    const videoBuffer = fs.readFileSync(tempFile);
    const videoBase64 = videoBuffer.toString("base64");
    
    console.log("📦 Video file size:", (videoBuffer.length / 1024 / 1024).toFixed(2), "MB");
    console.log("🎤 Sending to speech-to-text24 API...");

    // Call speech-to-text24 API
    const apiUrl = "https://speech-to-text24.p.rapidapi.com/text";
    
    const apiResponse = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-rapidapi-host": "speech-to-text24.p.rapidapi.com",
        "x-rapidapi-key": apiKey,
      },
      body: JSON.stringify({
        url: "", // Empty URL since we're sending base64
        file: videoBase64,
        language: "en",
      }),
    });

    console.log("📡 API Response Status:", apiResponse.status);

    if (!apiResponse.ok) {
      const errorText = await apiResponse.text();
      console.error("❌ Speech-to-text24 API Error:", errorText);
      return res.status(apiResponse.status).json({
        error: "Transcription failed",
        details: errorText,
      });
    }

    const data: SpeechToTextResponse = await apiResponse.json();
    console.log("📦 API Response Data:", data);

    if (!data.success || !data.text) {
      return res.status(500).json({
        error: "No transcription returned",
        details: data.error || "Unknown error",
      });
    }

    console.log("✅ Transcription successful!");
    console.log("📝 Transcript length:", data.text.length, "characters");
    console.log("⏱️ Duration:", data.duration, "seconds");

    return res.status(200).json({
      success: true,
      text: data.text,
      duration: data.duration,
    });
  } catch (error) {
    console.error("❌ Transcription error:", error);
    return res.status(500).json({
      error: "Transcription failed",
      message: error instanceof Error ? error.message : "Unknown error",
      stack: process.env.NODE_ENV === "development" && error instanceof Error ? error.stack : undefined,
    });
  } finally {
    // Clean up temp file
    if (fs.existsSync(tempFile)) {
      try {
        fs.unlinkSync(tempFile);
        console.log("🧹 Cleaned up temp file");
      } catch (err) {
        console.error("⚠️ Failed to clean up temp file:", err);
      }
    }
  }
}
