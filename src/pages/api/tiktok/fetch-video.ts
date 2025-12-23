import type { NextApiRequest, NextApiResponse } from "next";

/**
 * Extract video ID from TikTok URL
 * Supports formats:
 * - https://www.tiktok.com/@username/video/1234567890123456789
 * - https://vm.tiktok.com/ZMxxx/ (short links - needs redirect)
 */
function extractVideoId(url: string): string | null {
  try {
    // Standard TikTok video URL pattern
    const videoMatch = url.match(/\/video\/(\d+)/);
    if (videoMatch) {
      return videoMatch[1];
    }
    
    // Could be a short link - we'll need to handle this differently
    return null;
  } catch (error) {
    return null;
  }
}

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
    // Extract video ID from URL
    const videoId = extractVideoId(url);
    
    if (!videoId) {
      return res.status(400).json({ 
        error: "Could not extract video ID from TikTok URL. Please provide a valid TikTok video URL (e.g., https://www.tiktok.com/@username/video/1234567890123456789)" 
      });
    }

    // Try different possible endpoints for video details
    // Based on API patterns: /user/story, /user/posts use specific IDs
    // Video endpoints likely follow similar pattern
    const possibleEndpoints = [
      `https://tiktok-scraper7.p.rapidapi.com/video/details?aweme_id=${videoId}`,
      `https://tiktok-scraper7.p.rapidapi.com/video/info?aweme_id=${videoId}`,
      `https://tiktok-scraper7.p.rapidapi.com/post/details?aweme_id=${videoId}`,
      `https://tiktok-scraper7.p.rapidapi.com/video/details?video_id=${videoId}`,
      `https://tiktok-scraper7.p.rapidapi.com/video/info?video_id=${videoId}`,
    ];

    let lastError = null;
    
    for (const endpoint of possibleEndpoints) {
      try {
        console.log(`Trying TikTok endpoint: ${endpoint}`);
        
        const response = await fetch(endpoint, {
          method: "GET",
          headers: {
            "x-rapidapi-host": "tiktok-scraper7.p.rapidapi.com",
            "x-rapidapi-key": rapidApiKey,
          },
        });

        if (response.ok) {
          const data = await response.json();
          
          console.log(`Endpoint ${endpoint} returned data:`, JSON.stringify(data).substring(0, 200));
          
          // Check if we got valid video data
          if (data.data || data.video || data.aweme_detail || data.aweme_list) {
            const videoData = data.data || data.video || data.aweme_detail || (data.aweme_list && data.aweme_list[0]);
            
            if (videoData) {
              return res.status(200).json({
                title: videoData.title || videoData.desc || videoData.description || "TikTok Video",
                description: videoData.desc || videoData.description || "",
                thumbnail: videoData.cover || videoData.origin_cover || videoData.dynamic_cover || videoData.thumbnail || "",
                duration: videoData.duration || 0,
                author: videoData.author?.nickname || videoData.author?.unique_id || "Unknown",
                downloadUrl: videoData.play || videoData.hdplay || videoData.download_addr?.url_list?.[0] || videoData.download_url || "",
              });
            }
          }
        }

        const errorData = await response.json().catch(() => ({}));
        lastError = errorData;
        
        console.log(`Endpoint ${endpoint} failed:`, response.status, JSON.stringify(errorData).substring(0, 200));
        
        // If we get a 403 or subscription error, stop trying
        if (response.status === 403 || errorData.message?.includes("not subscribed") || errorData.message?.includes("subscription")) {
          console.error("TikTok API subscription error:", errorData);
          return res.status(503).json({ 
            error: "TikTok video analysis requires a RapidAPI subscription. Please subscribe to the TikTok Scraper API on RapidAPI to use this feature.",
            code: "SUBSCRIPTION_REQUIRED"
          });
        }
        
        // Continue to next endpoint
        continue;
      } catch (err) {
        console.error(`Error trying endpoint:`, err);
        lastError = err;
        continue;
      }
    }

    // If we've tried all endpoints and none worked
    throw new Error(
      `Unable to fetch TikTok video. Tried multiple endpoints but none returned valid data. This may mean: 1) The video ID extraction failed, 2) The API requires a different endpoint, or 3) You need to subscribe to the TikTok Scraper API on RapidAPI. Last error: ${JSON.stringify(lastError)}`
    );
  } catch (error) {
    console.error("TikTok fetch error:", error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : "Failed to fetch TikTok video. Please check your RapidAPI subscription and ensure you're using a valid TikTok video URL." 
    });
  }
}