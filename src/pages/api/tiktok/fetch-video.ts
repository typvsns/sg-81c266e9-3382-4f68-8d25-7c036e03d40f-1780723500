import type { NextApiRequest, NextApiResponse } from "next";
import Tiktok from "@xct007/tiktok-scraper";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "Video URL is required" });
    }

    console.log("🎵 Fetching TikTok video with @xct007/tiktok-scraper:", url);

    // Use the @xct007/tiktok-scraper package
    const data = await Tiktok(url, {
      parse: true,
      keys: ["desc_language"],
    }) as any;

    console.log("✅ TikTok data fetched successfully");
    console.log("📦 Parsed data structure:", JSON.stringify(data, null, 2));

    if (!data) {
      return res.status(404).json({
        error: "Video not found",
        message: "The TikTok video could not be found. It may be private or deleted.",
      });
    }

    // Extract video information from the parsed data
    return res.status(200).json({
      success: true,
      videoUrl: data.video?.playAddr || data.video?.downloadAddr || null,
      title: data.desc || "TikTok Video",
      author: data.author?.nickname || data.author?.unique_id || "Unknown",
      thumbnail: data.video?.cover || data.video?.dynamicCover || null,
      duration: data.video?.duration || null,
      description: data.desc || null,
      transcript: data.desc || null,
      platform: "tiktok",
    });
  } catch (error) {
    console.error("❌ TikTok fetch error:", error);
    
    // Provide detailed error information
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    const errorStack = error instanceof Error ? error.stack : "";
    const errorType = error?.constructor?.name || typeof error;
    
    console.error("Error details:", {
      message: errorMessage,
      stack: errorStack,
      type: errorType,
    });
    
    return res.status(500).json({
      error: "Failed to fetch TikTok video",
      message: errorMessage,
      details: "There was an error fetching the TikTok video. Please try again or use a different URL.",
    });
  }
}