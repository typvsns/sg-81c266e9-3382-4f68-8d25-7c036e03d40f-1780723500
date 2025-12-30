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

    console.log("🎵 Fetching TikTok video:", url);

    // Fetch and parse TikTok data using @xct007/tiktok-scraper
    const data = await Tiktok(url, {
      parse: true,
      keys: ["desc_language"], // Include language info
    });

    console.log("✅ TikTok data fetched successfully");
    console.log("📦 Parsed data structure:", JSON.stringify(data, null, 2));

    // Check if data exists and has the expected structure
    if (!data) {
      return res.status(404).json({ 
        error: "Video not found or unavailable",
        message: "The TikTok video could not be fetched. It may be private or deleted."
      });
    }

    // The parsed data should contain video information
    // Based on the package docs, it returns IParsed object
    const videoData = data as any; // Type assertion since we don't have full type definitions

    // Extract video URL - the package should provide this in the parsed result
    const videoUrl = videoData.play || videoData.video?.playAddr || videoData.video?.downloadAddr;
    
    if (!videoUrl) {
      console.error("❌ No video URL found in response:", videoData);
      return res.status(404).json({ 
        error: "Video URL not found",
        message: "Could not extract video URL from TikTok response",
        data: videoData
      });
    }

    console.log("🎬 Video URL extracted:", videoUrl);

    // Return the video data
    return res.status(200).json({
      success: true,
      videoUrl: videoUrl,
      title: videoData.title || videoData.desc || "TikTok Video",
      author: videoData.author?.nickname || videoData.author?.uniqueId || "Unknown",
      thumbnail: videoData.cover || videoData.dynamicCover || null,
      duration: videoData.duration || null,
      description: videoData.desc || null,
      language: videoData.desc_language || null,
      platform: "tiktok",
    });

  } catch (error) {
    console.error("❌ TikTok fetch error:", error);
    
    // Provide detailed error information
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    const errorStack = error instanceof Error ? error.stack : undefined;
    
    console.error("Error details:", {
      message: errorMessage,
      stack: errorStack,
      type: error instanceof Error ? error.constructor.name : typeof error,
    });

    return res.status(500).json({
      error: "Failed to fetch TikTok video",
      message: errorMessage,
      details: "There was an error fetching the TikTok video. Please try again or use a different URL.",
    });
  }
}