import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "URL is required" });
  }

  const rapidApiKey = process.env.RAPID_API_KEY;

  if (!rapidApiKey) {
    console.error("RAPID_API_KEY is not configured");
    return res.status(500).json({ 
      error: "TikTok API is not configured. Please add your RapidAPI key to continue." 
    });
  }

  try {
    // Try different possible endpoints for TikTok Scraper API
    // Common endpoints: /video/info, /video/data, /media/info
    const possibleEndpoints = [
      `https://tiktok-scraper7.p.rapidapi.com/video/info?url=${encodeURIComponent(url)}`,
      `https://tiktok-scraper7.p.rapidapi.com/video/data?url=${encodeURIComponent(url)}`,
      `https://tiktok-scraper7.p.rapidapi.com/media/info?url=${encodeURIComponent(url)}`,
    ];

    let lastError = null;
    
    for (const endpoint of possibleEndpoints) {
      try {
        const response = await fetch(endpoint, {
          method: "GET",
          headers: {
            "x-rapidapi-host": "tiktok-scraper7.p.rapidapi.com",
            "x-rapidapi-key": rapidApiKey,
          },
        });

        if (response.ok) {
          const data = await response.json();
          
          if (data.data || data.video || data.aweme_detail) {
            const videoData = data.data || data.video || data.aweme_detail;
            
            return res.status(200).json({
              title: videoData.title || videoData.desc || "TikTok Video",
              description: videoData.desc || videoData.description || "",
              thumbnail: videoData.cover || videoData.origin_cover || videoData.thumbnail || "",
              duration: videoData.duration || 0,
              author: videoData.author?.nickname || videoData.author?.unique_id || "Unknown",
              downloadUrl: videoData.play || videoData.hdplay || videoData.download_url || "",
            });
          }
        }

        const errorData = await response.json().catch(() => ({}));
        lastError = errorData;
        
        // If we get a 403 or subscription error, stop trying
        if (response.status === 403 || errorData.message?.includes("not subscribed")) {
          console.error("TikTok API subscription error:", errorData);
          return res.status(503).json({ 
            error: "TikTok video analysis requires a RapidAPI subscription. Please subscribe to the TikTok Scraper API on RapidAPI to use this feature.",
            code: "SUBSCRIPTION_REQUIRED"
          });
        }
        
        // Continue to next endpoint
        continue;
      } catch (err) {
        lastError = err;
        continue;
      }
    }

    // If we've tried all endpoints and none worked
    throw new Error(
      `TikTok API error: Unable to fetch video. Please ensure you have the correct RapidAPI subscription. Last error: ${JSON.stringify(lastError)}`
    );
  } catch (error) {
    console.error("TikTok fetch error:", error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : "Failed to fetch TikTok video. Please check your RapidAPI subscription and try again." 
    });
  }
}