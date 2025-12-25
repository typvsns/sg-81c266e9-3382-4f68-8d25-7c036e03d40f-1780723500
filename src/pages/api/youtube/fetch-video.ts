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
  transcript?: string;
  durationSeconds?: number;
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

async function fetchYouTubeTranscriptViaRapidAPI(videoId: string): Promise<string | null> {
  try {
    console.log("📝 Attempting to fetch YouTube transcript via RapidAPI...");
    console.log("🎬 Video ID:", videoId);
    
    const rapidApiKey = process.env.RAPID_API_KEY;
    if (!rapidApiKey) {
      console.log("⚠️ RAPID_API_KEY not configured");
      return null;
    }

    // First, get video details including available captions
    const detailsUrl = `https://youtube-media-downloader.p.rapidapi.com/v2/video/details?videoId=${videoId}&urlAccess=normal&videos=auto&audios=auto`;
    
    console.log("📡 Fetching video details from RapidAPI:", detailsUrl);
    
    const response = await fetch(detailsUrl, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': 'youtube-media-downloader.p.rapidapi.com',
        'x-rapidapi-key': rapidApiKey
      }
    });

    if (!response.ok) {
      console.log(`⚠️ RapidAPI responded with status: ${response.status}`);
      return null;
    }

    const data = await response.json();
    console.log("✅ RapidAPI video details fetched successfully");
    
    // Check if subtitles/captions are available in the response
    if (data.subtitles && Array.isArray(data.subtitles) && data.subtitles.length > 0) {
      console.log(`📋 Found ${data.subtitles.length} subtitle tracks`);
      
      // Prefer English subtitles
      const englishSub = data.subtitles.find((sub: any) => 
        sub.languageCode === 'en' || 
        sub.languageCode === 'en-US' || 
        sub.languageCode === 'en-GB'
      );
      
      const subtitleTrack = englishSub || data.subtitles[0];
      console.log(`🌍 Using subtitle track: ${subtitleTrack.languageCode || 'unknown'}`);
      
      // Fetch the subtitle content
      if (subtitleTrack.url) {
        console.log("📡 Fetching subtitle content from:", subtitleTrack.url);
        const subtitleResponse = await fetch(subtitleTrack.url);
        
        if (subtitleResponse.ok) {
          const subtitleText = await subtitleResponse.text();
          console.log(`📄 Subtitle content length: ${subtitleText.length} characters`);
          
          // Parse XML subtitles (YouTube uses TTML/SRT format)
          let transcript = "";
          
          if (subtitleText.includes('<transcript>') || subtitleText.includes('<text')) {
            // XML format
            const textMatches = subtitleText.matchAll(/<text[^>]*>([^<]+)<\/text>/g);
            transcript = Array.from(textMatches)
              .map(match => {
                let text = match[1];
                // Decode HTML entities
                text = text.replace(/&amp;#39;/g, "'");
                text = text.replace(/&amp;quot;/g, '"');
                text = text.replace(/&amp;/g, '&');
                text = text.replace(/&#39;/g, "'");
                text = text.replace(/&quot;/g, '"');
                text = text.replace(/&lt;/g, '<');
                text = text.replace(/&gt;/g, '>');
                return text;
              })
              .join(' ')
              .trim();
          } else {
            // Plain text or SRT format - just clean it up
            transcript = subtitleText
              .replace(/\d+\n\d{2}:\d{2}:\d{2},\d{3} --> \d{2}:\d{2}:\d{2},\d{3}\n/g, ' ')
              .replace(/\n+/g, ' ')
              .trim();
          }
          
          if (transcript && transcript.length > 100) {
            console.log(`✅✅✅ Transcript extracted successfully: ${transcript.length} characters`);
            console.log(`📝 First 500 chars:`, transcript.substring(0, 500));
            return transcript;
          }
        }
      }
    }
    
    console.log("⚠️ No subtitles found in RapidAPI response");
    return null;
  } catch (error) {
    console.error("❌ RapidAPI transcript fetch error:", error);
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

    // Try to fetch transcript via RapidAPI (PRIMARY METHOD)
    const transcript = await fetchYouTubeTranscriptViaRapidAPI(videoId);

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
      durationSeconds,
      viewCount: video.statistics.viewCount,
      thumbnail: video.snippet.thumbnails.high.url,
      videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
      transcript: transcript || undefined,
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