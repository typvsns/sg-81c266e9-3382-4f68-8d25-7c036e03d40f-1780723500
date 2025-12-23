import type { VideoAnalysis, Platform, SceneDescription } from "@/types";

interface AnalyzeVideoRequest {
  projectId: string;
  url: string;
  platform: Platform;
}

export async function analyzeVideo(request: AnalyzeVideoRequest): Promise<VideoAnalysis> {
  const { url, platform } = request;

  // Step 1: Fetch video and extract transcript
  const fetchResponse = await fetch(`/api/${platform}/fetch-video`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });

  if (!fetchResponse.ok) {
    const error = await fetchResponse.json();
    throw new Error(error.error || "Failed to fetch video");
  }

  const { videoUrl, metadata } = await fetchResponse.json();

  // Step 2: Transcribe audio
  const transcriptResponse = await fetch("/api/transcribe-audio", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ videoUrl }),
  });

  if (!transcriptResponse.ok) {
    const error = await transcriptResponse.json();
    throw new Error(error.error || "Failed to transcribe audio");
  }

  const { transcript } = await transcriptResponse.json();

  // Step 3: Analyze script with AI and generate scenes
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