import { StyleOptions } from "@/types";

export interface VideoGenerationRequest {
  script: string;
  styles: StyleOptions;
  videoId: string;
}

export interface VideoGenerationResponse {
  jobId: string;
  status: "queued" | "processing" | "completed" | "failed";
  progress: number;
  outputUrl?: string;
}

export async function generateVideo(
  request: VideoGenerationRequest
): Promise<VideoGenerationResponse> {
  try {
    const response = await fetch("/api/generate-video", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Generation failed: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Video generation error:", error);
    throw error;
  }
}

export async function checkGenerationStatus(
  jobId: string
): Promise<VideoGenerationResponse> {
  try {
    const response = await fetch(`/api/generate-video/status?jobId=${jobId}`, {
      method: "GET",
    });

    if (!response.ok) {
      throw new Error(`Status check failed: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Status check error:", error);
    throw error;
  }
}