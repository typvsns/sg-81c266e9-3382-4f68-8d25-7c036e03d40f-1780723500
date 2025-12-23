import { updateProjectAnalysis, updateProjectStatus } from "./projectService";

export interface AnalyzeVideoParams {
  projectId: string;
  url: string;
  platform: "youtube" | "instagram" | "tiktok";
}

// Extract video ID from URL
function extractVideoId(url: string, platform: string): string | null {
  try {
    if (platform === "youtube") {
      // Handle youtube.com and youtu.be URLs
      const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
        /youtube\.com\/embed\/([^&\n?#]+)/,
        /youtube\.com\/v\/([^&\n?#]+)/,
      ];
      
      for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match) return match[1];
      }
    } else if (platform === "instagram") {
      const match = url.match(/instagram\.com\/(?:p|reel|tv)\/([^/?#&]+)/);
      return match ? match[1] : null;
    } else if (platform === "tiktok") {
      const match = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/);
      return match ? match[1] : null;
    }
  } catch (error) {
    console.error("Error extracting video ID:", error);
  }
  return null;
}

export async function analyzeVideo({ projectId, url, platform }: AnalyzeVideoParams) {
  try {
    await updateProjectStatus(projectId, "analyzing");

    let originalScript = "";
    let metadata: Record<string, unknown> = {};

    // YouTube analysis
    if (platform === "youtube") {
      const videoId = extractVideoId(url, platform);
      if (!videoId) {
        throw new Error("Invalid YouTube URL");
      }

      const response = await fetch("/api/youtube/fetch-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId }),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch YouTube video");
      }

      const data = await response.json();
      originalScript = data.transcript;
      metadata = data.details;
    } 
    // Instagram/TikTok would use different APIs or scraping services
    else {
      // For now, use mock data for Instagram/TikTok
      originalScript = "Mock transcript for " + platform + " video. This would be replaced with actual transcript extraction.";
      metadata = { platform, url };
    }

    // Generate improved script using AI
    const scriptResponse = await fetch("/api/ai/analyze-script", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        originalScript,
        platform,
        videoMetadata: metadata,
      }),
    });

    if (!scriptResponse.ok) {
      throw new Error("Failed to generate script");
    }

    const scriptData = await scriptResponse.json();

    const fullMetadata = {
      ...metadata,
      grokInsights: scriptData.grokInsights,
      aiModel: scriptData.model,
    };

    // Update project with analysis results
    await updateProjectAnalysis(
      projectId, 
      originalScript, 
      scriptData.generatedScript, 
      fullMetadata
    );

    await updateProjectStatus(projectId, "analyzed");

    return {
      originalScript,
      generatedScript: scriptData.generatedScript,
      grokInsights: scriptData.grokInsights,
      metadata: fullMetadata
    };
  } catch (error) {
    console.error("Video analysis error:", error);
    await updateProjectStatus(projectId, "failed");
    throw error;
  }
}