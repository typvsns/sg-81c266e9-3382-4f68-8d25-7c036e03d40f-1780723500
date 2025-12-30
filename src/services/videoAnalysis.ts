import type { VideoAnalysis, Platform } from "@/types";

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
    console.log("📊 FULL Video Data Response:", videoData);
    console.log("📊 Video metadata summary:", {
      title: videoData.title,
      hasVideoUrl: !!videoData.videoUrl,
      hasTranscript: !!videoData.transcript,
      hasDescription: !!videoData.description,
      durationSeconds: videoData.durationSeconds,
      transcriptDebug: videoData.transcriptDebug || "NOT PROVIDED"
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
          // 🎵 BROWSER-SIDE AUDIO EXTRACTION
          console.log("🎵 Extracting audio in browser from video URL...");
          const { extractAudioFromVideo, uploadAudioToSupabase } = await import("@/lib/audioExtraction");
          
          // Extract audio from video (browser-side using Web Audio API)
          const audioBlob = await extractAudioFromVideo(videoData.videoUrl);
          console.log("✅ Audio extracted successfully:", audioBlob.size, "bytes");
          
          // Upload audio to Supabase Storage
          console.log("📤 Uploading audio to Supabase Storage...");
          const audioFileName = `audio_${projectId}_${Date.now()}.wav`;
          const audioUrl = await uploadAudioToSupabase(audioBlob, audioFileName);
          console.log("✅ Audio uploaded to Supabase:", audioUrl);
          
          // Now send the audio URL to transcription API
          console.log("📤 Sending audio URL to transcription API...");
          const transcribeResponse = await fetch("/api/transcribe-audio", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
              audioUrl: audioUrl,  // ✅ Send Supabase audio URL
              platform 
            }),
          });

          if (transcribeResponse.ok) {
            const transcribeData = await transcribeResponse.json();
            
            // 🔥 IMMEDIATE CLIENT-SIDE LOGGING - This will show in browser console
            console.log("🔥🔥🔥 TRANSCRIBE RESPONSE DATA RECEIVED IN FRONTEND 🔥🔥🔥");
            console.log("Full response object:", JSON.stringify(transcribeData, null, 2));
            console.log("Duration field:", transcribeData.duration);
            console.log("Duration type:", typeof transcribeData.duration);
            console.log("Text length:", transcribeData.text?.length);
            
            // 🔥🔥🔥 CRITICAL DIAGNOSTIC SECTION 🔥🔥🔥
            console.log("═══════════════════════════════════════════════════════");
            console.log("🔍 TRANSCRIPTION API RESPONSE RECEIVED");
            console.log("═══════════════════════════════════════════════════════");
            console.log("📦 Full response object:", transcribeData);
            console.log("📦 Response keys:", Object.keys(transcribeData));
            console.log("═══════════════════════════════════════════════════════");
            console.log("⏱️ DURATION FIELD ANALYSIS:");
            console.log("   Raw value:", transcribeData.duration);
            console.log("   Type:", typeof transcribeData.duration);
            console.log("   Is undefined?", transcribeData.duration === undefined);
            console.log("   Is null?", transcribeData.duration === null);
            console.log("   Is number?", typeof transcribeData.duration === "number");
            console.log("   Truthy?", !!transcribeData.duration);
            console.log("   Number():", Number(transcribeData.duration));
            console.log("═══════════════════════════════════════════════════════");
            
            transcript = transcribeData.text || "";
            console.log("✅ Whisper transcription successful:", transcript.length, "characters");
            
            // 🔥 EXTRACT DURATION - Multiple strategies
            if (transcribeData.duration !== undefined && transcribeData.duration !== null) {
              videoDuration = Number(transcribeData.duration);
              console.log("✅✅✅ DURATION CAPTURED:", videoDuration, "seconds");
            } else {
              console.error("❌❌❌ DURATION MISSING FROM API RESPONSE!");
              console.error("This is a backend API bug - duration should be included");
            }
            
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

    // Extract duration - prioritize durationSeconds from API, then transcription duration, then default
    if (videoDuration === 0) {
      // Try durationSeconds from YouTube API first
      if (videoData.durationSeconds && !isNaN(videoData.durationSeconds)) {
        videoDuration = Number(videoData.durationSeconds);
        console.log("✅ Using duration from YouTube API:", videoDuration, "seconds");
      } 
      // Try parsing duration string if available
      else if (videoData.duration) {
        // Already parsed on backend, but just in case
        console.log("⚠️ durationSeconds missing, falling back to 60s default");
        videoDuration = 60;
      }
      // Final fallback - use sensible default
      else {
        console.log("⚠️ No duration data available, using 60s default");
        videoDuration = 60;
      }
    }
    
    console.log("═══════════════════════════════════════════════════════");
    console.log("⏱️ FINAL DURATION CHECK BEFORE AI:");
    console.log("   Duration:", videoDuration);
    console.log("   Type:", typeof videoDuration);
    console.log("   Valid?", videoDuration > 0 && !isNaN(videoDuration));
    console.log("═══════════════════════════════════════════════════════");

    // Validate duration before sending to AI
    if (!videoDuration || isNaN(videoDuration) || videoDuration <= 0) {
      console.error("❌ Invalid duration detected:", videoDuration);
      throw new Error("Valid duration is required");
    }

    // Step 3: Generate enhanced script using AI
    console.log("🤖 Generating enhanced script with AI...");
    
    const scriptResponse = await fetch("/api/ai/analyze-script", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        transcript,
        projectId,
        duration: videoDuration  // ✅ Fixed: use videoDuration instead of duration
      }),
    });

    if (!scriptResponse.ok) {
      const errorData = await scriptResponse.json();
      throw new Error(errorData.error || "Failed to generate script");
    }

    const scriptData = await scriptResponse.json();
    console.log("✅ Enhanced script generated successfully");
    console.log("═══════════════════════════════════════════════════════");
    console.log("📝 AI SCRIPT GENERATION RESULT:");
    console.log("   Generated script length:", scriptData.generatedScript?.length || 0);
    console.log("   Number of scenes:", scriptData.scenes?.length || 0);
    console.log("   Generated script preview:", scriptData.generatedScript?.substring(0, 200) || "MISSING");
    console.log("   Metadata:", scriptData.metadata);
    
    // Log long-form video summarization
    if (scriptData.metadata?.isLongForm) {
      const originalMins = Math.round(scriptData.metadata.originalDuration / 60);
      const compressionRatio = scriptData.metadata.compressionRatio;
      console.log("🔄 LONG-FORM VIDEO SUMMARIZED:");
      console.log(`   Original: ${originalMins} minutes → Condensed: 5 minutes`);
      console.log(`   Compression: ${compressionRatio}% reduction`);
      console.log("   ℹ️  The AI extracted the most important content and removed filler");
    }
    console.log("═══════════════════════════════════════════════════════");

    // 🔥 CRITICAL: Verify we're returning the GENERATED script, not the original
    console.log("═══════════════════════════════════════════════════════");
    console.log("🚨 FINAL RETURN VALUE CHECK:");
    console.log("   originalScript length:", transcript.length);
    console.log("   generatedScript length:", scriptData.generatedScript?.length || 0);
    console.log("   originalScript preview:", transcript.substring(0, 100));
    console.log("   generatedScript preview:", scriptData.generatedScript?.substring(0, 100) || "MISSING");
    console.log("   Are they different?", transcript !== scriptData.generatedScript);
    console.log("═══════════════════════════════════════════════════════");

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