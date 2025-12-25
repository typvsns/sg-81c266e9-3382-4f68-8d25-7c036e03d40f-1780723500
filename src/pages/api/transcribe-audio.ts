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

    // Step 1: Download the video file
    console.log("⬇️ Downloading media file...");
    
    let mediaResponse;
    try {
      mediaResponse = await fetch(audioUrl);
    } catch (fetchError) {
      console.error("❌ Failed to fetch media URL:", fetchError);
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
    
    if (extractionResult.duration) {
      console.log(`⏱️ Audio duration: ${extractionResult.duration.toFixed(2)}s`);
      if (extractionResult.duration === 0) {
        throw new Error("Audio duration is 0 seconds - extraction may have failed");
      }
    }

    // Step 3: Read the extracted audio file
    const audioBuffer = fs.readFileSync(audioPath);
    const audioSizeMB = (audioBuffer.length / (1024 * 1024)).toFixed(2);
    console.log(`📊 Audio file size: ${audioSizeMB}MB`);

    // Step 4: Create form data for OpenAI Whisper API
    console.log("📤 Sending to OpenAI Whisper API...");
    const formData = new FormData();
    const audioBlob = new Blob([audioBuffer], { type: "audio/mpeg" });
    formData.append("file", audioBlob, "audio.mp3");
    formData.append("model", "whisper-1");
    formData.append("language", "en");
    formData.append("response_format", "verbose_json");

    // Step 5: Call OpenAI Whisper API
    const whisperResponse = await fetch(
      "https://api.openai.com/v1/audio/transcriptions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openaiApiKey}`,
        },
        body: formData,
      }
    );

    if (!whisperResponse.ok) {
      const errorText = await whisperResponse.text();
      console.error("❌ Whisper API error:", errorText);
      throw new Error(`Whisper API error: ${whisperResponse.statusText}`);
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