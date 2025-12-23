import type { NextApiRequest, NextApiResponse } from "next";

interface TikTokVideoData {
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
    return res.status(500).json({ 
      error: "RapidAPI key not configured. Please add RAPID_API_KEY to your environment variables." 
    });
  }

  try {
    // Use RapidAPI TikTok Downloader
    const response = await fetch(
      `https://tiktok-downloader-download-tiktok-videos-without-watermark.p.rapidapi.com/vid/index?url=${encodeURIComponent(url)}`,
      {
        method: "GET",
        headers: {
          "X-RapidAPI-Key": rapidApiKey,
          "X-RapidAPI-Host": "tiktok-downloader-download-tiktok-videos-without-watermark.p.rapidapi.com",
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`TikTok API error: ${response.status} - ${JSON.stringify(errorData)}`);
    }

    const data = await response.json();

    if (!data || !data.video || !data.video[0]) {
      throw new Error("Invalid response from TikTok API");
    }

    const videoData = data.video[0];
    
    const result: TikTokVideoData = {
      url,
      thumbnail: data.cover || videoData.cover || "",
      title: data.title || "TikTok Video",
      description: data.description || data.title || "",
      username: data.author?.unique_id || data.author?.nickname || "Unknown",
      videoUrl: videoData, // The video URL is in the first array element
      transcript: data.description || data.title || "", // Use description as transcript
    };

    return res.status(200).json(result);
  } catch (error) {
    console.error("TikTok fetch error:", error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : "Failed to fetch TikTok video" 
    });
  }
}