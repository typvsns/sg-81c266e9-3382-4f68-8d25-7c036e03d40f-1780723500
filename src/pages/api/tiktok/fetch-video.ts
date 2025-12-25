import type { NextApiRequest, NextApiResponse } from "next";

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
    console.error("❌ RAPID_API_KEY is not configured");
    return res.status(500).json({ 
      error: "TikTok API is not configured. Please add your RapidAPI key to continue." 
    });
  }

  try {
    const encodedUrl = encodeURIComponent(url);
    const apiHost = "tiktok-data-scraper-fast-reliable.p.rapidapi.com";
    const apiUrl = `https://${apiHost}/download/video?url=${encodedUrl}`;

    console.log("📞 Calling TikTok API with URL:", url);

    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "x-rapidapi-host": apiHost,
        "x-rapidapi-key": rapidApiKey,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("❌ TikTok API error:", response.status, errorData);
      
      if (response.status === 403 || errorData.message?.includes("not subscribed")) {
        return res.status(503).json({ 
          error: "TikTok video analysis requires a RapidAPI subscription. Please subscribe to 'TikTok Data Scraper Fast & Reliable' at https://rapidapi.com/",
          code: "SUBSCRIPTION_REQUIRED",
          details: {
            currentApi: "tiktok-data-scraper-fast-reliable.p.rapidapi.com",
            subscriptionUrl: "https://rapidapi.com/hub",
            instructions: "1. Log in to RapidAPI\n2. Subscribe to 'TikTok Data Scraper Fast & Reliable'\n3. Ensure your API key has access to this endpoint"
          }
        });
      }
      
      return res.status(response.status).json({ 
        error: errorData.message || "Failed to fetch TikTok video",
        details: errorData
      });
    }

    const responseData = await response.json();
    
    // 🔍 CRITICAL DEBUG: Log the ENTIRE raw response
    console.log("=" .repeat(80));
    console.log("🔍 RAW TIKTOK API RESPONSE:");
    console.log(JSON.stringify(responseData, null, 2));
    console.log("=" .repeat(80));
    
    console.log("✅ TikTok API response received");

    if (!responseData.status || !responseData.data) {
      console.error("❌ Invalid API response");
      return res.status(500).json({ 
        error: "TikTok API returned an invalid response."
      });
    }

    const video = responseData.data;
    
    // 🔍 CRITICAL DEBUG: Log the video object
    console.log("=" .repeat(80));
    console.log("🔍 VIDEO OBJECT:");
    console.log(JSON.stringify(video, null, 2));
    console.log("=" .repeat(80));
    
    const downloadUrl = video.play || video.wmplay || "";
    
    // TikTok API doesn't provide actual transcripts/captions
    // Return undefined to trigger audio extraction + Whisper transcription
    // (The title/description is NOT a transcript of spoken words)
    
    console.log("📊 TikTok video extracted:");
    console.log("  - Title:", (video.title || "").substring(0, 100));
    console.log("  - Download URL:", downloadUrl ? "✅ Found" : "❌ Missing");
    console.log("  - Duration field exists:", "duration" in video);
    console.log("  - Duration value:", video.duration);
    console.log("  - Duration type:", typeof video.duration);
    console.log("  - Transcript: ❌ Not available from API (will use audio extraction)");

    if (!downloadUrl) {
      console.error("❌ No download URL found");
      return res.status(500).json({ 
        error: "Could not extract video download URL from TikTok."
      });
    }

    return res.status(200).json({
      title: video.title || "TikTok Video",
      description: video.title || "",
      thumbnail: video.cover || "",
      duration: typeof video.duration === "number" && video.duration > 0 ? video.duration : 60,
      author: "TikTok User",
      videoUrl: downloadUrl,
      username: "TikTok User",
      transcript: undefined, // Force fallback to audio extraction
    });

  } catch (error) {
    console.error("❌ TikTok fetch error:", error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : "Failed to fetch TikTok video" 
    });
  }
}