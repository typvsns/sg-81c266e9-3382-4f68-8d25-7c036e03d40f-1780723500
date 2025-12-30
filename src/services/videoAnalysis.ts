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
      // FALLBACK: No transcript available, use transcription API
      console.log("📝 Using transcription API for audio...");

      const transcribeResponse = await fetch("/api/transcribe-audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoUrl: videoData.videoUrl }),
      });

      if (transcribeResponse.ok) {
        const transcribeData = await transcribeResponse.json();
        transcript = transcribeData.transcript || "";
        if (transcribeData.duration && transcribeData.duration > 0) {
          videoDuration = transcribeData.duration;
          console.log("✅ Duration from transcription:", videoDuration, "seconds");
        }
        console.log("✅ Transcription successful, length:", transcript.length);
      } else {
        const errorData = await transcribeResponse.json();
        console.error("❌ Transcription failed:", errorData);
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