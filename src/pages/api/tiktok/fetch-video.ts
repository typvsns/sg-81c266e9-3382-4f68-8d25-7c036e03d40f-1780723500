import type { NextApiRequest, NextApiResponse } from "next";

/**
 * Extract username and video ID from TikTok URL
 * Supports format: https://www.tiktok.com/@username/video/1234567890123456789
 */
function extractTikTokInfo(url: string): { username: string; videoId: string } | null {
  try {
    // Standard TikTok video URL pattern: @username/video/videoId
    const match = url.match(/@([^/]+)\/video\/(\d+)/);
    if (match) {
      return {
        username: match[1],
        videoId: match[2]
      };
    }
    return null;
  } catch (error) {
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
    // Extract username and video ID from URL
    const tikTokInfo = extractTikTokInfo(url);
    
    if (!tikTokInfo) {
      return res.status(400).json({ 
        error: "Invalid TikTok URL format. Please provide a URL like: https://www.tiktok.com/@username/video/1234567890123456789" 
      });
    }

    const { username, videoId } = tikTokInfo;
    console.log(`Extracted TikTok info - Username: ${username}, Video ID: ${videoId}`);

    // Step 1: Get user ID from username
    const userInfoEndpoint = `https://tiktok-scraper7.p.rapidapi.com/user/info?username=${username}`;
    console.log(`Fetching user info: ${userInfoEndpoint}`);
    
    const userInfoResponse = await fetch(userInfoEndpoint, {
      method: "GET",
      headers: {
        "x-rapidapi-host": "tiktok-scraper7.p.rapidapi.com",
        "x-rapidapi-key": rapidApiKey,
      },
    });

    if (!userInfoResponse.ok) {
      const errorData = await userInfoResponse.json().catch(() => ({}));
      console.error("User info fetch failed:", userInfoResponse.status, errorData);
      
      if (userInfoResponse.status === 403 || errorData.message?.includes("not subscribed") || errorData.message?.includes("subscription")) {
        return res.status(503).json({ 
          error: "TikTok video analysis requires a RapidAPI subscription. Please subscribe to the TikTok Scraper API on RapidAPI to use this feature.",
          code: "SUBSCRIPTION_REQUIRED"
        });
      }
      
      throw new Error(`Failed to fetch user info: ${JSON.stringify(errorData)}`);
    }

    const userInfoData = await userInfoResponse.json();
    const userId = userInfoData.data?.user?.id || userInfoData.data?.id;
    
    if (!userId) {
      console.error("Could not extract user ID from response:", JSON.stringify(userInfoData).substring(0, 200));
      throw new Error("Could not find user ID in API response");
    }

    console.log(`Found user ID: ${userId}`);

    // Step 2: Get user's posts to find the specific video
    const userPostsEndpoint = `https://tiktok-scraper7.p.rapidapi.com/user/posts?user_id=${userId}&count=30&cursor=0`;
    console.log(`Fetching user posts: ${userPostsEndpoint}`);
    
    const userPostsResponse = await fetch(userPostsEndpoint, {
      method: "GET",
      headers: {
        "x-rapidapi-host": "tiktok-scraper7.p.rapidapi.com",
        "x-rapidapi-key": rapidApiKey,
      },
    });

    if (!userPostsResponse.ok) {
      const errorData = await userPostsResponse.json().catch(() => ({}));
      console.error("User posts fetch failed:", userPostsResponse.status, errorData);
      throw new Error(`Failed to fetch user posts: ${JSON.stringify(errorData)}`);
    }

    const userPostsData = await userPostsResponse.json();
    const posts = userPostsData.data?.videos || userPostsData.data?.aweme_list || [];
    
    if (!Array.isArray(posts) || posts.length === 0) {
      console.error("No posts found in response:", JSON.stringify(userPostsData).substring(0, 200));
      throw new Error("Could not find any videos for this user");
    }

    console.log(`Found ${posts.length} posts, searching for video ID: ${videoId}`);

    // Step 3: Find the matching video by ID
    const matchingVideo = posts.find((post: any) => {
      const postId = post.aweme_id || post.id || post.video_id;
      return postId === videoId || String(postId) === videoId;
    });

    if (!matchingVideo) {
      console.error("Video not found in user's recent posts");
      return res.status(404).json({ 
        error: "Video not found in user's recent 30 posts. The video might be older or from a different account." 
      });
    }

    console.log("Found matching video!");

    // Step 4: Extract video data
    const videoData = matchingVideo;
    
    return res.status(200).json({
      title: videoData.desc || videoData.title || videoData.description || "TikTok Video",
      description: videoData.desc || videoData.description || "",
      thumbnail: videoData.video?.cover || videoData.video?.origin_cover || videoData.video?.dynamic_cover || videoData.cover || "",
      duration: videoData.video?.duration || videoData.duration || 0,
      author: videoData.author?.nickname || videoData.author?.unique_id || username,
      downloadUrl: videoData.video?.play_addr?.url_list?.[0] || videoData.video?.download_addr?.url_list?.[0] || "",
    });

  } catch (error) {
    console.error("TikTok fetch error:", error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : "Failed to fetch TikTok video. Please check your RapidAPI subscription and ensure you're using a valid TikTok video URL." 
    });
  }
}