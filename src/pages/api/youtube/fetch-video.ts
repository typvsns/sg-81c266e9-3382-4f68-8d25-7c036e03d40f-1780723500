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

/**
 * Parse SRT format subtitles to plain text transcript
 * SRT format example:
 * 1
 * 00:00:00,000 --> 00:00:02,000
 * Hello world
 * 
 * 2
 * 00:00:02,000 --> 00:00:05,000
 * This is a subtitle
 */
function parseSRTToText(srtContent: string): string {
  // Remove sequence numbers and timestamps, keep only text
  const lines = srtContent.split('\n');
  const textLines: string[] = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Skip empty lines, sequence numbers, and timestamp lines
    if (!line || 
        /^\d+$/.test(line) || 
        /\d{2}:\d{2}:\d{2},\d{3} --> \d{2}:\d{2}:\d{2},\d{3}/.test(line)) {
      continue;
    }
    
    textLines.push(line);
  }
  
  return textLines.join(' ').trim();
}

async function fetchYouTubeTranscriptViaRapidAPI(videoId: string): Promise<string | null> {
  try {
    console.log("📝 Attempting to fetch YouTube subtitles via RapidAPI...");
    console.log("🎬 Video ID:", videoId);
    
    const rapidApiKey = process.env.RAPID_API_KEY;
    if (!rapidApiKey) {
      console.log("⚠️ RAPID_API_KEY not configured");
      return null;
    }

    // Use the dedicated subtitles endpoint
    const subtitlesUrl = `https://youtube-media-downloader.p.rapidapi.com/v2/video/subtitles?videoId=${videoId}`;
    
    console.log("📡 Fetching subtitles from RapidAPI:", subtitlesUrl);
    console.log("🔑 Using API Key:", rapidApiKey.substring(0, 10) + "...");
    
    const response = await fetch(subtitlesUrl, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': 'youtube-media-downloader.p.rapidapi.com',
        'x-rapidapi-key': rapidApiKey
      }
    });

    console.log(`📊 RapidAPI Response Status: ${response.status} ${response.statusText}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.log(`❌ RapidAPI subtitles endpoint error (${response.status}):`, errorText.substring(0, 500));
      return null;
    }

    const data = await response.json();
    console.log("✅ RapidAPI subtitles response received");
    console.log("📋 Response structure:", JSON.stringify(data, null, 2).substring(0, 500));
    
    // Check if subtitles are available
    if (!data.subtitles || !Array.isArray(data.subtitles) || data.subtitles.length === 0) {
      console.log("⚠️ No subtitles found in response");
      console.log("📋 Full response:", JSON.stringify(data));
      return null;
    }
    
    console.log(`📋 Found ${data.subtitles.length} subtitle tracks`);
    
    // Prefer English subtitles, fall back to first available
    const englishSub = data.subtitles.find((sub: any) => 
      sub.languageCode === 'en' || 
      sub.languageCode === 'en-US' || 
      sub.languageCode === 'en-GB'
    );
    
    const subtitleTrack = englishSub || data.subtitles[0];
    console.log(`🌍 Using subtitle track: ${subtitleTrack.languageCode || 'unknown'} (${subtitleTrack.label || 'no label'})`);
    
    // Fetch the subtitle content
    if (!subtitleTrack.url) {
      console.log("❌ No URL found for subtitle track");
      console.log("📋 Subtitle track data:", JSON.stringify(subtitleTrack));
      return null;
    }
    
    console.log("📡 Fetching subtitle content from:", subtitleTrack.url);
    const subtitleResponse = await fetch(subtitleTrack.url);
    
    if (!subtitleResponse.ok) {
      console.log(`❌ Failed to fetch subtitle content: ${subtitleResponse.status}`);
      return null;
    }
    
    const subtitleContent = await subtitleResponse.text();
    console.log(`📄 Subtitle content fetched: ${subtitleContent.length} characters`);
    
    // Parse SRT format to plain text
    const transcript = parseSRTToText(subtitleContent);
    
    if (transcript && transcript.length > 100) {
      console.log(`✅✅✅ Transcript extracted successfully: ${transcript.length} characters`);
      console.log(`📝 First 200 chars: "${transcript.substring(0, 200)}..."`);
      console.log(`📝 Last 200 chars: "...${transcript.substring(transcript.length - 200)}"`);
      return transcript;
    } else {
      console.log("⚠️ Transcript too short or empty after parsing");
      console.log("📄 Parsed transcript:", transcript);
      return null;
    }
    
  } catch (error) {
    console.error("❌ RapidAPI transcript fetch error:", error);
    if (error instanceof Error) {
      console.error("❌ Error details:", error.message);
      console.error("❌ Error stack:", error.stack);
    }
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
    let transcript: string | null = null;
    let transcriptDebugInfo: string | null = null;
    
    try {
      transcript = await fetchYouTubeTranscriptViaRapidAPI(videoId);
      if (!transcript) {
        transcriptDebugInfo = "RapidAPI returned null (no subtitles found or API error - check server logs)";
      }
    } catch (error) {
      transcriptDebugInfo = `RapidAPI error: ${error instanceof Error ? error.message : String(error)}`;
      console.error("❌ Exception in fetchYouTubeTranscriptViaRapidAPI:", error);
    }

    // Parse duration from ISO 8601 format to seconds
    const durationSeconds = parseDuration(video.contentDetails.duration);
    console.log(`⏱️ Video duration: ${video.contentDetails.duration} = ${durationSeconds} seconds`);

    // Return video metadata with transcript if available
    const details: YouTubeVideoDetails & { transcriptDebug?: string } = {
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

    // Add debug info if transcript failed
    if (transcriptDebugInfo) {
      details.transcriptDebug = transcriptDebugInfo;
    }

    if (transcript) {
      console.log("✅ Returning video with transcript (no audio extraction needed)");
    } else {
      console.log("⚠️ No transcript available - will need audio extraction fallback");
      console.log("🔍 Debug info:", transcriptDebugInfo);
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