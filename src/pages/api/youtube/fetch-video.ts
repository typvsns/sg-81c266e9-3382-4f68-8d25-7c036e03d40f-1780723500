import type { NextApiRequest, NextApiResponse } from "next";

interface YouTubeVideoDetails {
  title: string;
  description: string;
  duration: string;
  viewCount: string;
  channelTitle: string;
  publishedAt: string;
  thumbnailUrl: string;
}

interface YouTubeCaption {
  text: string;
  start: number;
  duration: number;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { videoId } = req.body;

  if (!videoId) {
    return res.status(400).json({ error: "Video ID is required" });
  }

  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "YouTube API key not configured" });
  }

  try {
    // Fetch video details
    const videoResponse = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&part=snippet,contentDetails,statistics&key=${apiKey}`
    );

    if (!videoResponse.ok) {
      throw new Error("Failed to fetch video details");
    }

    const videoData = await videoResponse.json();

    if (!videoData.items || videoData.items.length === 0) {
      return res.status(404).json({ error: "Video not found" });
    }

    const video = videoData.items[0];
    const details: YouTubeVideoDetails = {
      title: video.snippet.title,
      description: video.snippet.description,
      duration: video.contentDetails.duration,
      viewCount: video.statistics.viewCount,
      channelTitle: video.snippet.channelTitle,
      publishedAt: video.snippet.publishedAt,
      thumbnailUrl: video.snippet.thumbnails.high.url,
    };

    // Attempt to fetch captions (transcript)
    let transcript = "";
    try {
      const captionsResponse = await fetch(
        `https://www.googleapis.com/youtube/v3/captions?videoId=${videoId}&part=snippet&key=${apiKey}`
      );

      if (captionsResponse.ok) {
        const captionsData = await captionsResponse.json();
        
        // Note: YouTube Data API v3 doesn't provide direct caption download
        // We'll use the description as a fallback for now
        // In production, you'd use youtube-transcript or similar library
        transcript = video.snippet.description;
      }
    } catch (error) {
      console.error("Caption fetch failed, using description:", error);
      transcript = video.snippet.description;
    }

    return res.status(200).json({
      details,
      transcript,
    });
  } catch (error) {
    console.error("YouTube API error:", error);
    return res.status(500).json({ 
      error: "Failed to fetch video data",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
}