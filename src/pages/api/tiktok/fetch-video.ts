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
      console.error("❌ All endpoints failed. Last error:", lastError);
      return res.status(500).json({ 
        error: "Unable to fetch TikTok video. The API might not be properly configured.",
        details: lastError,
        hint: "Please verify your RapidAPI subscription is active for the TikTok Scraper API"
      });
    }

    console.log("✅ Got response from TikTok API");
    console.log("📦 Full API response structure:", JSON.stringify(videoData, null, 2).substring(0, 1000));

    // Extract video information from the response
    // The structure may vary, so we check multiple possible paths
    const video = videoData.video || videoData.aweme_detail || videoData.itemInfo?.itemStruct || videoData.data;
    
    if (!video) {
      console.error("❌ Could not extract video object from response");
      console.error("Response keys:", Object.keys(videoData));
      console.error("First 500 chars of response:", JSON.stringify(videoData).substring(0, 500));
      
      // If we have ANY data at all, try to return it
      if (videoData.desc || videoData.description || videoData.title) {
        console.log("⚠️ Falling back to top-level response data");
        return res.status(200).json({
          title: videoData.desc || videoData.title || "TikTok Video",
          description: videoData.desc || videoData.description || "",
          thumbnail: videoData.cover || "",
          duration: videoData.duration || 0,
          author: videoData.author?.nickname || videoData.author?.unique_id || "TikTok User",
          downloadUrl: videoData.play || videoData.downloadUrl || "",
          videoUrl: videoData.play || videoData.downloadUrl || "",
          username: videoData.author?.nickname || videoData.author?.unique_id || "TikTok User",
        });
      }
      
      return res.status(500).json({ 
        error: "Unable to parse video data from TikTok API response. The API structure might have changed.",
        availableKeys: Object.keys(videoData),
        responsePreview: JSON.stringify(videoData).substring(0, 200)
      });
    }

    console.log("✅ Successfully extracted video object");
    console.log("📦 Video object keys:", Object.keys(video));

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
      video.url ||
      "";

    console.log("📊 Extracted video data:");
    console.log("  - Title:", title);
    console.log("  - Description:", description?.substring(0, 100));
    console.log("  - Download URL:", downloadUrl ? "✅ Found" : "❌ Missing");
    console.log("  - Thumbnail:", thumbnail ? "✅ Found" : "❌ Missing");
    console.log("  - Author:", author);
    
    if (!downloadUrl) {
      console.error("❌ CRITICAL: No download URL found!");
      console.error("Video object structure:", JSON.stringify(video, null, 2).substring(0, 800));
      console.error("Checked paths: video.video?.play_addr, video.video?.download_addr, video.downloadUrl, video.play, video.video_url, video.url");
    }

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