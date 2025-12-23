import type { VideoAnalysis, Platform, SceneDescription } from "@/types";

interface AnalyzeVideoRequest {
  projectId: string;
  url: string;
  platform: Platform;
}

export async function analyzeVideo(request: AnalyzeVideoRequest): Promise<VideoAnalysis> {
  const { url, platform } = request;

  // Step 1: Fetch video and extract transcript/metadata
  const fetchResponse = await fetch(`/api/${platform}/fetch-video`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });

  if (!fetchResponse.ok) {
    const error = await fetchResponse.json();
    throw new Error(error.error || "Failed to fetch video");
  }

  const videoData = await fetchResponse.json();
  let transcript = "";
  let metadata = {};

  // Handle different response formats from different platforms
  if (platform === "youtube") {
    // YouTube returns transcript directly
    transcript = videoData.transcript || "";
    metadata = {
      title: videoData.title,
      description: videoData.description,
      thumbnail: videoData.thumbnail,
      duration: videoData.duration,
      channelTitle: videoData.channelTitle,
    };
  } else if (platform === "instagram") {
    // Instagram returns video URL and transcript from caption
    transcript = videoData.transcript || videoData.description || "";
    metadata = {
      title: videoData.title,
      description: videoData.description,
      thumbnail: videoData.thumbnail,
      username: videoData.username,
      videoUrl: videoData.videoUrl,
    };
    
    // If no transcript available, try to transcribe the video
    if (!transcript && videoData.videoUrl) {
      try {
        const transcriptResponse = await fetch("/api/transcribe-audio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ audioUrl: videoData.videoUrl }),
        });
        
        if (transcriptResponse.ok) {
          const { transcript: audioTranscript } = await transcriptResponse.json();
          transcript = audioTranscript;
        }
      } catch (error) {
        console.warn("Failed to transcribe Instagram video:", error);
      }
    }
  } else if (platform === "tiktok") {
    // TikTok returns video URL for transcription
    transcript = videoData.description || "";
    metadata = {
      title: videoData.title,
      description: videoData.description,
      thumbnail: videoData.thumbnail,
      username: videoData.username,
      videoUrl: videoData.videoUrl || videoData.downloadUrl,
    };
    
    // Try to transcribe the TikTok video audio
    const videoUrl = videoData.videoUrl || videoData.downloadUrl;
    if (videoUrl) {
      try {
        const transcriptResponse = await fetch("/api/transcribe-audio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ audioUrl: videoUrl }),
        });
        
        if (transcriptResponse.ok) {
          const { transcript: audioTranscript } = await transcriptResponse.json();
          transcript = audioTranscript || transcript;
        }
      } catch (error) {
        console.warn("Failed to transcribe TikTok video:", error);
      }
    }
  }

  // If still no transcript, throw error
  if (!transcript || transcript.trim().length === 0) {
    throw new Error("Could not extract or transcribe audio from the video. Please try a different video.");
  }

  // Step 2: Analyze script with AI and generate scenes
  const aiResponse = await fetch("/api/ai/analyze-script", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      originalScript: transcript,
      platform,
      videoMetadata: metadata,
    }),
  });

  if (!aiResponse.ok) {
    const error = await aiResponse.json();
    throw new Error(error.error || "Failed to analyze script");
  }

  const { generatedScript, scenes } = await aiResponse.json();

  return {
    originalScript: transcript,
    generatedScript,
    scenes: scenes || [],
    metadata,
  };
}