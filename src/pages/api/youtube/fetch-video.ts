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

/**
 * Fetch YouTube subtitles using RapidAPI YouTube Scraper 2023
 * This API has separate endpoints for video details and transcripts
 */
async function fetchYouTubeTranscriptViaRapidAPI(videoId: string): Promise<{ transcript: string | null; error: string | null }> {
  console.log("📝 Attempting to fetch YouTube subtitles via RapidAPI YouTube Scraper 2023...");
  console.log("🎬 Video ID:", videoId);

  const rapidApiKey = process.env.RAPID_API_KEY;
  if (!rapidApiKey) {
    const errorMsg = "❌ RAPID_API_KEY not configured in environment variables";
    console.error(errorMsg);
    return { transcript: null, error: errorMsg };
  }

  console.log("✅ RAPID_API_KEY found, length:", rapidApiKey.length);

  try {
    // Use the video_transcript endpoint with correct format (same as video_details)
    const transcriptUrl = "https://youtube-scraper-2023.p.rapidapi.com/video_transcript";
    
    console.log("📡 Fetching transcript from RapidAPI:", transcriptUrl);
    console.log("📦 Request body (form data):", { videoId });

    const response = await fetch(transcriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "x-rapidapi-host": "youtube-scraper-2023.p.rapidapi.com",
        "x-rapidapi-key": rapidApiKey,
      },
      body: new URLSearchParams({ videoId }),
    });

    console.log("📊 RapidAPI transcript response status:", response.status);
    console.log("📊 RapidAPI transcript response headers:", JSON.stringify(Object.fromEntries(response.headers.entries())));

    if (!response.ok) {
      const errorText = await response.text();
      const errorMsg = `❌ RapidAPI transcript request failed: ${response.status} ${response.statusText} - ${errorText}`;
      console.error(errorMsg);
      return { transcript: null, error: errorMsg };
    }

    const responseText = await response.text();
    console.log("📄 Raw RapidAPI response (first 500 chars):", responseText.substring(0, 500));

    let data;
    try {
      data = JSON.parse(responseText);
    } catch (parseError) {
      const errorMsg = `❌ Failed to parse RapidAPI response as JSON: ${parseError instanceof Error ? parseError.message : String(parseError)}`;
      console.error(errorMsg);
      console.error("📄 Full response text:", responseText);
      return { transcript: null, error: errorMsg };
    }

    console.log("✅ RapidAPI transcript response parsed successfully");
    console.log("📄 Response data type:", typeof data);
    console.log("📄 Response is array?", Array.isArray(data));
    if (typeof data === "object" && data !== null) {
      console.log("📄 Response data keys:", Object.keys(data));
      console.log("📄 Full response data structure:", JSON.stringify(data, null, 2).substring(0, 1000));
    }

    // The API returns transcript segments - we need to combine them
    if (data && Array.isArray(data)) {
      // If data is an array of transcript segments
      console.log("📄 Processing array response, length:", data.length);
      if (data.length > 0) {
        console.log("📄 First segment structure:", JSON.stringify(data[0], null, 2));
      }
      
      const fullTranscript = data
        .map((segment: any) => segment.text || segment.snippet?.text || "")
        .filter(Boolean)
        .join(" ");
      
      if (fullTranscript) {
        console.log("✅ Successfully extracted transcript from RapidAPI (array format)");
        console.log("📝 Transcript length:", fullTranscript.length, "characters");
        console.log("📝 Transcript preview:", fullTranscript.substring(0, 200));
        return { transcript: fullTranscript, error: null };
      }
    } else if (data && typeof data === "object") {
      // Try different possible response structures
      console.log("📄 Processing object response");
      console.log("📄 Checking fields: transcript, text, subtitles, result, data, content");
      
      const transcript = 
        data.transcript || 
        data.text || 
        data.subtitles ||
        data.content ||
        (data.result && typeof data.result === "string" ? data.result : null) ||
        (Array.isArray(data.result) ? data.result.map((s: any) => s.text || "").join(" ") : null) ||
        (Array.isArray(data.data) ? data.data.map((s: any) => s.text || "").join(" ") : null);

      if (transcript) {
        console.log("✅ Successfully extracted transcript from RapidAPI (object format)");
        console.log("📝 Transcript length:", transcript.length, "characters");
        console.log("📝 Transcript preview:", transcript.substring(0, 200));
        return { transcript, error: null };
      }
    }

    const errorMsg = "⚠️ No transcript found in RapidAPI response - response structure: " + JSON.stringify(data, null, 2).substring(0, 500);
    console.warn(errorMsg);
    return { transcript: null, error: errorMsg };

  } catch (error) {
    const errorMsg = `❌ Exception in fetchYouTubeTranscriptViaRapidAPI: ${error instanceof Error ? error.message : String(error)}`;
    console.error(errorMsg);
    if (error instanceof Error && error.stack) {
      console.error("Stack trace:", error.stack);
    }
    return { transcript: null, error: errorMsg };
  }
}

/**
 * Fetch YouTube video details using RapidAPI YouTube Scraper 2023
 */
async function fetchYouTubeDetailsViaRapidAPI(videoId: string): Promise<any> {
  console.log("📝 Attempting to fetch YouTube video details via RapidAPI...");
  console.log("🎬 Video ID:", videoId);

  const rapidApiKey = process.env.RAPID_API_KEY;
  if (!rapidApiKey) {
    console.error("❌ RAPID_API_KEY not configured");
    return null;
  }

  try {
    const detailsUrl = "https://youtube-scraper-2023.p.rapidapi.com/video_details";
    
    console.log("📡 Fetching video details from RapidAPI:", detailsUrl);

    const response = await fetch(detailsUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "x-rapidapi-host": "youtube-scraper-2023.p.rapidapi.com",
        "x-rapidapi-key": rapidApiKey,
      },
      body: new URLSearchParams({ videoId }),
    });

    console.log("📊 RapidAPI details response status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ RapidAPI details request failed:", response.status, errorText);
      return null;
    }

    const data = await response.json();
    console.log("✅ RapidAPI video details received");
    console.log("📄 Details data keys:", Object.keys(data));

    return data;

  } catch (error) {
    console.error("❌ Error fetching video details from RapidAPI:", error);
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

    // Try to fetch transcript via RapidAPI (PRIMARY METHOD)
    const { transcript, error: transcriptError } = await fetchYouTubeTranscriptViaRapidAPI(videoId);
    
    // Fetch video details from YouTube Data API (always needed for metadata)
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
    if (transcriptError) {
      details.transcriptDebug = transcriptError;
      console.error("🔍 Transcript fetch failed:", transcriptError);
    }

    if (transcript) {
      console.log("✅ Returning video with transcript (no audio extraction needed)");
    } else {
      console.log("⚠️ No transcript available - will need audio extraction fallback");
      console.log("🔍 Debug info:", transcriptError);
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