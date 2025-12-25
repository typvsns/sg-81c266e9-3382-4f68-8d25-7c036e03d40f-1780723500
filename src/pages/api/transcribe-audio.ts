import type { NextApiRequest, NextApiResponse } from "next";
import { extractAudioFromVideo, cleanupAudioFile } from "@/lib/audioExtractionServer";
import fs from "fs";

interface VidNavigatorTranscriptSegment {
  text: string;
  start: number;
  end: number;
}

interface VidNavigatorResponse {
  status: string;
  data: {
    video_info: {
      title: string;
      duration: number;
      available_languages?: string[];
    };
    transcript: VidNavigatorTranscriptSegment[] | string;
  };
}

/**
 * Transcribe audio from video URL
 * - YouTube videos: Use VidNavigator's dedicated YouTube transcript API
 * - Other platforms: Fall back to audio extraction + Whisper
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { videoUrl, videoId, platform } = req.body;

  if (!videoUrl) {
    return res.status(400).json({ error: "Video URL is required" });
  }

  console.log("\n" + "=".repeat(80));
  console.log("🎤 TRANSCRIPTION API REQUEST");
  console.log("=".repeat(80));
  console.log("📥 Video URL:", videoUrl);
  console.log("🎬 Video ID:", videoId || "N/A");
  console.log("🌐 Platform:", platform || "Unknown");
  console.log("=".repeat(80) + "\n");

  // STRATEGY 1: YouTube videos → Use VidNavigator's YouTube transcript API
  if (platform === "youtube" || videoUrl.includes("youtube.com") || videoUrl.includes("youtu.be")) {
    return handleYouTubeTranscription(videoUrl, res);
  }

  // STRATEGY 2: Other platforms → Fall back to audio extraction + Whisper
  return handleAudioExtractionTranscription(videoUrl, res);
}

/**
 * Handle YouTube transcription using VidNavigator's dedicated API via RapidAPI
 */
async function handleYouTubeTranscription(
  videoUrl: string,
  res: NextApiResponse
) {
  const rapidApiKey = process.env.RAPID_API_KEY;
  if (!rapidApiKey) {
    console.error("❌ RAPID_API_KEY not found in environment variables");
    return res.status(500).json({ 
      error: "RapidAPI key not configured",
      details: "Please add RAPID_API_KEY to your environment variables"
    });
  }

  console.log("✅ RapidAPI key found");
  console.log("🎯 Using VidNavigator YouTube Transcript API via RapidAPI...");

  try {
    // Call VidNavigator's YouTube transcript API via RapidAPI
    const vidnavigatorResponse = await fetch(
      "https://video-transcript-scraper.p.rapidapi.com/transcript/youtube",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-rapidapi-host": "video-transcript-scraper.p.rapidapi.com",
          "x-rapidapi-key": rapidApiKey,
        },
        body: JSON.stringify({
          video_url: videoUrl,
          language: "en", // Default to English
          transcript_text: false, // Get structured segments with timestamps
        }),
      }
    );

    console.log("📊 VidNavigator API response status:", vidnavigatorResponse.status);

    if (!vidnavigatorResponse.ok) {
      const errorText = await vidnavigatorResponse.text();
      console.error("❌ VidNavigator API error:", errorText);
      
      let errorDetails = vidnavigatorResponse.statusText;
      try {
        const errorJson = JSON.parse(errorText);
        errorDetails = errorJson.message || errorJson.error || errorDetails;
      } catch {}

      // If VidNavigator fails, fall back to audio extraction
      console.warn("⚠️ VidNavigator failed, falling back to audio extraction...");
      return handleAudioExtractionTranscription(videoUrl, res);
    }

    const data: VidNavigatorResponse = await vidnavigatorResponse.json();
    console.log("✅ VidNavigator transcript retrieved successfully");
    console.log("📊 Video info:", {
      title: data.data.video_info.title,
      duration: data.data.video_info.duration,
      languages: data.data.video_info.available_languages,
    });

    // Convert structured transcript to plain text
    let transcriptText: string;
    const duration: number = data.data.video_info.duration;

    if (Array.isArray(data.data.transcript)) {
      // Structured transcript with segments
      transcriptText = data.data.transcript
        .map((segment) => segment.text)
        .join(" ");
      console.log(`✅ Transcript segments: ${data.data.transcript.length}`);
    } else {
      // Plain text transcript
      transcriptText = data.data.transcript;
    }

    console.log(`✅ Transcript length: ${transcriptText.length} characters`);
    console.log(`⏱️ Video duration: ${duration}s`);

    console.log("\n" + "=".repeat(80));
    console.log("🔥 TRANSCRIPTION API - SUCCESS (VidNavigator via RapidAPI)");
    console.log("=".repeat(80));
    
    const responseData = {
      text: transcriptText,
      duration,
      language: "en",
      source: "vidnavigator-rapidapi",
    };
    
    console.log("📦 Response:", JSON.stringify(responseData, null, 2));
    console.log("=".repeat(80) + "\n");

    return res.status(200).json(responseData);
  } catch (error) {
    console.error("❌ VidNavigator transcription error:", error);
    
    // Fall back to audio extraction if VidNavigator fails
    console.warn("⚠️ Falling back to audio extraction method...");
    return handleAudioExtractionTranscription(videoUrl, res);
  }
}

/**
 * Handle transcription via audio extraction + Whisper (fallback method)
 */
async function handleAudioExtractionTranscription(
  videoUrl: string,
  res: NextApiResponse
) {
  const openaiApiKey = process.env.OPENAI_API_KEY;
  if (!openaiApiKey) {
    console.error("❌ OpenAI API key not configured");
    return res.status(500).json({ error: "OpenAI API key not configured" });
  }

  console.log("🎵 Using audio extraction + Whisper transcription method...");

  let audioPath: string | undefined;
  let audioBuffer: Buffer | undefined;
  let audioDuration: number | undefined;

  try {
    // Download video file
    console.log("⬇️ Downloading video file...");
    
    let mediaResponse;
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000);
      
      mediaResponse = await fetch(videoUrl, { signal: controller.signal });
      clearTimeout(timeoutId);
    } catch (fetchError) {
      console.error("❌ Failed to fetch media URL:", fetchError);
      
      if (fetchError instanceof Error && fetchError.name === "AbortError") {
        return res.status(408).json({ 
          error: "Video download timeout", 
          details: "Video took too long to download (>60s). Try a shorter video or check your connection." 
        });
      }
      
      throw new Error(`Network error downloading media: ${fetchError instanceof Error ? fetchError.message : "Unknown error"}`);
    }
    
    if (!mediaResponse.ok) {
      console.error("❌ Media download failed:", mediaResponse.status, mediaResponse.statusText);
      throw new Error(`Failed to download media: ${mediaResponse.status} ${mediaResponse.statusText}`);
    }

    const videoBuffer = Buffer.from(await mediaResponse.arrayBuffer());
    const fileSizeMB = (videoBuffer.length / (1024 * 1024)).toFixed(2);
    console.log(`✅ Downloaded ${fileSizeMB}MB video file`);

    if (videoBuffer.length === 0) {
      throw new Error("Downloaded video file is empty");
    }

    if (videoBuffer.length > 100 * 1024 * 1024) {
      console.warn(`⚠️ Large video file: ${fileSizeMB}MB - extraction may take a while or fail`);
      return res.status(413).json({
        error: "Video file too large",
        details: `Video file is ${fileSizeMB}MB. For best results, use videos under 100MB.`
      });
    }

    console.log("🎵 Extracting audio from video...");
    const extractionResult = await extractAudioFromVideo(videoBuffer);

    if (!extractionResult.success || !extractionResult.audioPath) {
      const errorMsg = extractionResult.error || "Audio extraction failed";
      console.error("❌ Audio extraction failed:", errorMsg);
      throw new Error(`Audio extraction failed: ${errorMsg}`);
    }

    audioPath = extractionResult.audioPath;
    console.log(`✅ Audio extracted: ${audioPath}`);
    
    if (!fs.existsSync(audioPath)) {
      throw new Error(`Audio file does not exist: ${audioPath}`);
    }
    
    const audioStats = fs.statSync(audioPath);
    if (audioStats.size === 0) {
      throw new Error("Extracted audio file is empty");
    }
    
    const audioSizeMB = (audioStats.size / (1024 * 1024)).toFixed(2);
    console.log(`📊 Audio file size: ${audioSizeMB}MB`);
    
    if (audioStats.size > 25 * 1024 * 1024) {
      console.error(`❌ Audio file too large: ${audioSizeMB}MB (Whisper limit: 25MB)`);
      await cleanupAudioFile(audioPath);
      return res.status(413).json({
        error: "Audio file too large for transcription",
        details: `Extracted audio is ${audioSizeMB}MB, but Whisper API has a 25MB limit. Try a shorter video.`
      });
    }
    
    if (extractionResult.duration) {
      audioDuration = extractionResult.duration;
      console.log(`⏱️ Audio duration: ${audioDuration.toFixed(2)}s`);
    }

    audioBuffer = fs.readFileSync(audioPath);

    // Create form data for OpenAI Whisper API
    console.log("📤 Sending to OpenAI Whisper API...");
    const formData = new FormData();
    const audioBlob = new Blob([audioBuffer], { type: "audio/mpeg" });
    formData.append("file", audioBlob, "audio.mp3");
    formData.append("model", "whisper-1");
    formData.append("language", "en");
    formData.append("response_format", "verbose_json");

    // Call OpenAI Whisper API
    const whisperController = new AbortController();
    const whisperTimeoutId = setTimeout(() => whisperController.abort(), 120000);
    
    let whisperResponse;
    try {
      whisperResponse = await fetch(
        "https://api.openai.com/v1/audio/transcriptions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${openaiApiKey}`,
          },
          body: formData,
          signal: whisperController.signal,
        }
      );
      clearTimeout(whisperTimeoutId);
    } catch (whisperError) {
      clearTimeout(whisperTimeoutId);
      if (audioPath) await cleanupAudioFile(audioPath);
      
      if (whisperError instanceof Error && whisperError.name === "AbortError") {
        return res.status(408).json({
          error: "Whisper API timeout",
          details: "Transcription took too long (>2 minutes). Try a shorter video."
        });
      }
      
      throw whisperError;
    }

    if (!whisperResponse.ok) {
      const errorText = await whisperResponse.text();
      console.error("❌ Whisper API error:", errorText);
      if (audioPath) await cleanupAudioFile(audioPath);
      
      let errorDetails = whisperResponse.statusText;
      try {
        const errorJson = JSON.parse(errorText);
        errorDetails = errorJson.error?.message || errorDetails;
      } catch {}
      
      throw new Error(`Whisper API error: ${errorDetails}`);
    }

    const transcription = await whisperResponse.json();
    console.log("✅ Transcription successful:", transcription.text?.length, "characters");

    // Clean up temporary audio file
    if (audioPath) {
      await cleanupAudioFile(audioPath);
    }

    console.log("\n" + "=".repeat(80));
    console.log("🔥 TRANSCRIPTION API - SUCCESS (Whisper)");
    console.log("=".repeat(80));
    
    const responseData = {
      text: transcription.text,
      duration: audioDuration || transcription.duration,
      language: transcription.language,
      source: "whisper",
    };
    
    console.log("📦 Response:", JSON.stringify(responseData, null, 2));
    console.log("=".repeat(80) + "\n");

    return res.status(200).json(responseData);
  } catch (error) {
    console.error("❌ Transcription error:", error);
    
    if (audioPath) {
      await cleanupAudioFile(audioPath);
    }

    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("❌ FULL ERROR DETAILS:", {
      message: errorMessage,
      stack: error instanceof Error ? error.stack : undefined,
      type: typeof error,
    });
    
    return res.status(500).json({
      error: "Transcription failed",
      details: errorMessage,
      errorType: error instanceof Error ? error.constructor.name : typeof error,
      stack: process.env.NODE_ENV === "development" && error instanceof Error ? error.stack : undefined,
    });
  }
}