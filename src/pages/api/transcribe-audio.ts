import type { NextApiRequest, NextApiResponse } from "next";
import { extractAudioFromVideo, cleanupAudioFile } from "@/lib/audioExtraction";
import fs from "fs";

/**
 * Transcribe audio from video URL using OpenAI Whisper
 * Now extracts audio using FFmpeg before transcription
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { audioUrl } = req.body;

  if (!audioUrl) {
    return res.status(400).json({ error: "Audio URL is required" });
  }

  const openaiApiKey = process.env.OPENAI_API_KEY;
  if (!openaiApiKey) {
    console.error("❌ OpenAI API key not configured");
    return res.status(500).json({ error: "OpenAI API key not configured" });
  }

  let audioPath: string | undefined;

  try {
    console.log("🎤 Starting audio transcription process...");
    console.log("📥 Media URL:", audioUrl);

    // Step 1: Download the video file with timeout protection
    console.log("⬇️ Downloading media file...");
    
    let mediaResponse;
    try {
      // Add 60-second timeout for download
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 60000);
      
      mediaResponse = await fetch(audioUrl, { signal: controller.signal });
      clearTimeout(timeoutId);
    } catch (fetchError) {
      console.error("❌ Failed to fetch media URL:", fetchError);
      
      if (fetchError instanceof Error && fetchError.name === "AbortError") {
        return res.status(408).json({ 
          error: "Video download timeout", 
          details: "Video took too long to download (>60s). This usually happens with very long videos. Try a shorter video or check your connection." 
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

    // Validate video buffer
    if (videoBuffer.length === 0) {
      throw new Error("Downloaded video file is empty");
    }

    // Check if video is too large (>100MB likely to cause issues)
    if (videoBuffer.length > 100 * 1024 * 1024) {
      console.warn(`⚠️ Large video file: ${fileSizeMB}MB - extraction may take a while or fail`);
      return res.status(413).json({
        error: "Video file too large",
        details: `Video file is ${fileSizeMB}MB. For best results, use videos under 100MB. Consider using a shorter video clip.`
      });
    }

    // Step 2: Extract audio from video using FFmpeg
    console.log("🎵 Extracting audio from video...");
    const extractionResult = await extractAudioFromVideo(videoBuffer);

    if (!extractionResult.success || !extractionResult.audioPath) {
      const errorMsg = extractionResult.error || "Audio extraction failed";
      console.error("❌ Audio extraction failed:", errorMsg);
      throw new Error(`Audio extraction failed: ${errorMsg}`);
    }

    audioPath = extractionResult.audioPath;
    console.log(`✅ Audio extracted: ${audioPath}`);
    
    // Validate audio file exists and has content
    if (!fs.existsSync(audioPath)) {
      throw new Error(`Audio file does not exist: ${audioPath}`);
    }
    
    const audioStats = fs.statSync(audioPath);
    if (audioStats.size === 0) {
      throw new Error("Extracted audio file is empty");
    }
    
    const audioSizeMB = (audioStats.size / (1024 * 1024)).toFixed(2);
    console.log(`📊 Audio file size: ${audioSizeMB}MB`);
    
    // Whisper has a 25MB limit
    if (audioStats.size > 25 * 1024 * 1024) {
      console.error(`❌ Audio file too large: ${audioSizeMB}MB (Whisper limit: 25MB)`);
      await cleanupAudioFile(audioPath);
      return res.status(413).json({
        error: "Audio file too large for transcription",
        details: `Extracted audio is ${audioSizeMB}MB, but Whisper API has a 25MB limit. Try a shorter video (under 15 minutes).`
      });
    }
    
    if (extractionResult.duration) {
      console.log(`⏱️ Audio duration: ${extractionResult.duration.toFixed(2)}s`);
      if (extractionResult.duration === 0) {
        throw new Error("Audio duration is 0 seconds - extraction may have failed");
      }
      
      // Warn about very long videos
      if (extractionResult.duration > 900) { // 15 minutes
        console.warn(`⚠️ Very long audio: ${(extractionResult.duration / 60).toFixed(1)} minutes - transcription may take a while`);
      }
    }

    // Step 3: Read the extracted audio file
    const audioBuffer = fs.readFileSync(audioPath);

    // Step 4: Create form data for OpenAI Whisper API
    console.log("📤 Sending to OpenAI Whisper API...");
    const formData = new FormData();
    const audioBlob = new Blob([audioBuffer], { type: "audio/mpeg" });
    formData.append("file", audioBlob, "audio.mp3");
    formData.append("model", "whisper-1");
    formData.append("language", "en");
    formData.append("response_format", "verbose_json");

    // Step 5: Call OpenAI Whisper API with timeout
    const whisperController = new AbortController();
    const whisperTimeoutId = setTimeout(() => whisperController.abort(), 120000); // 2-minute timeout
    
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
      await cleanupAudioFile(audioPath);
      
      if (whisperError instanceof Error && whisperError.name === "AbortError") {
        return res.status(408).json({
          error: "Whisper API timeout",
          details: "Transcription took too long (>2 minutes). This usually happens with very long videos. Try a shorter video."
        });
      }
      
      throw whisperError;
    }

    if (!whisperResponse.ok) {
      const errorText = await whisperResponse.text();
      console.error("❌ Whisper API error:", errorText);
      await cleanupAudioFile(audioPath);
      
      // Parse OpenAI error for better user feedback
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
    await cleanupAudioFile(audioPath);

    // NUCLEAR LOGGING - Log everything about what we're returning
    console.log("\n" + "=".repeat(80));
    console.log("🔥🔥🔥 TRANSCRIPTION API - FINAL RESPONSE BEING SENT 🔥🔥🔥");
    console.log("=".repeat(80));
    
    const responseData = {
      text: transcription.text,
      duration: extractionResult.duration || transcription.duration,
      language: transcription.language,
    };
    
    console.log("📦 Complete response object:");
    console.log(JSON.stringify(responseData, null, 2));
    console.log("\n📊 Response structure breakdown:");
    console.log("   - text: type =", typeof responseData.text, "| length =", responseData.text?.length);
    console.log("   - duration: type =", typeof responseData.duration, "| value =", responseData.duration);
    console.log("   - language: type =", typeof responseData.language, "| value =", responseData.language);
    
    console.log("\n🔍 Duration deep dive:");
    console.log("   - extractionResult.duration:", extractionResult.duration, "(type:", typeof extractionResult.duration, ")");
    console.log("   - transcription.duration:", transcription.duration, "(type:", typeof transcription.duration, ")");
    console.log("   - Final chosen duration:", responseData.duration, "(type:", typeof responseData.duration, ")");
    
    console.log("\n✅ HTTP 200 response will be sent with above data");
    console.log("=".repeat(80) + "\n");

    return res.status(200).json(responseData);
  } catch (error) {
    console.error("❌ Transcription error:", error);
    
    // Clean up temporary audio file on error
    if (audioPath) {
      await cleanupAudioFile(audioPath);
    }

    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({
      error: "Transcription failed",
      details: errorMessage,
    });
  }
}