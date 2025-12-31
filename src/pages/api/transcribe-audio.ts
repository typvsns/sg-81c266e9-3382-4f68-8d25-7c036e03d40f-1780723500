import type { NextApiRequest, NextApiResponse } from "next";
import fs from "fs";
import path from "path";
import OpenAI from "openai";
import ffmpegStatic from "ffmpeg-static";
import ffmpeg from "fluent-ffmpeg";

// Set the FFmpeg path
if (ffmpegStatic) {
  ffmpeg.setFfmpegPath(ffmpegStatic);
}

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "50mb",
    },
  },
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Check if OpenAI API key is configured
  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({
      error: "OpenAI API key not configured",
      message: "Please add OPENAI_API_KEY to your .env.local file",
    });
  }

  let videoPath: string | null = null;
  let audioPath: string | null = null;

  try {
    const { videoUrl } = req.body;

    if (!videoUrl) {
      return res.status(400).json({ error: "Video URL is required" });
    }

    console.log("🎬 Starting transcription for video:", videoUrl);

    // Step 1: Download the video file
    console.log("⬇️ Downloading video...");
    const videoResponse = await fetch(videoUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
      },
    });
    
    if (!videoResponse.ok) {
      throw new Error(`Failed to download video: ${videoResponse.statusText}`);
    }

    const videoBuffer = await videoResponse.arrayBuffer();
    const buffer = Buffer.from(videoBuffer);

    // Create temp directory if it doesn't exist
    const tempDir = path.join(process.cwd(), "temp");
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    // Save video to temp file
    const videoFilename = `video_${Date.now()}.mp4`;
    videoPath = path.join(tempDir, videoFilename);
    fs.writeFileSync(videoPath, buffer);
    console.log("✅ Video downloaded:", videoPath);

    // Step 2: Extract audio using FFmpeg
    console.log("🎵 Extracting audio with FFmpeg...");
    const audioFilename = `audio_${Date.now()}.mp3`;
    audioPath = path.join(tempDir, audioFilename);

    await new Promise<void>((resolve, reject) => {
      ffmpeg(videoPath!)
        .noVideo()
        .audioCodec("libmp3lame")
        .audioBitrate("128k")
        .toFormat("mp3")
        .on("end", () => {
          console.log("✅ Audio extraction complete:", audioPath);
          resolve();
        })
        .on("error", (err) => {
          console.error("❌ FFmpeg error:", err);
          reject(err);
        })
        .save(audioPath);
    });

    // Step 3: Get audio duration
    const audioDuration = await new Promise<number>((resolve, reject) => {
      ffmpeg.ffprobe(audioPath!, (err, metadata) => {
        if (err) {
          reject(err);
        } else {
          resolve(metadata.format.duration || 0);
        }
      });
    });

    console.log(`⏱️ Audio duration: ${audioDuration.toFixed(2)}s`);

    // Step 4: Transcribe with OpenAI Whisper
    console.log("🎤 Transcribing with OpenAI Whisper...");
    
    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(audioPath),
      model: "whisper-1",
      response_format: "verbose_json", // Get detailed response with timestamps
    });

    console.log("✅ Transcription complete!");

    // Clean up temp files
    if (videoPath && fs.existsSync(videoPath)) {
      fs.unlinkSync(videoPath);
      console.log("🧹 Cleaned up video file");
    }
    if (audioPath && fs.existsSync(audioPath)) {
      fs.unlinkSync(audioPath);
      console.log("🧹 Cleaned up audio file");
    }

    return res.status(200).json({
      success: true,
      transcript: transcription.text,
      duration: audioDuration,
      language: transcription.language,
      segments: transcription.segments, // Optional: word-level timestamps
    });
  } catch (error) {
    console.error("❌ Transcription error:", error);

    // Clean up temp files on error
    try {
      if (videoPath && fs.existsSync(videoPath)) {
        fs.unlinkSync(videoPath);
      }
      if (audioPath && fs.existsSync(audioPath)) {
        fs.unlinkSync(audioPath);
      }
    } catch (cleanupError) {
      console.error("⚠️ Failed to clean up temp files:", cleanupError);
    }

    return res.status(500).json({
      error: "Transcription failed",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
}