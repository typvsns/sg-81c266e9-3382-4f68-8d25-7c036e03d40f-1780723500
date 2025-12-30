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
  console.log("🔧 TikTok API Handler Called");
  console.log("🔑 API Key present:", !!process.env.RAPIDAPI_KEY);
  console.log("🔑 API Key first 10 chars:", process.env.RAPIDAPI_KEY?.substring(0, 10));
  
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.RAPIDAPI_KEY;

  if (!apiKey) {
    console.error("❌ RAPIDAPI_KEY not found in environment");
    return res.status(500).json({
      error: "RapidAPI key not configured",
      message: "Please add RAPIDAPI_KEY to your .env.local file",
    });
  }

  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "Video URL is required" });
    }

    console.log("📹 Fetching TikTok video:", url);

    // TikTok API endpoint
    const apiUrl = `https://tiktok-api23.p.rapidapi.com/api/download/video?url=${encodeURIComponent(url)}`;
    
    console.log("🌐 Making request to:", apiUrl);

    const apiResponse = await fetch(
      `https://tiktok-video-no-watermark2.p.rapidapi.com/?url=${encodeURIComponent(url)}&hd=1`,
      {
        method: "GET",
        headers: {
          "x-rapidapi-key": apiKey,
          "x-rapidapi-host": "tiktok-video-no-watermark2.p.rapidapi.com",
        },
      }
    );

    console.log("📡 API Response Status:", apiResponse.status);
    console.log("📡 API Response OK:", apiResponse.ok);

    const contentType = apiResponse.headers.get("content-type");
    console.log("📦 Content-Type:", contentType);

    // Check if the response is JSON
    if (!contentType || !contentType.includes("application/json")) {
      const textResponse = await apiResponse.text();
      console.error("❌ API returned non-JSON response:", textResponse.substring(0, 500));
      return res.status(500).json({
        error: "TikTok API returned invalid response",
        message: "The API did not return JSON data. This usually means the API key is invalid, the service is down, or rate limits were exceeded.",
        responsePreview: textResponse.substring(0, 200)
      });
    }

    const data = await apiResponse.json();
    console.log("📦 API Response Data:", JSON.stringify(data, null, 2));
    console.log("📦 Available keys in response:", Object.keys(data));
    console.log("📦 data.play value:", data.play);
    console.log("📦 data.play type:", typeof data.play);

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