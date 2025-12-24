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
    console.log("📊 Raw video data:", videoData);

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
            transcript = transcribeData.text || "";
            console.log("✅ Whisper transcription successful:", transcript.length, "characters");
            
            // CRITICAL: Debug what we're receiving
            console.log("📊 Transcription response data:", JSON.stringify(transcribeData, null, 2));
            console.log("📊 Duration in response:", transcribeData.duration, "type:", typeof transcribeData.duration);
            
            // CRITICAL: Use the detected duration from FFmpeg if available
            if (transcribeData.duration && transcribeData.duration > 0) {
              videoDuration = transcribeData.duration;
              console.log("✅ Using FFmpeg-detected duration:", videoDuration, "seconds");
            } else {
              console.warn("⚠️ Duration not found in transcription response");
            }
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

    // Extract duration - prioritize what we got from transcription (FFmpeg probe)
    const duration = videoDuration > 0 ? videoDuration : (Number(videoData.duration || videoData.lengthSeconds || 60));
    console.log("⏱️ Final video duration:", duration, "seconds (source:", videoDuration > 0 ? "FFmpeg" : "API fallback", ")");

    // Step 3: Generate enhanced script using AI
    console.log("🤖 Generating enhanced script with AI...");
    console.log("📤 Sending to AI endpoint:", {
      transcriptLength: transcript.length,
      projectId,
      duration,
      durationType: typeof duration
    });
    
    const scriptResponse = await fetch("/api/ai/analyze-script", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        transcript,
        projectId,
        duration  // ✅ Now passing duration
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