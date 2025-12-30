import type { NextApiRequest, NextApiResponse } from "next";
// @ts-expect-error - Package lacks type definitions
import { ttdl } from "@bochilteam/scraper-tiktok";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  console.log("🔧 TikTok API Handler Called (using @bochilteam/scraper-tiktok)");
  
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "Video URL is required" });
    }

    console.log("📹 Fetching TikTok video:", url);
    
    // Check if ttdl is available
    if (typeof ttdl !== 'function') {
      console.error("❌ ttdl function not found in import. Check scraper version.");
      // dynamic import attempt for debugging
      const pkg = await import("@bochilteam/scraper-tiktok");
      console.log("📦 Package exports:", Object.keys(pkg));
      
      return res.status(500).json({ 
        error: "Scraper Configuration Error", 
        message: "The TikTok scraper module is not loading correctly." 
      });
    }

    // Use the ttdl (TikTok downloader) function from the scraper
    const data = await ttdl(url);

    console.log("📦 Scraper response received");
    console.log("📦 Available keys:", Object.keys(data));

    // Check if scraping was successful
    if (!data || data.status !== "success") {
      console.error("❌ TikTok scraper failed:", data);
      return res.status(400).json({
        error: "Failed to fetch TikTok video",
        message: "Could not scrape video from TikTok"
      });
    }

    // Extract video data
    const videoData = data.result;
    
    console.log("📦 Video data keys:", Object.keys(videoData));
    console.log("📦 Video URLs available:", {
      hasVideo: !!videoData.video,
      hasMusic: !!videoData.music
    });

    // Get the best quality video URL (no watermark if available)
    const videoUrl = videoData.video?.[0] || videoData.video;
    
    if (!videoUrl) {
      return res.status(500).json({
        error: "No video URL found in scraper response",
        details: "The scraper did not return a video download link"
      });
    }

    console.log("✅ Video URL extracted:", typeof videoUrl === "string" ? videoUrl.substring(0, 100) + "..." : "URL array");

    // Return the video data
    return res.status(200).json({
      success: true,
      videoUrl: typeof videoUrl === "string" ? videoUrl : videoUrl,
      thumbnailUrl: videoData.cover || "",
      title: videoData.title || "",
      author: videoData.author?.nickname || "",
      duration: videoData.duration || 0,
      platform: "tiktok" as const,
    });
  } catch (error) {
    console.error("❌ Error fetching TikTok video:", error);
    return res.status(500).json({
      error: "Internal server error",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
}