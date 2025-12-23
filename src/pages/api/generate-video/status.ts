import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { jobId } = req.query;

    if (!jobId || typeof jobId !== "string") {
      return res.status(400).json({ error: "Missing job ID" });
    }

    // TODO: Check actual job status from your queue/database
    // Poll your video generation service for progress
    
    // Mock response for now - replace with actual status check
    const mockProgress = Math.min(100, Math.floor(Math.random() * 100));
    
    return res.status(200).json({
      jobId,
      status: mockProgress >= 100 ? "completed" : "processing",
      progress: mockProgress,
      outputUrl: mockProgress >= 100 
        ? "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
        : undefined,
    });
  } catch (error) {
    console.error("Status check error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
}