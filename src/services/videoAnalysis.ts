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

    // 1. Fetch Video Data based on platform
    if (platform === "youtube") {
      const response = await fetch("/api/youtube/fetch-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch YouTube video");
      }
      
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
    } else if (platform === "instagram") {
      const response = await fetch("/api/instagram/fetch-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch Instagram video");
      }
      
      const data = await response.json();
      originalScript = data.transcript || data.description || "";
      metadata = {
        title: data.title,
        description: data.description,
        thumbnail: data.thumbnail,
        username: data.username,
        videoUrl: data.videoUrl,
        originalData: data
      };
    } else if (platform === "tiktok") {
      const response = await fetch("/api/tiktok/fetch-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch TikTok video");
      }
      
      const data = await response.json();
      originalScript = data.transcript || data.description || "";
      metadata = {
        title: data.title,
        description: data.description,
        thumbnail: data.thumbnail,
        username: data.username,
        videoUrl: data.videoUrl,
        originalData: data
      };
    }

    // Validate that we have content to work with
    if (!originalScript || originalScript.trim().length === 0) {
      // Fallback to description if available
      if (metadata.description && metadata.description.trim().length > 0) {
        originalScript = metadata.description;
      } else {
        throw new Error(
          "No script or description found for this video. Please try a different video with captions or a description."
        );
      }
    }

    // Log for debugging
    console.log("Original script length:", originalScript.length);
    console.log("Original script preview:", originalScript.substring(0, 200));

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

    if (!aiResponse.ok) {
      const errorData = await aiResponse.json();
      throw new Error(errorData.error || "Failed to analyze script");
    }
    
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
      title: metadata.title,
      description: metadata.description,
      thumbnail: metadata.thumbnail
    };
  } catch (error) {
    console.error("Video analysis error:", error);
    await updateProjectStatus(projectId, "error");
    throw error;
  }
}