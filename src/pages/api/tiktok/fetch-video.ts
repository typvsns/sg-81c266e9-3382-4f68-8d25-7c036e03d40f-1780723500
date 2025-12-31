import type { NextApiRequest, NextApiResponse } from "next";
import Tiktok from "@xct007/tiktok-scraper";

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
      return res.status(400).json({ error: "Video URL is required" });
    }

    console.log("🎵 Fetching TikTok video with @xct007/tiktok-scraper:", url);

    // Use the @xct007/tiktok-scraper package
    const data = await Tiktok(url, {
      parse: true,
      keys: ["desc_language"],
    }) as any;

    console.log("✅ TikTok data fetched successfully");
    console.log("📦 Parsed data structure:", typeof data);
    console.log("🔍 Data inspection:");
    console.log("  - typeof data:", typeof data);
    console.log("  - data.video:", data?.video);
    console.log("  - data.video.playAddr:", data?.video?.playAddr);
    console.log("  - data.desc:", data?.desc);
    console.log("  - data.author:", data?.author);
    
    // Log the COMPLETE video object to see all available fields
    if (data?.video) {
      console.log("🎬 COMPLETE VIDEO OBJECT:", JSON.stringify(data.video, null, 2));
    }

    if (!data) {
      return res.status(404).json({
        error: "Video not found",
        message: "The TikTok video could not be found. It may be private or deleted.",
      });
    }

    // Extract video URL - try HD first, then regular play
    let videoUrl: string | undefined;
    
    if (data.video?.hdplay) {
      videoUrl = data.video.hdplay;
      console.log("✅ Using HD video URL");
    } else if (data.video?.play) {
      videoUrl = data.video.play;
      console.log("✅ Using standard video URL");
    }

    if (!videoUrl) {
      console.error("❌ No video URL found in data:", {
        hasVideo: !!data.video,
        hasHdplay: !!data.video?.hdplay,
        hasPlay: !!data.video?.play
      });
      return res.status(500).json({
        error: "Could not extract video URL from TikTok",
        platform: "tiktok",
      });
    }

    console.log("🎬 Video URL extracted (length):", videoUrl.length);
    console.log("🎬 Video URL starts with:", videoUrl.substring(0, 50));
    console.log("🎬 Full video URL:", videoUrl);

    // Transcribe the video audio
    let transcript = data.desc || null;
    let audioDuration = data.video?.duration || null;

    try {
      console.log("🎤 Starting audio transcription...");
      console.log("📹 Video URL to transcribe:", videoUrl);
      
      // Get the base URL for API calls
      const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
      console.log("🌐 Base URL:", baseUrl);
      
      // Call the transcribe-audio API with the TikTok video URL
      const transcribeResponse = await fetch(`${baseUrl}/api/transcribe-audio`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          videoUrl,
          platform: "tiktok" // Add platform info to help with downloading
        }),
      });

      console.log("📡 Transcription API response status:", transcribeResponse.status);

      if (transcribeResponse.ok) {
        const transcriptionData = await transcribeResponse.json();
        transcript = transcriptionData.transcript;
        audioDuration = transcriptionData.duration || audioDuration;
        console.log("✅ Audio transcription complete");
        console.log("📝 Transcript length:", transcript?.length || 0);
        console.log("📝 Transcript preview:", transcript?.substring(0, 100) + "...");
      } else {
        const errorData = await transcribeResponse.json();
        console.error("❌ Transcription API returned error:", errorData);
        console.warn("⚠️ Falling back to video description");
      }
    } catch (transcriptionError) {
      console.error("❌ Transcription error:", transcriptionError);
      console.error("❌ Error details:", {
        message: transcriptionError instanceof Error ? transcriptionError.message : "Unknown",
        stack: transcriptionError instanceof Error ? transcriptionError.stack : undefined
      });
      console.log("⚠️ Falling back to video description");
    }

    // Extract video information from the parsed data
    return res.status(200).json({
      success: true,
      videoUrl,
      title: data.desc || "TikTok Video",
      author: data.author?.nickname || data.author?.unique_id || "Unknown",
      thumbnail: data.video?.cover || data.video?.dynamicCover || null,
      duration: audioDuration,
      description: data.desc || null,
      transcript,
      platform: "tiktok",
    });
  } catch (error) {
    console.error("❌ TikTok fetch error:", error);
    
    // Provide detailed error information
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    const errorStack = error instanceof Error ? error.stack : "";
    const errorType = error?.constructor?.name || typeof error;
    
    console.error("Error details:", {
      message: errorMessage,
      stack: errorStack,
      type: errorType,
    });
    
    return res.status(500).json({
      error: "Failed to fetch TikTok video",
      message: errorMessage,
      details: "There was an error fetching the TikTok video. Please try again or use a different URL.",
    });
  }
}