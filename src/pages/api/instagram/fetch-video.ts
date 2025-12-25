import type { NextApiRequest, NextApiResponse } from "next";

interface InstagramVideoData {
  url: string;
  thumbnail: string;
  title: string;
  description: string;
  username: string;
  videoUrl: string;
  transcript?: string;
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
    console.error("❌ RAPID_API_KEY is not configured");
    return res.status(500).json({ 
      error: "RapidAPI key not configured. Please add RAPID_API_KEY to your environment variables." 
    });
  }

  try {
    // Extract Instagram media ID from various URL formats
    let mediaId = "";
    
    // Try different URL patterns
    const patterns = [
      /instagram\.com\/p\/([^/?]+)/, // Standard post URL
      /instagram\.com\/reel\/([^/?]+)/, // Reel URL
      /instagram\.com\/tv\/([^/?]+)/, // IGTV URL
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        const shortcode = match[1];
        // Convert shortcode to media ID using RapidAPI
        console.log("📝 Instagram shortcode found:", shortcode);
        
        // First, get the media ID from shortcode using the API
        const shortcodeResponse = await fetch(
          `https://instagram-api-fast-reliable-data-scraper.p.rapidapi.com/media_info_by_shortcode?shortcode=${shortcode}`,
          {
            method: "GET",
            headers: {
              "x-rapidapi-key": rapidApiKey,
              "x-rapidapi-host": "instagram-api-fast-reliable-data-scraper.p.rapidapi.com",
            },
          }
        );

        if (shortcodeResponse.ok) {
          const shortcodeData = await shortcodeResponse.json();
          if (shortcodeData?.data?.id) {
            mediaId = shortcodeData.data.id;
            console.log("✅ Media ID extracted:", mediaId);
          }
        }
        break;
      }
    }

    if (!mediaId) {
      throw new Error("Invalid Instagram URL format. Please provide a valid Instagram post, reel, or IGTV URL.");
    }

    console.log("📞 Calling Instagram API for media ID:", mediaId);

    // Fetch media details using the media ID
    const response = await fetch(
      `https://instagram-api-fast-reliable-data-scraper.p.rapidapi.com/media?id=${mediaId}`,
      {
        method: "GET",
        headers: {
          "x-rapidapi-key": rapidApiKey,
          "x-rapidapi-host": "instagram-api-fast-reliable-data-scraper.p.rapidapi.com",
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("❌ Instagram API error:", response.status, errorData);
      
      if (response.status === 403 || response.status === 401) {
        throw new Error(
          "Instagram API authentication failed. Please verify your RapidAPI subscription includes 'Instagram API - Fast & Reliable Data Scraper' at https://rapidapi.com/hub"
        );
      }
      
      throw new Error(`Instagram API error: ${response.status}`);
    }

    const data = await response.json();
    console.log("📦 Instagram API response received");

    if (!data || !data.data) {
      throw new Error("Invalid response from Instagram API");
    }

    const media = data.data;
    
    // Check if this is actually a video
    const isVideo = media.media_type === 2 || media.product_type === "clips" || media.video_url;
    
    if (!isVideo) {
      throw new Error("This Instagram post does not contain a video. It may be a photo post.");
    }

    // Extract video URL
    let videoUrl = "";
    if (media.video_url) {
      videoUrl = media.video_url;
    } else if (media.video_versions && media.video_versions.length > 0) {
      // Get the highest quality version
      videoUrl = media.video_versions[0].url;
    }

    if (!videoUrl) {
      throw new Error("No video found in this Instagram post.");
    }

    // Extract transcript from caption
    const caption = media.caption?.text || "";
    const transcript = caption;

    // Get thumbnail
    const thumbnail = media.image_versions2?.candidates?.[0]?.url || 
                     media.thumbnail_url || 
                     "";

    // Get user info
    const username = media.user?.username || "Unknown";
    const title = caption.substring(0, 100) || "Instagram Video";

    console.log("✅ Instagram video extracted successfully");
    console.log("  - Video URL:", videoUrl ? "✅ Found" : "❌ Missing");
    console.log("  - Thumbnail:", thumbnail ? "✅ Found" : "❌ Missing");
    console.log("  - Caption:", caption ? `✅ Found (${caption.length} chars)` : "❌ None");
    console.log("  - Username:", username);

    const result: InstagramVideoData = {
      url,
      thumbnail,
      title,
      description: caption,
      username,
      videoUrl,
      transcript: transcript || undefined,
    };

    return res.status(200).json(result);
  } catch (error) {
    console.error("❌ Instagram fetch error:", error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : "Failed to fetch Instagram video" 
    });
  }
}