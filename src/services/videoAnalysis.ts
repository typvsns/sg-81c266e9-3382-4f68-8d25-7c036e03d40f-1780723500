import { updateProjectAnalysis, updateProjectStatus } from "./projectService";

export interface AnalyzeVideoParams {
  projectId: string;
  url: string;
  platform: "youtube" | "instagram" | "tiktok";
}

export async function analyzeVideo({ projectId, url, platform }: AnalyzeVideoParams) {
  try {
    await updateProjectStatus(projectId, "analyzing");

    let originalScript = "";
    let metadata: Record<string, any> = {};

    // 1. Fetch Video Data
    if (platform === "youtube") {
      const response = await fetch("/api/youtube/fetch-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) throw new Error("Failed to fetch YouTube video");
      
      const data = await response.json();
      originalScript = data.transcript;
      metadata = {
        title: data.title,
        description: data.description,
        duration: data.duration,
        thumbnail: data.thumbnail,
        channel: data.channelTitle,
        views: data.viewCount,
        originalData: data
      };
    } else {
      // Mock for others for now
      originalScript = `Content from ${url}`;
      metadata = { platform, url };
    }

    // 2. AI Analysis & Script Generation
    const aiResponse = await fetch("/api/ai/analyze-script", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        originalScript,
        platform,
        videoMetadata: metadata,
      }),
    });

    if (!aiResponse.ok) throw new Error("Failed to analyze script");
    
    const aiData = await aiResponse.json();
    const fullMetadata = { ...metadata, ...aiData.grokInsights };

    // 3. Update Project
    await updateProjectAnalysis(
      projectId,
      originalScript,
      aiData.generatedScript,
      fullMetadata
    );

    return {
      originalScript,
      generatedScript: aiData.generatedScript,
      metadata: fullMetadata,
      // Return specific fields for easy UI access
      title: metadata.title,
      description: metadata.description,
      duration: metadata.duration,
      thumbnail: metadata.thumbnail
    };
  } catch (error) {
    console.error("Video analysis error:", error);
    await updateProjectStatus(projectId, "failed");
    throw error;
  }
}