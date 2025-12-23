import { StyleOptions } from "@/types";
import { updateProjectStatus } from "./projectService";

export interface VideoGenerationRequest {
  script: string;
  styles: StyleOptions;
  projectId: string;
}

export interface VideoGenerationResponse {
  jobId: string;
  estimatedTime: number;
}

export interface GenerationStatus {
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  outputUrl?: string;
  error?: string;
}

export async function generateVideo(request: VideoGenerationRequest): Promise<VideoGenerationResponse> {
  // Update status to generating
  await updateProjectStatus(request.projectId, "generating", 0);

  const response = await fetch("/api/generate-video", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    await updateProjectStatus(request.projectId, "error");
    throw new Error(`Generation failed: ${response.statusText}`);
  }

  const result: VideoGenerationResponse = await response.json();

  // Update project with job ID
  await updateProjectStatus(request.projectId, "generating", 0, result.jobId);

  return result;
}

export async function checkGenerationStatus(jobId: string, projectId: string): Promise<GenerationStatus> {
  const response = await fetch(`/api/generate-video/status?jobId=${jobId}`);

  if (!response.ok) {
    throw new Error(`Status check failed: ${response.statusText}`);
  }

  const status: GenerationStatus = await response.json();

  // Update project status based on generation status
  if (status.status === "completed" && status.outputUrl) {
    await updateProjectStatus(projectId, "completed", 100, jobId, status.outputUrl);
  } else if (status.status === "failed") {
    await updateProjectStatus(projectId, "error", status.progress, jobId);
  } else {
    await updateProjectStatus(projectId, "generating", status.progress, jobId);
  }

  return status;
}