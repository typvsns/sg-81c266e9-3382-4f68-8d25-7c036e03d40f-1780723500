import type { NextApiRequest, NextApiResponse } from "next";

interface YouTubeVideoDetails {
  id: string;
  title: string;
  description: string;
  channelTitle: string;
  duration: string;
  viewCount: string;
  thumbnail: string;
  videoUrl: string;
  transcript?: string; // Add transcript field
  durationSeconds?: number; // Add duration in seconds
}

/**
 * Parse ISO 8601 duration format (PT15M33S) to seconds
 * Examples: PT15M33S = 933s, PT1H2M10S = 3730s, PT45S = 45s
 */
function parseDuration(duration: string): number {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  
  const hours = parseInt(match[1] || "0", 10);
  const minutes = parseInt(match[2] || "0", 10);
  const seconds = parseInt(match[3] || "0", 10);
  
  return hours * 3600 + minutes * 60 + seconds;
}

function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\?\/]+)/,
    /^([a-zA-Z0-9_-]{11})$/
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  return null;
}

async function fetchYouTubeTranscript(videoId: string): Promise<string | null> {
  try {
    console.log("📝 Attempting to fetch YouTube captions...");
    
    // Try to get captions using youtube-transcript library via external API
    // Note: This requires the youtube-transcript npm package or a similar service
    const response = await fetch(`https://www.youtube.com/watch?v=${videoId}`);
    const html = await response.text();
    
    // Check if captions are available by looking for caption tracks in the page
    const captionMatch = html.match(/"captionTracks":\[([^\]]+)\]/);
    
    if (captionMatch) {
      console.log("✅ YouTube captions found");
      // Extract caption URL
      const captionData = captionMatch[0];
      const urlMatch = captionData.match(/"baseUrl":"([^"]+)"/);
      
      if (urlMatch) {
        const captionUrl = urlMatch[1].replace(/\\u0026/g, '&');
        console.log("📥 Downloading caption file...");
        
        const captionResponse = await fetch(captionUrl);
        const captionXml = await captionResponse.text();
        
        // Parse XML captions and extract text
        const textMatches = captionXml.matchAll(/<text[^>]*>([^<]+)<\/text>/g);
        const transcript = Array.from(textMatches)
          .map(match => match[1])
          .map(text => text.replace(/&amp;#39;/g, "'").replace(/&amp;quot;/g, '"').replace(/&amp;/g, '&'))
          .join(' ');
        
        if (transcript && transcript.length > 0) {
          console.log("✅ Transcript extracted successfully:", transcript.length, "characters");
          return transcript;
        }
      }
    }
    
    console.log("⚠️ No captions available for this video");
    return null;
  } catch (error) {
    console.warn("⚠️ Failed to fetch YouTube transcript:", error);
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

  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    const videoId = extractVideoId(url);
    if (!videoId) {
      return res.status(400).json({ error: "Invalid YouTube URL" });
    }

    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "YouTube API key not configured" });
    }

    console.log("📺 Fetching YouTube video details for ID:", videoId);

    // Fetch video details from YouTube Data API
    const videoResponse = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&part=snippet,contentDetails,statistics&key=${apiKey}`
    );

    if (!videoResponse.ok) {
      throw new Error("Failed to fetch video details from YouTube");
    }

    const videoData = await videoResponse.json();
    
    if (!videoData.items || videoData.items.length === 0) {
      return res.status(404).json({ error: "Video not found" });
    }

    const video = videoData.items[0];
    
    console.log("✅ YouTube video details fetched:", video.snippet.title);

    // Try to fetch transcript/captions first (PRIMARY METHOD)
    const transcript = await fetchYouTubeTranscript(videoId);

    // Parse duration from ISO 8601 format to seconds
    const durationSeconds = parseDuration(video.contentDetails.duration);
    console.log(`⏱️ Video duration: ${video.contentDetails.duration} = ${durationSeconds} seconds`);

    // Return video metadata with transcript if available
    const details: YouTubeVideoDetails = {
      id: videoId,
      title: video.snippet.title,
      description: video.snippet.description,
      channelTitle: video.snippet.channelTitle,
      duration: video.contentDetails.duration,
      durationSeconds, // Add parsed duration in seconds
      viewCount: video.statistics.viewCount,
      thumbnail: video.snippet.thumbnails.high.url,
      videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
      transcript: transcript || undefined, // Include transcript if found
    };

    if (transcript) {
      console.log("✅ Returning video with transcript (no audio extraction needed)");
    } else {
      console.log("⚠️ No transcript available - will need audio extraction fallback");
    }

    return res.status(200).json(details);
  } catch (error) {
    console.error("❌ YouTube fetch error:", error);
    return res.status(500).json({ 
      error: "Failed to fetch YouTube video",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
}