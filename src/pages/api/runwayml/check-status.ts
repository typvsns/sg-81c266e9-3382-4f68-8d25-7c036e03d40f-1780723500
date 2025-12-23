import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { taskId } = req.body;

  if (!taskId || typeof taskId !== "string") {
    return res.status(400).json({ error: "Task ID is required" });
  }

  const apiKey = process.env.RUNWAYML_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "RunwayML API key not configured" });
  }

  try {
    const response = await fetch(
      `https://api.runwayml.com/v1/tasks/${taskId}`,
      {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`RunwayML API error: ${errorText}`);
    }

    const data = await response.json();

    return res.status(200).json({
      status: data.status,
      progress: data.progress || 0,
      videoUrl: data.output?.video_url || data.video_url || null,
      error: data.error || null,
    });
  } catch (error) {
    console.error("RunwayML status check error:", error);
    return res.status(500).json({
      error: "Failed to check video status",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
}