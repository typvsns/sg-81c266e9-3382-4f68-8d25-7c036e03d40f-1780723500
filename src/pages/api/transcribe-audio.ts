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

  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) {
    return res.status(500).json({ 
      error: "RapidAPI key not configured",
      message: "Please add RAPIDAPI_KEY to your .env.local file"
    });
  }

  try {
    const { audioUrl, platform } = req.body;

    if (!audioUrl) {
      return res.status(400).json({ error: "Audio URL is required" });
    }

    console.log("🎤 Transcribing audio from URL:", audioUrl);

    // Download the audio file from Supabase
    console.log("📥 Downloading audio file from Supabase...");
    const audioResponse = await fetch(audioUrl);
    if (!audioResponse.ok) {
      throw new Error(`Failed to download audio: ${audioResponse.statusText}`);
    }
    
    const audioBuffer = await audioResponse.arrayBuffer();
    const audioBlob = new Blob([audioBuffer], { type: "audio/wav" });
    console.log("✅ Audio downloaded:", audioBlob.size, "bytes");

    // Create FormData with the audio file
    const formData = new FormData();
    formData.append("audio", audioBlob, "audio.wav");

    console.log("📤 Sending audio file to speech-to-text24 API...");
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