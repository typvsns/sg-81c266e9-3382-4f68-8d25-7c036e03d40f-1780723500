import type { StyleOptions } from "@/types";
import { updateProjectStatus } from "./projectService";

export async function generateVideo(
  projectId: string,
  script: string,
  styles: StyleOptions
) {
  try {
    await updateProjectStatus(projectId, "generating", null, "Generating voiceover...");

    // Step 1: Generate voiceover with ElevenLabs
    const voiceResponse = await fetch("/api/elevenlabs/generate-voice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        script,
        voiceStyle: styles.voiceoverStyle,
      }),
    });

    if (!voiceResponse.ok) {
      throw new Error("Failed to generate voiceover");
    }

    const voiceData = await voiceResponse.json();
    
    await updateProjectStatus(projectId, "generating", null, "Creating visuals with AI...");

    // Step 2: Generate video with RunwayML
    const videoResponse = await fetch("/api/runwayml/generate-video", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        script,
        imageStyle: styles.imageStyle,
        audioUrl: voiceData.audioUrl,
      }),
    });

    if (!videoResponse.ok) {
      throw new Error("Failed to start video generation");
    }

    const videoData = await videoResponse.json();
    const taskId = videoData.taskId;

    await updateProjectStatus(projectId, "generating", taskId, "Processing video...");

    // Return task ID for polling
    return {
      taskId,
      status: "processing",
    };
  } catch (error) {
    console.error("Video generation error:", error);
    await updateProjectStatus(projectId, "failed");
    throw error;
  }
}

export async function pollGenerationStatus(taskId: string) {
  try {
    const response = await fetch(`/api/runwayml/check-status?taskId=${taskId}`);
    
    if (!response.ok) {
      throw new Error("Failed to check generation status");
    }

    const data = await response.json();

    return {
      status: data.status,
      progress: data.progress,
      videoUrl: data.videoUrl,
      error: data.error,
    };
  } catch (error) {
    console.error("Status polling error:", error);
    throw error;
  }
}