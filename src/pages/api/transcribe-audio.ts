import type { NextApiRequest, NextApiResponse } from "next";
import { extractAudioFromVideo, cleanupAudioFile } from "@/lib/audioExtraction";
import fs from "fs";

/**
 * Transcribe audio from video URL using OpenAI Whisper
 * Attempts to download MP3 directly from YouTube, falls back to FFmpeg extraction
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { videoUrl, videoId } = req.body;

  if (!videoUrl) {
    return res.status(400).json({ error: "Video URL is required" });
  }

  // Check for RapidAPI key
  const rapidApiKey = process.env.RAPIDAPI_KEY;
  if (!rapidApiKey) {
    console.error("❌ RAPIDAPI_KEY not found in environment variables");
    return res.status(500).json({ error: "RapidAPI key not configured" });
  }

  console.log("✅ RapidAPI key found, proceeding with transcription...");

  const openaiApiKey = process.env.OPENAI_API_KEY;
  if (!openaiApiKey) {
    console.error("❌ OpenAI API key not configured");
    return res.status(500).json({ error: "OpenAI API key not configured" });
  }

  let audioPath: string | undefined;
  let audioBuffer: Buffer | undefined;
  let audioDuration: number | undefined;

  try {
    console.log("🎤 Starting audio transcription process...");
    console.log("📥 Media URL:", videoUrl);
    if (videoId) console.log("🎬 Video ID:", videoId);

    // STEP 1: Try YouTube MP3 Download API first (if videoId provided)
    if (videoId) {
      try {
        console.log("🎵 Attempting YouTube MP3 download via RapidAPI...");
        const mp3ApiUrl = `https://youtube-mp4-mp3-downloader.p.rapidapi.com/api/v1/download?format=mp3&id=${videoId}&audioQuality=128&addInfo=true`;
        
        const mp3Response = await fetch(mp3ApiUrl, {
          method: "GET",
          headers: {
            "x-rapidapi-host": "youtube-mp4-mp3-downloader.p.rapidapi.com",
            "x-rapidapi-key": rapidApiKey,
          },
        });

        console.log("📊 YouTube MP3 API response status:", mp3Response.status);

        if (mp3Response.ok) {
          const mp3Data = await mp3Response.json();
          console.log("📄 YouTube MP3 API response:", JSON.stringify(mp3Data, null, 2));

          // Extract download URL from response
          let mp3Url: string | undefined;
          if (mp3Data.url) {
            mp3Url = mp3Data.url;
          } else if (mp3Data.downloadUrl) {
            mp3Url = mp3Data.downloadUrl;
          } else if (mp3Data.link) {
            mp3Url = mp3Data.link;
          } else if (mp3Data.data?.url) {
            mp3Url = mp3Data.data.url;
          }

          if (mp3Url) {
            console.log("✅ Got MP3 download URL:", mp3Url);
            console.log("⬇️ Downloading MP3 file...");

            const mp3FileResponse = await fetch(mp3Url);
            if (mp3FileResponse.ok) {
              audioBuffer = Buffer.from(await mp3FileResponse.arrayBuffer());
              const audioSizeMB = (audioBuffer.length / (1024 * 1024)).toFixed(2);
              console.log(`✅ Downloaded ${audioSizeMB}MB MP3 file via YouTube API`);

              // Extract duration if available
              if (mp3Data.duration) {
                audioDuration = mp3Data.duration;
                console.log(`⏱️ Duration from API: ${audioDuration}s`);
              }
            } else {
              console.warn("⚠️ Failed to download MP3 file:", mp3FileResponse.status);
            }
          } else {
            console.warn("⚠️ No download URL found in YouTube MP3 API response");
          }
        } else {
          const errorText = await mp3Response.text();
          console.warn("⚠️ YouTube MP3 API failed:", errorText);
        }
      } catch (mp3Error) {
        console.warn("⚠️ YouTube MP3 download failed:", mp3Error);
      }
    }

    // STEP 2: Fall back to downloading video and extracting audio with FFmpeg
    if (!audioBuffer) {
      console.log("🎬 Falling back to video download + FFmpeg extraction...");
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

      if (videoBuffer.length === 0) {
        throw new Error("Downloaded video file is empty");
      }

      if (videoBuffer.length > 100 * 1024 * 1024) {
        console.warn(`⚠️ Large video file: ${fileSizeMB}MB - extraction may take a while or fail`);
        return res.status(413).json({
          error: "Video file too large",
          details: `Video file is ${fileSizeMB}MB. For best results, use videos under 100MB. Consider using a shorter video clip.`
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
          details: `Extracted audio is ${audioSizeMB}MB, but Whisper API has a 25MB limit. Try a shorter video (under 15 minutes).`
        });
      }
      
      if (extractionResult.duration) {
        audioDuration = extractionResult.duration;
        console.log(`⏱️ Audio duration: ${audioDuration.toFixed(2)}s`);
        if (extractionResult.duration === 0) {
          throw new Error("Audio duration is 0 seconds - extraction may have failed");
        }
        
        if (extractionResult.duration > 900) {
          console.warn(`⚠️ Very long audio: ${(extractionResult.duration / 60).toFixed(1)} minutes - transcription may take a while`);
        }
      }

      audioBuffer = fs.readFileSync(audioPath);
    }

    // STEP 3: Validate audio buffer
    if (!audioBuffer || audioBuffer.length === 0) {
      throw new Error("No audio data available for transcription");
    }

    const audioSizeMB = (audioBuffer.length / (1024 * 1024)).toFixed(2);
    console.log(`📊 Final audio buffer size: ${audioSizeMB}MB`);

    // Check Whisper 25MB limit
    if (audioBuffer.length > 25 * 1024 * 1024) {
      console.error(`❌ Audio too large: ${audioSizeMB}MB (Whisper limit: 25MB)`);
      if (audioPath) await cleanupAudioFile(audioPath);
      return res.status(413).json({
        error: "Audio file too large for transcription",
        details: `Audio is ${audioSizeMB}MB, but Whisper API has a 25MB limit. Try a shorter video (under 15 minutes).`
      });
    }

    // STEP 4: Create form data for OpenAI Whisper API
    console.log("📤 Sending to OpenAI Whisper API...");
    const formData = new FormData();
    const audioBlob = new Blob([audioBuffer], { type: "audio/mpeg" });
    formData.append("file", audioBlob, "audio.mp3");
    formData.append("model", "whisper-1");
    formData.append("language", "en");
    formData.append("response_format", "verbose_json");

    // STEP 5: Call OpenAI Whisper API with timeout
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
          details: "Transcription took too long (>2 minutes). This usually happens with very long videos. Try a shorter video."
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

    // Clean up temporary audio file if it exists
    if (audioPath) {
      await cleanupAudioFile(audioPath);
    }

    // STEP 6: Return transcription result
    console.log("\n" + "=".repeat(80));
    console.log("🔥 TRANSCRIPTION API - FINAL RESPONSE");
    console.log("=".repeat(80));
    
    const responseData = {
      text: transcription.text,
      duration: audioDuration || transcription.duration,
      language: transcription.language,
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