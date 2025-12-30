import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  console.log("🎬 TikTok API called");
  
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    console.log("📝 TikTok URL received:", url);

    // Dynamic import to avoid build issues
    let ttdl;
    try {
      console.log("📦 Attempting to import @bochilteam/scraper-tiktok...");
      const scraperModule = await import("@bochilteam/scraper-tiktok");
      console.log("✅ Module imported successfully");
      console.log("📋 Available exports:", Object.keys(scraperModule));
      
      // Use tiktokdl based on TypeScript error feedback
      // @ts-ignore - Dynamic import typing can be tricky
      ttdl = scraperModule.tiktokdl || scraperModule.default?.tiktokdl || scraperModule.default;
      
      if (!ttdl) {
        console.error("❌ tiktokdl function not found in exports");
        return res.status(500).json({ 
          error: "TikTok scraper not properly configured",
          availableExports: Object.keys(scraperModule)
        });
      }
      
      console.log("✅ tiktokdl function found, type:", typeof ttdl);
    } catch (importError) {
      console.error("❌ Import error:", importError);
      return res.status(500).json({ 
        error: "Failed to load TikTok scraper",
        details: importError instanceof Error ? importError.message : "Unknown import error"
      });
    }

    console.log("🚀 Calling ttdl function...");
    const result = await ttdl(url);
    console.log("📦 Scraper result received");
    console.log("📋 Result keys:", Object.keys(result || {}));

    if (!result) {
      console.error("❌ No result returned from scraper");
      return res.status(500).json({ error: "Failed to fetch TikTok video - no result" });
    }

    console.log("🔍 Checking result structure...");
    
    // Handle different response structures
    const videoData = result.video || result.data?.video || result;
    const audioData = result.music || result.data?.music || result.audio;
    
    console.log("📹 Video data available:", !!videoData);
    console.log("🎵 Audio data available:", !!audioData);

    // Extract video URLs (try multiple possible formats)
    const videoUrls = videoData?.urls || videoData?.downloadAddr || [videoData?.url].filter(Boolean);
    const videoUrl = Array.isArray(videoUrls) ? videoUrls[0] : videoUrls;

    if (!videoUrl) {
      console.error("❌ No video URL found in result");
      console.log("📋 Full result structure:", JSON.stringify(result, null, 2));
      return res.status(500).json({ 
        error: "Video URL not found in scraper response",
        resultStructure: Object.keys(result)
      });
    }

    console.log("✅ Video URL extracted successfully");

    const response = {
      success: true,
      videoUrl: videoUrl,
      audioUrl: audioData?.playUrl || audioData?.url || null,
      title: result.title || result.desc || "TikTok Video",
      thumbnail: result.cover || result.thumbnail || null,
      duration: result.duration || null,
      author: result.author?.nickname || result.author?.uniqueId || "Unknown",
    };

    console.log("✅ Sending successful response");
    return res.status(200).json(response);

  } catch (error) {
    console.error("❌ TikTok fetch error:", error);
    console.error("❌ Error stack:", error instanceof Error ? error.stack : "No stack trace");
    
    return res.status(500).json({
      error: "Failed to fetch TikTok video",
      message: error instanceof Error ? error.message : "Unknown error",
      type: error instanceof Error ? error.constructor.name : typeof error,
    });
  }
}