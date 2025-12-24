import type { VideoAnalysis, Platform, SceneDescription } from "@/types";

interface AnalyzeVideoRequest {
  projectId: string;
  url: string;
  platform: Platform;
}

export async function analyzeVideo(request: AnalyzeVideoRequest): Promise<VideoAnalysis> {
  const { url, platform } = request;

  console.log(`🎬 Starting video analysis for ${platform}:`, url);

  // Step 1: Fetch video and extract transcript/metadata
  console.log(`📡 Fetching video from ${platform}...`);
  const fetchResponse = await fetch(`/api/${platform}/fetch-video`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });

  if (!fetchResponse.ok) {
    const error = await fetchResponse.json();
    console.error(`❌ Failed to fetch video:`, error);
    throw new Error(error.error || "Failed to fetch video");
  }

  const videoData = await fetchResponse.json();
  console.log("✅ Video data fetched successfully");
  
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
    console.log(`📝 YouTube transcript length: ${transcript.length} characters`);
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
    
    console.log(`📝 Instagram caption length: ${transcript.length} characters`);
    
    // If no transcript available, try to transcribe the video
    if (!transcript && videoData.videoUrl) {
      console.log("🎤 No caption found, attempting audio transcription...");
      try {
        const transcriptResponse = await fetch("/api/transcribe-audio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ audioUrl: videoData.videoUrl }),
        });
        
        if (transcriptResponse.ok) {
          const { transcript: audioTranscript } = await transcriptResponse.json();
          transcript = audioTranscript;
          console.log(`✅ Transcription successful: ${transcript.length} characters`);
        } else {
          const error = await transcriptResponse.json();
          console.error("❌ Transcription failed:", error);
        }
      } catch (error) {
        console.error("❌ Failed to transcribe Instagram video:", error);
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
    
    console.log(`📝 TikTok description length: ${transcript.length} characters`);
    
    // Try to transcribe the TikTok video audio
    const videoUrl = videoData.videoUrl || videoData.downloadUrl;
    if (videoUrl) {
      console.log("🎤 Attempting audio transcription for TikTok video...");
      try {
        const transcriptResponse = await fetch("/api/transcribe-audio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ audioUrl: videoUrl }),
        });
        
        if (transcriptResponse.ok) {
          const { transcript: audioTranscript } = await transcriptResponse.json();
          transcript = audioTranscript || transcript;
          console.log(`✅ Transcription successful: ${transcript.length} characters`);
        } else {
          const error = await transcriptResponse.json();
          console.error("❌ Transcription failed:", error);
        }
      } catch (error) {
        console.error("❌ Failed to transcribe TikTok video:", error);
      }
    }
  }

  // If still no transcript, throw error
  if (!transcript || transcript.trim().length === 0) {
    console.error("❌ No transcript available after all attempts");
    throw new Error("Could not extract or transcribe audio from the video. Please try a different video.");
  }

  console.log(`✅ Final transcript length: ${transcript.length} characters`);

  // Step 2: Analyze script with AI and generate scenes
  console.log("🤖 Analyzing script with AI...");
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
    console.error("❌ AI analysis failed:", error);
    throw new Error(error.error || "Failed to analyze script");
  }

  const { generatedScript, scenes } = await aiResponse.json();
  console.log("✅ AI analysis complete");
  console.log(`📋 Generated ${scenes?.length || 0} scenes`);

  return {
    originalScript: transcript,
    generatedScript,
    scenes: scenes || [],
    metadata,
  };
}