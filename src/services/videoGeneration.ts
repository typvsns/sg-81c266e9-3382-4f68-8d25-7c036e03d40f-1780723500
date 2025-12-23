import { StyleOptions } from "@/types";
import { updateProjectStatus } from "./projectService";

export interface VideoGenerationRequest {
  script: string;
  styles: StyleOptions;
  projectId: string;
  sourceUrl: string;
}

export interface GenerationStatusResponse {
  jobId: string;
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  outputUrl?: string;
}

export async function generateVideo(
  script: string,
  styles: StyleOptions,
  projectId: string,
  sourceUrl: string
): Promise<string> {
  // Simulate API call to start generation
  const response = await fetch("/api/generate-video", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      script,
      styles,
      projectId,
      sourceUrl
    })
  });

  if (!response.ok) {
    throw new Error("Failed to start video generation");
  }

  const data = await response.json();
  return data.jobId;
}

export async function pollGenerationStatus(jobId: string, projectId: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const poll = async () => {
      try {
        const response = await fetch(`/api/generate-video/status?jobId=${jobId}`);
        const data = await response.json();

        // Update local project status if needed
        if (data.status === "processing") {
          await updateProjectStatus(projectId, "generating", data.progress);
        }

        if (data.status === "completed" && data.outputUrl) {
          await updateProjectStatus(projectId, "completed", 100, data.outputUrl);
          resolve(data.outputUrl);
        } else if (data.status === "failed") {
          await updateProjectStatus(projectId, "error");
          reject(new Error("Video generation failed"));
        } else {
          // Continue polling
          setTimeout(poll, 2000);
        }
      } catch (error) {
        reject(error);
      }
    };

    poll();
  });
}