import type { NextApiRequest, NextApiResponse } from "next";
import OpenAI from "openai";
import fs from "fs";
import path from "path";
import { exec } from "child_process";
import { promisify } from "util";

const execPromise = promisify(exec);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "",
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const tempDir = path.join(process.cwd(), "temp");
  let videoPath: string | null = null;
  let audioPath: string | null = null;

  try {
    const { videoUrl, platform } = req.body;

    if (!videoUrl) {
      return res.status(400).json({ error: "Video URL is required" });
    }

    console.log("🎤 Starting audio transcription for:", videoUrl);
    console.log("📱 Platform:", platform || "unknown");

    // Create temp directory if it doesn't exist
    if (!fs.existsSync(tempDir)) {
      console.log("📁 Creating temp directory:", tempDir);
      fs.mkdirSync(tempDir, { recursive: true });
    }

    // Generate unique filenames
    const timestamp = Date.now();
    videoPath = path.join(tempDir, `video_${timestamp}.mp4`);
    audioPath = path.join(tempDir, `audio_${timestamp}.mp3`);

    console.log("📁 Video path:", videoPath);
    console.log("📁 Audio path:", audioPath);

    // Step 1: Download the video file with platform-specific headers
    console.log("⬇️ Downloading video...");
    console.log("🔗 Video URL to download:", videoUrl);
    
    const headers: Record<string, string> = {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Accept": "video/webm,video/ogg,video/*;q=0.9,application/ogg;q=0.7,audio/*;q=0.6,*/*;q=0.5",
      "Accept-Language": "en-US,en;q=0.9",
      "Accept-Encoding": "identity",
      "Connection": "keep-alive",
      "Sec-Fetch-Dest": "video",
      "Sec-Fetch-Mode": "no-cors",
      "Sec-Fetch-Site": "cross-site",
    };

    // Add platform-specific headers
    if (platform === "tiktok") {
      headers["Referer"] = "https://www.tiktok.com/";
      headers["Origin"] = "https://www.tiktok.com";
      console.log("🎵 Using TikTok-specific headers");
    }

    console.log("🌐 Request headers:", Object.keys(headers));

    // Use native fetch API instead of axios for better URL handling
    try {
      const videoResponse = await fetch(videoUrl, {
        method: "GET",
        headers,
      });

      if (!videoResponse.ok) {
        throw new Error(`Failed to download video: HTTP ${videoResponse.status} ${videoResponse.statusText}`);
      }

      console.log("✅ Video download started, status:", videoResponse.status);

      // Convert response to buffer
      const arrayBuffer = await videoResponse.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      
      console.log("📦 Video size:", buffer.length, "bytes");

      // Save to temp file
      fs.writeFileSync(videoPath, buffer);

      console.log("✅ Video downloaded successfully");
      console.log("📊 Video file size:", fs.statSync(videoPath).size, "bytes");
    } catch (downloadError) {
      console.error("❌ Video download failed:", downloadError);
      console.error("❌ Download error details:", {
        message: downloadError instanceof Error ? downloadError.message : "Unknown",
        stack: downloadError instanceof Error ? downloadError.stack : undefined
      });
      throw new Error(`Error downloading video: ${downloadError instanceof Error ? downloadError.message : "Unknown error"}`);
    }

    // Step 2: Extract audio from video using ffmpeg
    console.log("🎵 Extracting audio from video...");
    
    try {
      const ffmpegCommand = `ffmpeg -i "${videoPath}" -vn -acodec libmp3lame -q:a 2 "${audioPath}"`;
      console.log("🔧 FFmpeg command:", ffmpegCommand);
      
      const { stdout, stderr } = await execPromise(ffmpegCommand);
      
      console.log("✅ Audio extracted successfully");
      console.log("📊 Audio file size:", fs.statSync(audioPath).size, "bytes");
      
      if (stderr) {
        console.log("📋 FFmpeg output:", stderr.substring(0, 500));
      }
    } catch (ffmpegError) {
      console.error("❌ FFmpeg extraction failed:", ffmpegError);
      console.error("❌ FFmpeg error details:", {
        message: ffmpegError instanceof Error ? ffmpegError.message : "Unknown",
        stack: ffmpegError instanceof Error ? ffmpegError.stack : undefined
      });
      throw new Error("Failed to extract audio from video");
    }

    // Step 3: Get audio duration
    console.log("⏱️ Getting audio duration...");
    let duration = 0;
    try {
      const { stdout } = await execPromise(
        `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${audioPath}"`
      );
      duration = Math.round(parseFloat(stdout.trim()));
      console.log(`✅ Audio duration: ${duration} seconds`);
    } catch (durationError) {
      console.warn("⚠️ Could not get audio duration:", durationError);
    }

    // Step 4: Transcribe with OpenAI Whisper
    console.log("🤖 Transcribing with OpenAI Whisper...");
    console.log("🔑 OpenAI API Key present:", !!process.env.OPENAI_API_KEY);
    
    const audioFile = fs.createReadStream(audioPath);
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: "whisper-1",
      response_format: "text",
      language: "en",
    });

    console.log("✅ Transcription complete");
    console.log("📝 Transcript length:", transcription.length);
    console.log("📝 Transcript preview:", transcription.substring(0, 200) + "...");

    // Cleanup temp files
    console.log("🧹 Cleaning up temp files...");
    if (videoPath && fs.existsSync(videoPath)) {
      fs.unlinkSync(videoPath);
    }
    if (audioPath && fs.existsSync(audioPath)) {
      fs.unlinkSync(audioPath);
    }

    return res.status(200).json({
      success: true,
      transcript: transcription,
      duration,
    });
  } catch (error) {
    console.error("❌ Transcription error:", error);

    // Cleanup temp files on error
    if (videoPath && fs.existsSync(videoPath)) {
      try {
        fs.unlinkSync(videoPath);
      } catch (e) {
        console.error("Failed to cleanup video file:", e);
      }
    }
    if (audioPath && fs.existsSync(audioPath)) {
      try {
        fs.unlinkSync(audioPath);
      } catch (e) {
        console.error("Failed to cleanup audio file:", e);
      }
    }

    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    
    return res.status(500).json({
      error: "Failed to transcribe audio",
      message: errorMessage,
      details: error instanceof Error ? error.stack : undefined,
    });
  }
}