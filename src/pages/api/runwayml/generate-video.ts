import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { script, imageStyle, audioUrl } = req.body;

  if (!script) {
    return res.status(400).json({ error: "Script is required" });
  }

  const apiKey = process.env.RUNWAYML_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "RunwayML API key not configured" });
  }

  try {
    // Create a text-to-video task
    const response = await fetch("https://api.runwayml.com/v1/text-to-video", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        text_prompt: script,
        style: imageStyle,
        duration: 10, // seconds
        resolution: "1280x720",
        fps: 30,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`RunwayML API error: ${errorText}`);
    }

    const data = await response.json();

    // Return the task ID for status polling
    return res.status(200).json({
      taskId: data.id || data.task_id,
      status: "processing",
      message: "Video generation started",
    });
  } catch (error) {
    console.error("RunwayML API error:", error);
    return res.status(500).json({
      error: "Failed to start video generation",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
}