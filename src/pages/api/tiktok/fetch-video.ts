import type { NextApiRequest, NextApiResponse } from "next";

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

    const rapidApiKey = process.env.RAPIDAPI_KEY;
    
    if (!rapidApiKey) {
      return res.status(500).json({ 
        error: "RapidAPI key not configured",
        message: "Please add RAPIDAPI_KEY to your .env.local file"
      });
    }

    console.log("🎵 Fetching TikTok video via RapidAPI:", url);

    // Use RapidAPI TikTok scraper to avoid rate limiting
    const response = await fetch(
      `https://tiktok-video-no-watermark2.p.rapidapi.com/?url=${encodeURIComponent(url)}&hd=1`,
      {
        method: "GET",
        headers: {
          "X-RapidAPI-Key": rapidApiKey,
          "X-RapidAPI-Host": "tiktok-video-no-watermark2.p.rapidapi.com",
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ RapidAPI error:", response.status, errorText);
      return res.status(response.status).json({
        error: "Failed to fetch TikTok video",
        message: "Could not retrieve video from TikTok. The video may be private or unavailable.",
      });
    }

    const data = await response.json();
    console.log("✅ TikTok data fetched successfully via RapidAPI");

    // Extract video information from RapidAPI response
    const videoData = data.data;
    
    if (!videoData) {
      return res.status(404).json({ 
        error: "Video not found",
        message: "The TikTok video could not be found. It may be private or deleted."
      });
    }

    // Return the video data in our standard format
    return res.status(200).json({
      success: true,
      videoUrl: videoData.play || videoData.hdplay || videoData.wmplay,
      title: videoData.title || "TikTok Video",
      author: videoData.author?.nickname || "Unknown",
      thumbnail: videoData.cover || videoData.origin_cover || null,
      duration: videoData.duration || null,
      description: videoData.title || null,
      platform: "tiktok",
    });

  } catch (error) {
    console.error("❌ TikTok fetch error:", error);
    
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    
    return res.status(500).json({
      error: "Failed to fetch TikTok video",
      message: errorMessage,
      details: "There was an error fetching the TikTok video. Please try again or use a different URL.",
    });
  }
}