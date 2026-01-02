import type { NextApiRequest, NextApiResponse } from "next";

/* eslint-disable @typescript-eslint/no-require-imports */
// @ts-expect-error - instagram-url-direct lacks proper typescript definitions
const instagramGetUrl = require("instagram-url-direct");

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

  try {
    console.log("📥 Fetching Instagram video:", url);
    
    // Use instagram-url-direct package
    const data = await instagramGetUrl(url);
    
    if (!data || !data.url_list || data.url_list.length === 0) {
      throw new Error("No video found in this Instagram post");
    }

    console.log("✅ Instagram data received");

    // Get the highest quality video
    const videoUrl = data.url_list[0];
    
    // Get metadata if available, otherwise set defaults
    const thumbnail = "https://placehold.co/1080x1920/png?text=Instagram+Video";
    const description = "Instagram Video"; 
    const title = "Instagram Video";
    const username = "Instagram User";

    const result: InstagramVideoData = {
      url,
      thumbnail,
      title,
      description,
      username,
      videoUrl,
      transcript: "",
    };

    return res.status(200).json(result);
  } catch (error) {
    console.error("❌ Instagram fetch error:", error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : "Failed to fetch Instagram video" 
    });
  }
}