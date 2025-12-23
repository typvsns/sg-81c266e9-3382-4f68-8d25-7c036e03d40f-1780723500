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
    // Use query parameter approach for the TikTok Scraper API
    const apiUrl = new URL("https://tiktok-scraper7.p.rapidapi.com/");
    apiUrl.searchParams.append("url", url);
    apiUrl.searchParams.append("hd", "1");

    const response = await fetch(apiUrl.toString(), {
      method: "GET",
      headers: {
        "X-RapidAPI-Key": rapidApiKey,
        "X-RapidAPI-Host": "tiktok-scraper7.p.rapidapi.com",
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      // Check for subscription error
      if (response.status === 403 || errorData.message?.includes("not subscribed")) {
        console.error("TikTok API subscription error:", errorData);
        return res.status(503).json({ 
          error: "TikTok video analysis requires a RapidAPI subscription. Please subscribe to the TikTok Scraper API on RapidAPI to use this feature.",
          code: "SUBSCRIPTION_REQUIRED"
        });
      }
      
      throw new Error(`TikTok API error: ${response.status} - ${JSON.stringify(errorData)}`);
    }

    const data = await response.json();

    if (!data.data) {
      throw new Error("Invalid response from TikTok API");
    }

    return res.status(200).json({
      title: data.data.title || "TikTok Video",
      description: data.data.desc || "",
      thumbnail: data.data.cover || data.data.origin_cover || "",
      duration: data.data.duration || 0,
      author: data.data.author?.nickname || "Unknown",
      downloadUrl: data.data.play || data.data.hdplay || "",
    });
  } catch (error) {
    console.error("TikTok fetch error:", error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : "Failed to fetch TikTok video" 
    });
  }
}