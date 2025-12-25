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
    console.log("📝 Attempting to fetch YouTube captions via Transcript API...");
    
    // Use YouTube's internal timedtext API to fetch captions
    // This is more reliable than HTML scraping
    const languages = ['en', 'en-US', 'en-GB']; // Try English variants first
    
    for (const lang of languages) {
      try {
        const captionUrl = `https://www.youtube.com/api/timedtext?lang=${lang}&v=${videoId}`;
        console.log(`🌐 Trying language: ${lang}`);
        
        const response = await fetch(captionUrl);
        
        if (response.ok) {
          const xmlText = await response.text();
          
          // Check if we got valid XML content (not an error page)
          if (xmlText && xmlText.includes('<transcript>')) {
            console.log(`✅ Found captions in language: ${lang}`);
            
            // Parse XML and extract text content
            const textMatches = xmlText.matchAll(/<text[^>]*>([^<]+)<\/text>/g);
            const transcript = Array.from(textMatches)
              .map(match => {
                // Decode HTML entities
                let text = match[1];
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
            
            if (transcript && transcript.length > 100) {
              console.log(`✅ Transcript extracted successfully: ${transcript.length} characters`);
              return transcript;
            }
          }
        }
      } catch (langError) {
        console.log(`⚠️ Failed for language ${lang}, trying next...`);
        continue;
      }
    }
    
    // If English didn't work, try to get available caption tracks
    console.log("🔍 Checking for any available caption languages...");
    try {
      const videoPageUrl = `https://www.youtube.com/watch?v=${videoId}`;
      const pageResponse = await fetch(videoPageUrl);
      const html = await pageResponse.text();
      
      // Extract available caption track languages
      const captionTracksMatch = html.match(/"captionTracks":\[(.*?)\]/);
      
      if (captionTracksMatch) {
        const captionTracks = captionTracksMatch[1];
        const langCodeMatch = captionTracks.match(/"languageCode":"([^"]+)"/);
        
        if (langCodeMatch) {
          const availableLang = langCodeMatch[1];
          console.log(`🌍 Found available language: ${availableLang}`);
          
          const captionUrl = `https://www.youtube.com/api/timedtext?lang=${availableLang}&v=${videoId}`;
          const response = await fetch(captionUrl);
          
          if (response.ok) {
            const xmlText = await response.text();
            
            if (xmlText && xmlText.includes('<transcript>')) {
              const textMatches = xmlText.matchAll(/<text[^>]*>([^<]+)<\/text>/g);
              const transcript = Array.from(textMatches)
                .map(match => {
                  let text = match[1];
                  text = text.replace(/&amp;#39;/g, "'");
                  text = text.replace(/&amp;quot;/g, '"');
                  text = text.replace(/&amp;/g, '&');
                  text = text.replace(/&#39;/g, "'");
                  text = text.replace(/&quot;/g, '"');
                  return text;
                })
                .join(' ')
                .trim();
              
              if (transcript && transcript.length > 100) {
                console.log(`✅ Transcript extracted in ${availableLang}: ${transcript.length} characters`);
                return transcript;
              }
            }
          }
        }
      }
    } catch (fallbackError) {
      console.log("⚠️ Fallback caption detection also failed");
    }
    
    console.log("❌ No captions/transcript available for this video");
    console.log("ℹ️  This video may not have captions enabled or they're auto-generated and disabled");
    return null;
  } catch (error) {
    console.error("❌ Failed to fetch YouTube transcript:", error);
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