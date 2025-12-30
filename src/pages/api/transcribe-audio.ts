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
  console.log("🎤 [Transcribe API] Request received");
  
  if (req.method !== "POST") {
    console.log("❌ [Transcribe API] Method not allowed:", req.method);
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.RAPIDAPI_KEY;
  console.log("🔑 [Transcribe API] API key check:", { 
    hasKey: !!apiKey, 
    keyLength: apiKey?.length 
  });

  if (!apiKey || apiKey === "your_rapidapi_key_here") {
    console.log("❌ [Transcribe API] Invalid API key");
    return res.status(500).json({ 
      error: "RapidAPI key not configured",
      message: "Please add RAPIDAPI_KEY to your .env.local file"
    });
  }

  try {
    const { videoUrl } = req.body;
    console.log("📹 [Transcribe API] Video URL:", videoUrl);

    if (!videoUrl) {
      console.log("❌ [Transcribe API] No video URL provided");
      return res.status(400).json({ error: "Video URL is required" });
    }

    console.log("📥 [Transcribe API] Starting video download...");

    // Download video to a temporary file
    const tempFilePath = path.join(process.cwd(), "uploads", `temp_${Date.now()}.mp4`);
    
    // Ensure uploads directory exists
    const uploadsDir = path.join(process.cwd(), "uploads");
    if (!fs.existsSync(uploadsDir)) {
      console.log("📁 [Transcribe API] Creating uploads directory");
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    await downloadFile(videoUrl, tempFilePath);
    console.log("✅ [Transcribe API] Video downloaded to:", tempFilePath);

    // Read the file and convert to base64
    console.log("🔄 [Transcribe API] Reading file and converting to base64...");
    const fileBuffer = fs.readFileSync(tempFilePath);
    const base64Data = fileBuffer.toString("base64");
    console.log("✅ [Transcribe API] File converted to base64, size:", base64Data.length, "chars");

    // Send to speech-to-text24 API
    console.log("🎤 [Transcribe API] Sending to speech-to-text24 API...");
    const transcriptionResponse = await fetch(
      "https://speech-to-text24.p.rapidapi.com/text",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-rapidapi-host": "speech-to-text24.p.rapidapi.com",
          "x-rapidapi-key": apiKey,
        },
        body: JSON.stringify({
          url: "",
          file: base64Data,
          language: "en",
        }),
      }
    );

    console.log("📊 [Transcribe API] API response status:", transcriptionResponse.status);

    if (!transcriptionResponse.ok) {
      const errorText = await transcriptionResponse.text();
      console.error("❌ [Transcribe API] API error:", errorText);
      
      // Clean up temp file
      try {
        fs.unlinkSync(tempFilePath);
        console.log("🗑️ [Transcribe API] Temp file cleaned up");
      } catch (err) {
        console.error("⚠️ [Transcribe API] Failed to clean up temp file:", err);
      }
      
      return res.status(transcriptionResponse.status).json({
        error: "Transcription failed",
        details: errorText,
      });
    }

    const data = await transcriptionResponse.json();
    console.log("✅ [Transcribe API] Transcription successful:", JSON.stringify(data).substring(0, 200));

    // Clean up temp file
    try {
      fs.unlinkSync(tempFilePath);
      console.log("🗑️ [Transcribe API] Temp file cleaned up");
    } catch (err) {
      console.error("⚠️ [Transcribe API] Failed to clean up temp file:", err);
    }

    return res.status(200).json({
      success: true,
      transcript: data.text || data.transcription || "",
      fullResponse: data,
    });
  } catch (error) {
    console.error("💥 [Transcribe API] Fatal error:", error);
    return res.status(500).json({
      error: "Internal server error",
      message: error instanceof Error ? error.message : "Unknown error",
      stack: process.env.NODE_ENV === "development" && error instanceof Error ? error.stack : undefined,
    });
  }
}
