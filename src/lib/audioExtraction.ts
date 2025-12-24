import ffmpeg from "fluent-ffmpeg";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";
import fs from "fs";
import path from "path";
import { promisify } from "util";
import { getVideoDurationInSeconds } from "get-video-duration";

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
 * Probe video file to get accurate duration using get-video-duration
 * This works without FFmpeg/FFprobe installation
 */
async function probeVideoDuration(videoPath: string): Promise<number> {
  try {
    console.log(`🔍 Probing video duration: ${videoPath}`);
    const duration = await getVideoDurationInSeconds(videoPath);
    console.log(`✅ Video duration detected: ${duration.toFixed(2)}s`);
    return duration;
  } catch (err) {
    console.error("❌ Duration probe error:", err);
    throw new Error(`Failed to probe video duration: ${err instanceof Error ? err.message : 'Unknown error'}`);
  }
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
    // Validate input
    if (!videoBuffer || videoBuffer.length === 0) {
      throw new Error("Video buffer is empty or invalid");
    }

    console.log(`📊 Input video buffer size: ${(videoBuffer.length / 1024 / 1024).toFixed(2)}MB`);

    // Ensure temp directory exists
    try {
      await mkdir(tempDir, { recursive: true });
      console.log(`📁 Temp directory ready: ${tempDir}`);
    } catch (err) {
      console.warn("⚠️ Temp directory might already exist:", err);
    }

    console.log("📁 Writing video to temporary file...");
    await writeFile(videoPath, videoBuffer);
    
    // Verify video file was written
    if (!fs.existsSync(videoPath)) {
      throw new Error("Failed to write video file to disk");
    }
    
    const videoStats = fs.statSync(videoPath);
    console.log(`✅ Video saved: ${videoPath} (${(videoStats.size / 1024 / 1024).toFixed(2)}MB)`);

    // CRITICAL: Probe video duration FIRST using ffprobe
    console.log("🔍 Probing video duration with ffprobe...");
    const probedDuration = await probeVideoDuration(videoPath);
    console.log(`✅ Video duration detected: ${probedDuration}s`);

    // Extract audio using FFmpeg
    console.log("🎵 Starting FFmpeg audio extraction...");
    console.log(`🔧 FFmpeg path: ${ffmpegInstaller.path}`);
    
    await new Promise<void>((resolve, reject) => {
      let hasError = false;

      const ffmpegCommand = ffmpeg(videoPath)
        .outputOptions([
          "-vn", // No video
          "-acodec libmp3lame", // MP3 codec
          "-ac 1", // Mono audio (better for speech)
          "-ar 16000", // 16kHz sample rate (optimal for Whisper)
          "-ab 64k", // 64kbps bitrate (sufficient for speech)
        ])
        .on("start", (commandLine) => {
          console.log("🚀 FFmpeg command:", commandLine);
        })
        .on("progress", (progress) => {
          if (progress.percent) {
            console.log(`⏳ FFmpeg progress: ${Math.round(progress.percent)}%`);
          }
        })
        .on("end", () => {
          if (!hasError) {
            console.log("✅ FFmpeg extraction complete");
            
            // Verify output file exists
            if (!fs.existsSync(audioPath)) {
              reject(new Error("FFmpeg completed but audio file was not created"));
            } else {
              const audioStats = fs.statSync(audioPath);
              console.log(`✅ Audio file created: ${(audioStats.size / 1024).toFixed(2)}KB`);
              resolve();
            }
          }
        })
        .on("error", (err, stdout, stderr) => {
          hasError = true;
          console.error("❌ FFmpeg error:", err.message);
          console.error("📋 FFmpeg stdout:", stdout);
          console.error("📋 FFmpeg stderr:", stderr);
          reject(new Error(`FFmpeg extraction failed: ${err.message}`));
        })
        .save(audioPath);

      // Timeout after 2 minutes
      setTimeout(() => {
        if (!hasError) {
          hasError = true;
          ffmpegCommand.kill("SIGKILL");
          reject(new Error("FFmpeg extraction timed out after 2 minutes"));
        }
      }, 120000);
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
      duration: probedDuration, // Use the probed duration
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