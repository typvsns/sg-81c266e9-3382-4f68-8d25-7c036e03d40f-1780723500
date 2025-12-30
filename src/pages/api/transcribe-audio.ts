import type { NextApiRequest, NextApiResponse } from "next";
import { extractAudioFromVideo, cleanupAudioFile } from "@/lib/audioExtractionServer";
import fs from "fs";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const rapidApiKey = process.env.RAPIDAPI_KEY;

  if (!rapidApiKey) {
    return res.status(500).json({
      error: "RapidAPI key not configured",
      message: "Please add RAPIDAPI_KEY to your .env.local file",
    });
  }

  let audioPath: string | undefined;

  try {
    const { videoUrl } = req.body;

    if (!videoUrl) {
      return res.status(400).json({ error: "Video URL is required" });
    }

    console.log("📝 Transcribing audio from URL:", videoUrl.substring(0, 100) + "...");

    // Step 1: Download the video
    console.log("⬇️ Downloading video...");
    const videoResponse = await fetch(videoUrl);
    
    if (!videoResponse.ok) {
      throw new Error(`Failed to download video: ${videoResponse.status} ${videoResponse.statusText}`);
    }

    const videoBuffer = Buffer.from(await videoResponse.arrayBuffer());
    console.log("✅ Video downloaded, size:", videoBuffer.length, "bytes");

    // Step 2: Extract audio to MP3
    console.log("🎵 Extracting audio...");
    const audioResult = await extractAudioFromVideo(videoBuffer);

    if (!audioResult.success || !audioResult.audioPath) {
      throw new Error(audioResult.error || "Failed to extract audio");
    }

    audioPath = audioResult.audioPath;
    console.log("✅ Audio extracted:", audioPath);

    // Step 3: Read the MP3 file
    const audioBuffer = fs.readFileSync(audioPath);
    console.log("✅ Audio file read, size:", audioBuffer.length, "bytes");

    // Step 4: Send to transcription API with multipart/form-data
    console.log("📡 Sending to transcription API...");
    
    const formData = new FormData();
    const audioBlob = new Blob([audioBuffer], { type: "audio/mpeg" });
    formData.append("audio_file", audioBlob, "audio.mp3");

    const response = await fetch(
      "https://speech-to-text24.p.rapidapi.com/transcribe",
      {
        method: "POST",
        headers: {
          "x-rapidapi-key": rapidApiKey,
          "x-rapidapi-host": "speech-to-text24.p.rapidapi.com",
        },
        body: formData,
      }
    );

    console.log("📡 Transcription API Status:", response.status);
    console.log("📡 Transcription API OK:", response.ok);

    const contentType = response.headers.get("content-type");
    console.log("📦 Transcription Response Content-Type:", contentType);

    if (!contentType || !contentType.includes("application/json")) {
      const responseText = await response.text();
      console.error("❌ Transcription API returned non-JSON:", responseText);
      throw new Error(`Transcription API error: ${responseText}`);
    }

    const data = await response.json();
    console.log("📦 Transcription Response:", JSON.stringify(data, null, 2));

    if (!response.ok || !data.text) {
      throw new Error(data.message || "Transcription failed");
    }

    // Step 5: Clean up the audio file
    await cleanupAudioFile(audioPath);
    console.log("🧹 Audio file cleaned up");

    return res.status(200).json({
      success: true,
      transcript: data.text || "",
      duration: data.transcription_info?.duration || audioResult.duration || 0,
      fullResponse: data,
    });
  } catch (error) {
    console.error("❌ Transcription error:", error);
    
    // Clean up audio file on error
    if (audioPath) {
      await cleanupAudioFile(audioPath);
    }

    return res.status(500).json({
      error: "Transcription failed",
      message: error instanceof Error ? error.message : "Unknown error",
      stack: process.env.NODE_ENV === "development" && error instanceof Error ? error.stack : undefined,
    });
  }
}