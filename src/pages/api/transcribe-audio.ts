import type { NextApiRequest, NextApiResponse } from "next";
import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "ffmpeg-static";
import { Readable } from "stream";
import fs from "fs";
import path from "path";
import os from "os";

// Set FFmpeg path
if (ffmpegPath) {
  ffmpeg.setFfmpegPath(ffmpegPath);
}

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

  let tempVideoPath: string | null = null;
  let tempAudioPath: string | null = null;

  try {
    const { videoUrl } = req.body;

    if (!videoUrl) {
      return res.status(400).json({ error: "Video URL is required" });
    }

    console.log("📥 Downloading video from URL...");
    
    // Download the video file
    const videoResponse = await fetch(videoUrl);
    if (!videoResponse.ok) {
      throw new Error(`Failed to download video: ${videoResponse.statusText}`);
    }

    const videoBuffer = await videoResponse.arrayBuffer();
    console.log("✅ Video downloaded, size:", videoBuffer.byteLength, "bytes");

    // Save video to temporary file
    tempVideoPath = path.join(os.tmpdir(), `video-${Date.now()}.mp4`);
    fs.writeFileSync(tempVideoPath, Buffer.from(videoBuffer));
    console.log("💾 Video saved to:", tempVideoPath);

    // Extract audio using FFmpeg
    tempAudioPath = path.join(os.tmpdir(), `audio-${Date.now()}.mp3`);
    console.log("🎵 Extracting audio to MP3...");

    await new Promise<void>((resolve, reject) => {
      ffmpeg(tempVideoPath!)
        .toFormat("mp3")
        .audioBitrate(128)
        .on("start", (commandLine) => {
          console.log("🔧 FFmpeg command:", commandLine);
        })
        .on("progress", (progress) => {
          console.log("⏳ Processing:", progress.percent?.toFixed(2) + "%");
        })
        .on("end", () => {
          console.log("✅ Audio extraction complete");
          resolve();
        })
        .on("error", (err) => {
          console.error("❌ FFmpeg error:", err);
          reject(err);
        })
        .save(tempAudioPath!);
    });

    // Read the extracted audio file
    const audioBuffer = fs.readFileSync(tempAudioPath);
    console.log("✅ Audio file size:", audioBuffer.byteLength, "bytes");

    // Create FormData and send to transcription API
    const audioBlob = new Blob([audioBuffer], { type: "audio/mpeg" });
    const formData = new FormData();
    formData.append("audio_file", audioBlob, "audio.mp3");

    console.log("📤 Sending audio file to speech-to-text24 API...");

    const transcriptionResponse = await fetch(
      "https://speech-to-text24.p.rapidapi.com/api/v1/transcribe",
      {
        method: "POST",
        headers: {
          "X-RapidAPI-Key": rapidApiKey,
          "X-RapidAPI-Host": "speech-to-text24.p.rapidapi.com",
        },
        body: formData,
      }
    );

    console.log("📦 Transcription Response Status:", transcriptionResponse.status);

    if (!transcriptionResponse.ok) {
      const errorText = await transcriptionResponse.text();
      console.error("❌ Transcription API error:", errorText);
      throw new Error(`Transcription failed: ${transcriptionResponse.statusText}`);
    }

    const transcriptionData = await transcriptionResponse.json();
    console.log("✅ Transcription successful");

    const transcript = transcriptionData.text || transcriptionData.transcript || "";
    const duration = transcriptionData.duration || 0;

    console.log("✅ Transcript length:", transcript.length, "characters");
    console.log("✅ Duration:", duration, "seconds");

    return res.status(200).json({
      success: true,
      transcript,
      duration,
    });
  } catch (error) {
    console.error("❌ Transcription error:", error);
    return res.status(500).json({
      error: "Transcription failed",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  } finally {
    // Clean up temporary files
    if (tempVideoPath && fs.existsSync(tempVideoPath)) {
      try {
        fs.unlinkSync(tempVideoPath);
        console.log("🗑️ Cleaned up video file");
      } catch (err) {
        console.error("⚠️ Failed to clean up video file:", err);
      }
    }
    if (tempAudioPath && fs.existsSync(tempAudioPath)) {
      try {
        fs.unlinkSync(tempAudioPath);
        console.log("🗑️ Cleaned up audio file");
      } catch (err) {
        console.error("⚠️ Failed to clean up audio file:", err);
      }
    }
  }
}