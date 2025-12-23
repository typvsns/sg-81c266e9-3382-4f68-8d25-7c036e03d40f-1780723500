export interface VideoAnalysisRequest {
  url: string;
  platform: "youtube" | "instagram" | "tiktok";
}

export interface VideoAnalysisResponse {
  id: string;
  originalScript: string;
  generatedScript: string;
  metadata: {
    title: string;
    duration: number;
    thumbnail: string;
  };
}

export async function analyzeVideo(
  request: VideoAnalysisRequest
): Promise<VideoAnalysisResponse> {
  try {
    const response = await fetch("/api/analyze-video", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Analysis failed: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Video analysis error:", error);
    throw error;
  }
}