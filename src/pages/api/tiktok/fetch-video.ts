import type { NextApiRequest, NextApiResponse } from "next";

interface TikTokApiResponse {
  success: boolean;
  data?: {
    video?: {
      play?: string;
      download?: string;
      cover?: string;
    };
    music?: {
      play?: string;
      title?: string;
      author?: string;
    };
    author?: {
      nickname?: string;
      unique_id?: string;
    };
    statistics?: {
      play_count?: number;
      like_count?: number;
      comment_count?: number;
      share_count?: number;
    };
    title?: string;
    description?: string;
  };
  message?: string;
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
    return res.status(400).json({ error: "TikTok URL is required" });
  }

  const rapidApiKey = process.env.RAPID_API_KEY;

  if (!rapidApiKey) {
    console.error("❌ RAPID_API_KEY is not configured");
    return res.status(500).json({
      error: "TikTok API is not configured",
      message: "Please add RAPID_API_KEY to your environment variables",
    });
  }

  try {
    console.log("🎵 Fetching TikTok video:", url);

    // Use the new TikTok API23 endpoint
    const apiUrl = `https://tiktok-api23.p.rapidapi.com/api/download/video?url=${encodeURIComponent(url)}`;

    const apiResponse = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "x-rapidapi-host": "tiktok-api23.p.rapidapi.com",
        "x-rapidapi-key": rapidApiKey,
      },
    });

    console.log("📡 TikTok API Response Status:", apiResponse.status);

    const data = await apiResponse.json();
    console.log("📦 TikTok API Full Response:", JSON.stringify(data, null, 2));
    console.log("🔍 Response structure:", Object.keys(data));

    // Check if API returned an error
    if (data.error || !data.play) {
      console.error("❌ TikTok API Error:", data);
      return res.status(400).json({
        error: "Failed to fetch TikTok video",
        details: data,
        message: data.message || data.error || "No video URL found in response"
      });
    }

    // Extract video URL and metadata from the response
    // TikTok API23 returns: { play: "url", play_watermark: "url" }
    const videoUrl = data.play; // Use the no-watermark version
    const videoUrlWithWatermark = data.play_watermark;
    
    console.log("✅ Video URL extracted:", videoUrl?.substring(0, 100) + "...");

    if (!videoUrl) {
      return res.status(500).json({
        error: "No video URL found in API response",
        details: "The API response did not contain a video download link",
        responseStructure: Object.keys(data)
      });
    }

    // Return the video data
    return res.status(200).json({
      success: true,
      videoUrl: videoUrl,
      videoUrlWithWatermark: videoUrlWithWatermark,
      thumbnailUrl: "", // TikTok API23 doesn't provide thumbnail directly
      title: "", // TikTok API23 doesn't provide metadata in this response
      author: "",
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