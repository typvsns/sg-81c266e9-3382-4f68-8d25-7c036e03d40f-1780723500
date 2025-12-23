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
    console.error("RAPID_API_KEY is not configured");
    return res.status(500).json({ 
      error: "TikTok API is not configured. Please add your RapidAPI key to continue." 
    });
  }

  try {
    // Encode the TikTok URL for the query parameter
    const encodedUrl = encodeURIComponent(url);
    const apiHost = "tiktok-data-scraper-fast-reliable.p.rapidapi.com";
    const apiUrl = `https://${apiHost}/download/video?url=${encodedUrl}`;

    console.log("📞 Calling TikTok API with URL:", url);
    console.log("📍 API Endpoint:", apiUrl);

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
      
      if (response.status === 403 || errorData.message?.includes("not subscribed") || errorData.message?.includes("subscription")) {
        return res.status(503).json({ 
          error: "TikTok video analysis requires a RapidAPI subscription. Please subscribe to the 'TikTok Data Scraper - Fast & Reliable' API on RapidAPI to use this feature.",
          code: "SUBSCRIPTION_REQUIRED"
        });
      }
      
      return res.status(response.status).json({ 
        error: errorData.message || "Failed to fetch TikTok video",
        details: errorData
      });
    }

    const responseData = await response.json();
    console.log("✅ Got response from TikTok API");
    console.log("📦 API Response:", JSON.stringify(responseData, null, 2));

    // Check if the API returned a successful response
    if (!responseData.status || !responseData.data) {
      console.error("❌ API returned unsuccessful response or missing data");
      return res.status(500).json({ 
        error: "TikTok API returned an invalid response. Please try a different video URL.",
        details: responseData
      });
    }

    const video = responseData.data;

    // Extract video information
    const title = video.title || "TikTok Video";
    const description = video.title || "";
    const thumbnail = video.cover || "";
    const downloadUrl = video.play || video.wmplay || "";
    const videoUrl = downloadUrl; // Use the same URL for both fields
    
    console.log("📊 Extracted video data:");
    console.log("  - Title:", title.substring(0, 100));
    console.log("  - Download URL:", downloadUrl ? "✅ Found" : "❌ Missing");
    console.log("  - Thumbnail:", thumbnail ? "✅ Found" : "❌ Missing");

    if (!downloadUrl) {
      console.error("❌ CRITICAL: No download URL found in API response");
      console.error("Available fields:", Object.keys(video));
      return res.status(500).json({ 
        error: "Could not extract video download URL from TikTok API response.",
        availableFields: Object.keys(video)
      });
    }

    return res.status(200).json({
      title,
      description,
      thumbnail,
      duration: 0, // API doesn't provide duration
      author: "TikTok User", // API doesn't provide author info in this response
      downloadUrl,
      videoUrl,
      username: "TikTok User",
    });

  } catch (error) {
    console.error("❌ TikTok fetch error:", error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : "Failed to fetch TikTok video. Please check the URL and try again." 
    });
  }
}