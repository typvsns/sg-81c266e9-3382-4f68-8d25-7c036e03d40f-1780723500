import type { NextApiRequest, NextApiResponse } from "next";

interface InstagramVideoData {
  url: string;
  thumbnail: string;
  title: string;
  description: string;
  username: string;
  videoUrl: string;
  transcript?: string;
}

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
      error: "RapidAPI key not configured. Please add RAPID_API_KEY to your environment variables." 
    });
  }

  try {
    const postIdMatch = url.match(/\/p\/([^/?]+)/);
    if (!postIdMatch) {
      throw new Error("Invalid Instagram URL format");
    }

    console.log("📞 Calling Instagram API for URL:", url);

    const response = await fetch(
      `https://instagram-scraper-api2.p.rapidapi.com/v1/post_info?code_or_id_or_url=${encodeURIComponent(url)}`,
      {
        method: "GET",
        headers: {
          "X-RapidAPI-Key": rapidApiKey,
          "X-RapidAPI-Host": "instagram-scraper-api2.p.rapidapi.com",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Instagram API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data || !data.data) {
      throw new Error("Invalid response from Instagram API");
    }

    const post = data.data;
    
    // Check if we got video details
    if (!data.items || data.items.length === 0) {
      return res.status(404).json({
        error: "Video not found or account is private",
      });
    }

    let videoUrl = "";
    if (post.video_url) {
      videoUrl = post.video_url;
    } else if (post.items && post.items[0]?.video_versions?.[0]?.url) {
      videoUrl = post.items[0].video_versions[0].url;
    } else if (post.video_versions?.[0]?.url) {
      videoUrl = post.video_versions[0].url;
    }

    if (!videoUrl) {
      throw new Error("No video found in this Instagram post. It may be a photo post.");
    }

    // Extract transcript from caption (Instagram posts often have detailed captions)
    const transcript = post.caption?.text || "";

    console.log("✅ Instagram video extracted successfully");
    console.log("  - Transcript:", transcript ? `✅ Found (${transcript.length} chars)` : "❌ None");

    const result: InstagramVideoData = {
      url,
      thumbnail: post.thumbnail_url || post.display_url || "",
      title: post.caption?.text?.substring(0, 100) || "Instagram Video",
      description: post.caption?.text || "",
      username: post.user?.username || post.owner?.username || "Unknown",
      videoUrl,
      transcript: transcript || undefined, // Include caption as transcript
    };

    return res.status(200).json(result);
  } catch (error) {
    console.error("❌ Instagram fetch error:", error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : "Failed to fetch Instagram video" 
    });
  }
}