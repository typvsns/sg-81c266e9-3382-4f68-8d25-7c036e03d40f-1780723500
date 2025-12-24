import ffmpeg from "fluent-ffmpeg";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";
import fs from "fs";
import path from "path";
import { promisify } from "util";

// Set FFmpeg path
ffmpeg.setFfmpegPath(ffmpegInstaller.path);

const writeFile = promisify(fs.writeFile);
const unlink = promisify(fs.unlink);
const mkdir = promisify(fs.mkdir);

interface AudioExtractionResult {
  success: boolean;
  audioPath?: string;
  error?: string;
  duration?: number;
}

/**
 * Extract audio from video file
 * Converts video to MP3 format optimized for speech transcription
 */
export async function extractAudioFromVideo(
  videoBuffer: Buffer,
  outputFileName: string = `audio_${Date.now()}.mp3`
): Promise<AudioExtractionResult> {
  const tempDir = path.join(process.cwd(), "tmp");
  const videoPath = path.join(tempDir, `video_${Date.now()}.mp4`);
  const audioPath = path.join(tempDir, outputFileName);

  try {
    // Ensure temp directory exists
    try {
      await mkdir(tempDir, { recursive: true });
    } catch (err) {
      // Directory might already exist, ignore error
    }

    console.log("📁 Writing video to temporary file...");
    await writeFile(videoPath, videoBuffer);
    console.log(`✅ Video saved: ${videoPath}`);

    // Extract audio using FFmpeg
    console.log("🎵 Extracting audio from video...");
    const duration = await new Promise<number>((resolve, reject) => {
      let audioDuration = 0;

      ffmpeg(videoPath)
        .outputOptions([
          "-vn", // No video
          "-acodec libmp3lame", // MP3 codec
          "-ac 1", // Mono audio (better for speech)
          "-ar 16000", // 16kHz sample rate (optimal for Whisper)
          "-ab 64k", // 64kbps bitrate (sufficient for speech)
        ])
        .on("codecData", (data) => {
          audioDuration = parseFloat(data.duration);
        })
        .on("end", () => {
          console.log("✅ Audio extraction complete");
          resolve(audioDuration);
        })
        .on("error", (err) => {
          console.error("❌ FFmpeg error:", err.message);
          reject(new Error(`FFmpeg extraction failed: ${err.message}`));
        })
        .save(audioPath);
    });

    // Clean up video file
    try {
      await unlink(videoPath);
      console.log("🗑️ Temporary video file cleaned up");
    } catch (err) {
      console.warn("⚠️ Could not delete temporary video file:", err);
    }

    console.log(`✅ Audio extracted successfully: ${audioPath}`);
    return {
      success: true,
      audioPath,
      duration,
    };
  } catch (error) {
    // Clean up any temporary files
    try {
      if (fs.existsSync(videoPath)) await unlink(videoPath);
      if (fs.existsSync(audioPath)) await unlink(audioPath);
    } catch (cleanupErr) {
      console.warn("⚠️ Cleanup error:", cleanupErr);
    }

    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("❌ Audio extraction failed:", errorMessage);
    return {
      success: false,
      error: errorMessage,
    };
  }
}

/**
 * Clean up temporary audio file
 */
export async function cleanupAudioFile(audioPath: string): Promise<void> {
  try {
    if (fs.existsSync(audioPath)) {
      await unlink(audioPath);
      console.log(`🗑️ Cleaned up audio file: ${audioPath}`);
    }
  } catch (error) {
    console.warn("⚠️ Could not delete audio file:", error);
  }
}

/**
 * Get audio duration without extracting
 */
export async function getAudioDuration(videoBuffer: Buffer): Promise<number> {
  const tempDir = path.join(process.cwd(), "tmp");
  const videoPath = path.join(tempDir, `video_${Date.now()}.mp4`);

  try {
    await mkdir(tempDir, { recursive: true });
    await writeFile(videoPath, videoBuffer);

    const duration = await new Promise<number>((resolve, reject) => {
      ffmpeg.ffprobe(videoPath, (err, metadata) => {
        if (err) {
          reject(err);
        } else {
          resolve(metadata.format.duration || 0);
        }
      });
    });

    await unlink(videoPath);
    return duration;
  } catch (error) {
    console.error("❌ Could not get audio duration:", error);
    return 0;
  }
}