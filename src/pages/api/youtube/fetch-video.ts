import type { NextApiRequest, NextApiResponse } from "next";

interface YouTubeVideoDetails {
  title: string;
  description: string;
  channelTitle: string;
  publishedAt: string;
  duration: string;
  viewCount: string;
  likeCount: string;
  commentCount: string;
  tags: string[];
  categoryId: string;
}

interface YouTubeApiResponse {
  transcript: string;
  details: YouTubeVideoDetails;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<YouTubeApiResponse | { error: string }>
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
    // Fetch video details from YouTube Data API
    const videoResponse = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${videoId}&key=${apiKey}`
    );

    if (!videoResponse.ok) {
      throw new Error("Failed to fetch video details");
    }

    const videoData = await videoResponse.json();

    if (!videoData.items || videoData.items.length === 0) {
      return res.status(404).json({ error: "Video not found" });
    }

    const video = videoData.items[0];
    const snippet = video.snippet;
    const statistics = video.statistics;
    const contentDetails = video.contentDetails;

    const details: YouTubeVideoDetails = {
      title: snippet.title,
      description: snippet.description,
      channelTitle: snippet.channelTitle,
      publishedAt: snippet.publishedAt,
      duration: contentDetails.duration,
      viewCount: statistics.viewCount || "0",
      likeCount: statistics.likeCount || "0",
      commentCount: statistics.commentCount || "0",
      tags: snippet.tags || [],
      categoryId: snippet.categoryId,
    };

    // Fetch captions/transcript
    // Note: YouTube API v3 doesn't provide direct transcript access
    // You would need to use youtube-transcript npm package or similar
    // For now, we'll use the description as a fallback
    let transcript = snippet.description;

    // If description is too short, use title + description
    if (transcript.length < 100) {
      transcript = `${snippet.title}\n\n${snippet.description}`;
    }

    // TODO: Integrate youtube-transcript package for actual transcript
    // const { YoutubeTranscript } = require('youtube-transcript');
    // const transcriptData = await YoutubeTranscript.fetchTranscript(videoId);
    // transcript = transcriptData.map(item => item.text).join(' ');

    return res.status(200).json({
      transcript,
      details,
    });
  } catch (error) {
    console.error("YouTube API error:", error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : "Failed to fetch video data" 
    });
  }
}