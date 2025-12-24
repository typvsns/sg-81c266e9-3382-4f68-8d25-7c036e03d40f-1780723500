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
      hasDescription: !!videoData.description
    });

    // Step 2: Transcribe audio using Whisper API with audio extraction
    console.log(`🎤 Attempting audio transcription for ${platform} video...`);
    let transcript = "";
    
    if (videoData.videoUrl) {
      try {
        console.log("📤 Sending video to transcription API (with audio extraction)...");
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
          transcript = transcribeData.transcript || "";
          console.log("✅ Transcription successful:", transcript.length, "characters");
        } else {
          const error = await transcribeResponse.json();
          console.warn("⚠️ Transcription failed:", error.error);
          console.log("📝 Falling back to video description/caption");
          transcript = videoData.description || videoData.title || "";
        }
      } catch (transcribeError) {
        console.warn("⚠️ Transcription error:", transcribeError);
        console.log("📝 Falling back to video description/caption");
        transcript = videoData.description || videoData.title || "";
      }
    } else {
      console.warn("⚠️ No video URL available for transcription");
      transcript = videoData.description || videoData.title || "";
    }

    if (!transcript || transcript.trim().length === 0) {
      throw new Error("Could not extract any text content from the video. The video may not have audio or captions.");
    }

    console.log("📝 Final transcript length:", transcript.length, "characters");

    // Step 3: Generate enhanced script using AI
    console.log("🤖 Generating enhanced script with AI...");
    const scriptResponse = await fetch("/api/ai/analyze-script", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        transcript,
        projectId 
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