import fs from "fs";
import path from "path";
import { promisify } from "util";
import { exec } from "child_process";

const execPromise = promisify(exec);

export interface AudioExtractionResult {
  success: boolean;
  audioPath?: string;
  duration?: number;
  error?: string;
}

export async function extractAudioFromVideo(videoBuffer: Buffer): Promise<AudioExtractionResult> {
  const tempDir = path.join(process.cwd(), "tmp");
  
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }
  
  const videoPath = path.join(tempDir, `video_${Date.now()}.mp4`);
  const audioPath = path.join(tempDir, `audio_${Date.now()}.mp3`);
  
  try {
    fs.writeFileSync(videoPath, videoBuffer);
    
    const ffmpegCommand = `ffmpeg -i "${videoPath}" -vn -acodec libmp3lame -q:a 2 "${audioPath}"`;
    await execPromise(ffmpegCommand);
    
    const durationCommand = `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${audioPath}"`;
    const { stdout } = await execPromise(durationCommand);
    const duration = parseFloat(stdout.trim());
    
    fs.unlinkSync(videoPath);
    
    return {
      success: true,
      audioPath,
      duration: isNaN(duration) ? undefined : duration,
    };
  } catch (error) {
    if (fs.existsSync(videoPath)) {
      fs.unlinkSync(videoPath);
    }
    if (fs.existsSync(audioPath)) {
      fs.unlinkSync(audioPath);
    }
    
    return {
      success: false,
      error: error instanceof Error ? error.message : "Audio extraction failed",
    };
  }
}

export async function cleanupAudioFile(audioPath: string): Promise<void> {
  try {
    if (fs.existsSync(audioPath)) {
      fs.unlinkSync(audioPath);
    }
  } catch (error) {
    console.error("Failed to cleanup audio file:", error);
  }
}