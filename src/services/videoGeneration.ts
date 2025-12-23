import type { StyleOptions, SceneDescription } from "@/types";

interface GenerateVideoRequest {
  projectId: string;
  script: string;
  scenes: SceneDescription[];
  styles: StyleOptions;
}

interface GenerateVideoResponse {
  taskId: string;
  message: string;
}

export async function generateVideo(
  projectId: string,
  script: string,
  scenes: SceneDescription[],
  styles: StyleOptions
): Promise<GenerateVideoResponse> {
  const response = await fetch("/api/runwayml/generate-video", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      projectId,
      script,
      scenes,
      styles,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to start video generation");
  }

  return response.json();
}

export async function pollGenerationStatus(taskId: string) {
  const response = await fetch("/api/runwayml/check-status", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ taskId }),
  });

  if (!response.ok) {
    throw new Error("Failed to check generation status");
  }

  return response.json();
}