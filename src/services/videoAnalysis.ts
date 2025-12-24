import type { VideoAnalysis, Platform, SceneDescription } from "@/types";

interface AnalyzeVideoParams {
  projectId: string;
  url: string;
  platform: Platform;
}

export async function analyzeVideo({
  projectId,
  url,
  platform,
}: AnalyzeVideoParams): Promise<VideoAnalysis> {
  try {
    console.log(`🎬 Starting video analysis for ${platform}:`, url);

    // Track duration from different sources
    let videoDuration = 0;

    // Step 1: Fetch video metadata from platform-specific endpoint
    console.log(`📡 Fetching video from ${platform}...`);
    const fetchResponse = await fetch(`/api/${platform}/fetch-video`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });

    if (!fetchResponse.ok) {
      const errorData = await fetchResponse.json();
      throw new Error(errorData.error || `Failed to fetch ${platform} video`);
    }

    const videoData = await fetchResponse.json();
    console.log("✅ Video data fetched successfully");
    console.log("📊 Video metadata:", {
      title: videoData.title,
      hasVideoUrl: !!videoData.videoUrl,
      hasTranscript: !!videoData.transcript,
      hasDescription: !!videoData.description
    });

    // Step 2: Try to get transcript from platform FIRST (PRIMARY METHOD)
    let transcript = "";
    
    if (videoData.transcript && videoData.transcript.trim().length > 0) {
      // SUCCESS: Platform provided transcript/captions
      transcript = videoData.transcript;
      console.log("✅ Using platform transcript (no audio extraction needed)");
      console.log("📝 Transcript length:", transcript.length, "characters");
    } else {
      // FALLBACK: No transcript available, try audio extraction + Whisper
      console.log("⚠️ No platform transcript available");
      console.log("🎤 Falling back to audio extraction + Whisper transcription...");
      
      if (videoData.videoUrl) {
        try {
          console.log("📤 Sending video to transcription API (extracting audio with FFmpeg)...");
          const transcribeResponse = await fetch("/api/transcribe-audio", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
              audioUrl: videoData.videoUrl,
              platform 
            }),
          });

          if (transcribeResponse.ok) {
            const transcribeData = await transcribeResponse.json();
            
            // 🔥 CRITICAL DEBUG SECTION - EXTENSIVE LOGGING 🔥
            console.log("═══════════════════════════════════════════════════════");
            console.log("📊 RAW TRANSCRIPTION API RESPONSE:");
            console.log(JSON.stringify(transcribeData, null, 2));
            console.log("═══════════════════════════════════════════════════════");
            console.log("🔍 DURATION EXTRACTION DIAGNOSTICS:");
            console.log("   - transcribeData object:", transcribeData);
            console.log("   - transcribeData.duration value:", transcribeData.duration);
            console.log("   - transcribeData.duration type:", typeof transcribeData.duration);
            console.log("   - transcribeData.duration === undefined:", transcribeData.duration === undefined);
            console.log("   - transcribeData.duration === null:", transcribeData.duration === null);
            console.log("   - transcribeData.duration > 0:", transcribeData.duration > 0);
            console.log("   - Number(transcribeData.duration):", Number(transcribeData.duration));
            console.log("   - Available keys:", Object.keys(transcribeData));
            console.log("═══════════════════════════════════════════════════════");
            
            transcript = transcribeData.text || "";
            console.log("✅ Whisper transcription successful:", transcript.length, "characters");
            
            // 🔥 MULTI-STRATEGY DURATION CAPTURE 🔥
            if (transcribeData.duration !== undefined && transcribeData.duration !== null && transcribeData.duration > 0) {
              videoDuration = Number(transcribeData.duration);
              console.log("✅✅✅ DURATION CAPTURED (Strategy 1 - Direct):", videoDuration, "seconds");
            } else if (transcribeData.duration) {
              videoDuration = Number(transcribeData.duration);
              console.log("✅✅✅ DURATION CAPTURED (Strategy 2 - Truthy):", videoDuration, "seconds");
            } else if (typeof transcribeData.duration === "number") {
              videoDuration = transcribeData.duration;
              console.log("✅✅✅ DURATION CAPTURED (Strategy 3 - Type Check):", videoDuration, "seconds");
            } else {
              console.error("❌❌❌ DURATION NOT FOUND IN TRANSCRIPTION RESPONSE!");
              console.error("   This means the API response doesn't include duration");
              console.error("   Full response:", transcribeData);
            }
            
            console.log("═══════════════════════════════════════════════════════");
            console.log("⏱️ videoDuration after capture attempts:", videoDuration);
            console.log("═══════════════════════════════════════════════════════");
          } else {
            const error = await transcribeResponse.json();
            console.warn("⚠️ Whisper transcription failed:", error.error);
            console.log("📝 Using video description/title as last resort");
            transcript = videoData.description || videoData.title || "";
          }
        } catch (transcribeError) {
          console.warn("⚠️ Transcription error:", transcribeError);
          console.log("📝 Using video description/title as last resort");
          transcript = videoData.description || videoData.title || "";
        }
      } else {
        console.warn("⚠️ No video URL available for audio extraction");
        transcript = videoData.description || videoData.title || "";
      }
    }

    if (!transcript || transcript.trim().length === 0) {
      throw new Error("Could not extract any text content from the video. The video may not have captions, audio, or description.");
    }

    console.log("📝 Final transcript length:", transcript.length, "characters");
    console.log("📝 Transcript preview:", transcript.substring(0, 200) + "...");

    // Extract duration - use what we got from transcription, fallback to API data
    if (videoDuration === 0) {
      videoDuration = Number(videoData.duration || videoData.lengthSeconds || 60);
      console.log("⚠️ Using fallback duration from video API data:", videoDuration, "seconds");
    }
    
    console.log("═══════════════════════════════════════════════════════");
    console.log("⏱️ FINAL DURATION BEFORE AI CALL:");
    console.log("   - Duration value:", videoDuration);
    console.log("   - Duration type:", typeof videoDuration);
    console.log("   - Duration > 0:", videoDuration > 0);
    console.log("   - Is valid number:", !isNaN(videoDuration) && isFinite(videoDuration));
    console.log("═══════════════════════════════════════════════════════");

    // Step 3: Generate enhanced script using AI
    console.log("🤖 Generating enhanced script with AI...");
    console.log("📤 Sending to AI endpoint with data:", {
      transcriptLength: transcript.length,
      projectId,
      duration: videoDuration,
      durationType: typeof videoDuration
    });
    
    const scriptResponse = await fetch("/api/ai/analyze-script", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        transcript,
        projectId,
        duration: videoDuration
      }),
    });

    if (!scriptResponse.ok) {
      const errorData = await scriptResponse.json();
      throw new Error(errorData.error || "Failed to generate script");
    }

    const scriptData = await scriptResponse.json();
    console.log("✅ Enhanced script generated successfully");

    return {
      originalScript: transcript,
      generatedScript: scriptData.generatedScript,
      scenes: scriptData.scenes || [],
      videoMetadata: {
        title: videoData.title,
        description: videoData.description,
        thumbnail: videoData.thumbnail,
      },
      metadata: videoData
    };
  } catch (error) {
    console.error("❌ Video analysis error:", error);
    throw error;
  }
}