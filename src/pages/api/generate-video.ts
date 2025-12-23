import type { NextApiRequest, NextApiResponse } from "next";

/**
 * Legacy endpoint - redirects to new modular API structure
 * Kept for backwards compatibility
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  return res.status(410).json({ 
    error: "This endpoint has been deprecated. Please use /api/elevenlabs/generate-voice and /api/runwayml/generate-video instead." 
  });
}