import type { NextApiRequest, NextApiResponse } from "next";

/**
 * Extract video ID from TikTok URL
 * Supports formats:
 * - https://www.tiktok.com/@username/video/1234567890123456789
 * - https://vm.tiktok.com/ZMxxx/ (short links - requires redirect handling)
 */
function extractTikTokVideoId(url: string): string | null {
  try {
    // Standard TikTok video URL pattern
    const standardMatch = url.match(/\/video\/(\d+)/);
    if (standardMatch) {
      return standardMatch[1];
    }
    
    // Try to extract from short URL (vm.tiktok.com)
    if (url.includes("vm.tiktok.com") || url.includes("vt.tiktok.com")) {
      // Short links need to be resolved first
      return null;
    }
    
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
    const videoId = extractTikTokVideoId(url);
    
    if (!videoId) {
      return res.status(400).json({ 
        error: "Could not extract video ID from TikTok URL. Please provide a full TikTok video URL like: https://www.tiktok.com/@username/video/1234567890123456789" 
      });
    }

    console.log(`Extracted TikTok video ID: ${videoId}`);

    // Try multiple possible endpoints for video data
    const endpoints = [
      `/video/id/${videoId}`,
      `/video/${videoId}`,
      `/post/${videoId}`,
      `/post/id/${videoId}`
    ];

    const apiHost = "tiktok-scrapper-videos-music-challenges-downloader.p.rapidapi.com";
    let videoData = null;
    let lastError = null;

    for (const endpoint of endpoints) {
      try {
        const apiUrl = `https://${apiHost}${endpoint}`;
        console.log(`Trying endpoint: ${apiUrl}`);

        const response = await fetch(apiUrl, {
          method: "GET",
          headers: {
            "x-rapidapi-host": apiHost,
            "x-rapidapi-key": rapidApiKey,
          },
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error(`Endpoint ${endpoint} failed:`, response.status, errorData);
          
          // If we get a 403, it's likely a subscription issue - stop trying
          if (response.status === 403 || errorData.message?.includes("not subscribed") || errorData.message?.includes("subscription")) {
            return res.status(503).json({ 
              error: "TikTok video analysis requires a RapidAPI subscription. Please subscribe to the TikTok Scraper API on RapidAPI to use this feature.",
              code: "SUBSCRIPTION_REQUIRED"
            });
          }
          
          lastError = errorData;
          continue;
        }

        const data = await response.json();
        
        // Check if we got valid video data
        if (data && (data.video || data.aweme_detail || data.itemInfo || data.data)) {
          console.log(`Successfully fetched video data from: ${endpoint}`);
          videoData = data;
          break;
        }

        console.log(`Endpoint ${endpoint} returned data but no video found`);
        lastError = { message: "No video data in response" };
        
      } catch (error) {
        console.error(`Error trying endpoint ${endpoint}:`, error);
        lastError = error;
        continue;
      }
    }

    if (!videoData) {
      console.error("All endpoints failed. Last error:", lastError);
      return res.status(500).json({ 
        error: "Unable to fetch TikTok video. Please ensure you have an active RapidAPI subscription and the video URL is correct.",
        details: lastError
      });
    }

    // Extract video information from the response
    // The structure may vary, so we check multiple possible paths
    const video = videoData.video || videoData.aweme_detail || videoData.itemInfo?.itemStruct || videoData.data;
    
    if (!video) {
      console.error("Could not extract video from response:", JSON.stringify(videoData).substring(0, 200));
      return res.status(500).json({ 
        error: "Unable to parse video data from TikTok API response" 
      });
    }

    // Extract fields with fallbacks for different response structures
    const title = video.desc || video.title || video.description || video.video?.description || "TikTok Video";
    const description = video.desc || video.description || video.video?.description || "";
    const thumbnail = video.video?.cover || video.video?.origin_cover || video.video?.dynamic_cover || video.cover || video.thumbnail || "";
    const duration = video.video?.duration || video.duration || 0;
    const author = video.author?.nickname || video.author?.unique_id || video.author?.username || "TikTok User";
    
    // Try multiple paths for download URL
    const downloadUrl = 
      video.video?.play_addr?.url_list?.[0] || 
      video.video?.download_addr?.url_list?.[0] ||
      video.video?.downloadAddr ||
      video.downloadUrl ||
      video.play ||
      video.video_url ||
      "";

    console.log("📊 Extracted video data:");
    console.log("  - Title:", title);
    console.log("  - Description:", description?.substring(0, 100));
    console.log("  - Download URL:", downloadUrl);
    console.log("  - Thumbnail:", thumbnail?.substring(0, 100));
    console.log("  - Author:", author);
    
    if (!downloadUrl) {
      console.warn("⚠️ No download URL found in video data!");
      console.log("Full video object structure:", JSON.stringify(video, null, 2).substring(0, 500));
    }

    console.log("✅ Successfully extracted video data");

    return res.status(200).json({
      title,
      description,
      thumbnail,
      duration,
      author,
      downloadUrl,
      videoUrl: downloadUrl, // Ensure both fields are set
      username: author,
    });

  } catch (error) {
    console.error("TikTok fetch error:", error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : "Failed to fetch TikTok video. Please check the URL and try again." 
    });
  }
}