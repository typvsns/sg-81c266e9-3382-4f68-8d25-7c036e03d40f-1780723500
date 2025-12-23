import { updateProjectAnalysis, updateProjectStatus } from "./projectService";

export interface VideoAnalysisRequest {
  url: string;
  platform: "youtube" | "instagram" | "tiktok";
  projectId: string;
}

export interface VideoAnalysisResponse {
  id: string;
  originalScript: string;
  generatedScript: string;
  metadata: {
    title?: string;
    duration?: number;
    thumbnail?: string;
    views?: number;
    author?: string;
  };
}

export async function analyzeVideo(request: VideoAnalysisRequest): Promise<VideoAnalysisResponse> {
  // Update status to analyzing
  await updateProjectStatus(request.projectId, "analyzing");

  try {
    const response = await fetch("/api/analyze-video", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Analysis failed: ${response.statusText}`);
    }

    const result: VideoAnalysisResponse = await response.json();

    // Update project with analysis results
    await updateProjectAnalysis(
      request.projectId,
      result.originalScript,
      result.generatedScript,
      result.metadata
    );

    return result;
  } catch (error) {
    // Update status to error
    await updateProjectStatus(request.projectId, "error");
    throw error;
  }
}