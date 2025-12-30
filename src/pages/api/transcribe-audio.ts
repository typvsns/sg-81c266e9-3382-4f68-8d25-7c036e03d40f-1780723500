import type { NextApiRequest, NextApiResponse } from "next";

interface SpeechToTextResponse {
  success: boolean;
  text?: string;
  error?: string;
  duration?: number;
}

/**
 * Transcribe audio from video URL using RapidAPI Speech-to-Text20
 * - Accepts video URLs from any platform (YouTube, TikTok, Instagram)
 * - Sends URL directly to Speech-to-Text API (no FFmpeg needed)
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { videoUrl, videoId, platform } = req.body;

  if (!videoUrl) {
    return res.status(400).json({ error: "Video URL is required" });
  }

  const rapidApiKey = process.env.RAPIDAPI_KEY;
  if (!rapidApiKey) {
    console.error("❌ RAPIDAPI_KEY not found in environment variables");
    return res.status(500).json({ 
      error: "RapidAPI key not configured",
      details: "Please add RAPIDAPI_KEY to your environment variables"
    });
  }

  console.log("\n" + "=".repeat(80));
  console.log("🎤 TRANSCRIPTION API REQUEST - RapidAPI Speech-to-Text20");
  console.log("=".repeat(80));
  console.log("📥 Video URL:", videoUrl);
  console.log("🎬 Video ID:", videoId || "N/A");
  console.log("🌐 Platform:", platform || "Unknown");
  console.log("=".repeat(80) + "\n");

  try {
    console.log("📤 Sending video URL to Speech-to-Text20 API...");

    // Call RapidAPI Speech-to-Text20 API
    const apiResponse = await fetch(
      "https://speech-to-text20.p.rapidapi.com/transcribe",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-rapidapi-host": "speech-to-text20.p.rapidapi.com",
          "x-rapidapi-key": rapidApiKey,
        },
        body: JSON.stringify({
          url: videoUrl,
          language: "en",
        }),
      }
    );

    console.log("📊 Speech-to-Text API response status:", apiResponse.status);

    if (!apiResponse.ok) {
      const errorText = await apiResponse.text();
      console.error("❌ Speech-to-Text API error:", errorText);
      
      let errorDetails = apiResponse.statusText;
      try {
        const errorJson = JSON.parse(errorText);
        errorDetails = errorJson.message || errorJson.error || errorDetails;
      } catch {}

      return res.status(apiResponse.status).json({
        error: "Transcription failed",
        details: errorDetails,
      });
    }

    const data: SpeechToTextResponse = await apiResponse.json();
    console.log("✅ Transcription response received");

    if (!data.success || !data.text) {
      console.error("❌ Transcription failed:", data.error || "No text returned");
      return res.status(500).json({
        error: "Transcription failed",
        details: data.error || "No text content returned from API",
      });
    }

    console.log(`✅ Transcript length: ${data.text.length} characters`);
    if (data.duration) {
      console.log(`⏱️ Audio duration: ${data.duration}s`);
    }

    console.log("\n" + "=".repeat(80));
    console.log("🔥 TRANSCRIPTION API - SUCCESS (Speech-to-Text20)");
    console.log("=".repeat(80));
    
    const responseData = {
      text: data.text,
      duration: data.duration,
      language: "en",
      source: "speech-to-text20-rapidapi",
    };
    
    console.log("📦 Response:", JSON.stringify(responseData, null, 2));
    console.log("=".repeat(80) + "\n");

    return res.status(200).json(responseData);
  } catch (error) {
    console.error("❌ Transcription error:", error);
    
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("❌ FULL ERROR DETAILS:", {
      message: errorMessage,
      stack: error instanceof Error ? error.stack : undefined,
      type: typeof error,
    });
    
    return res.status(500).json({
      error: "Transcription failed",
      details: errorMessage,
      errorType: error instanceof Error ? error.constructor.name : typeof error,
      stack: process.env.NODE_ENV === "development" && error instanceof Error ? error.stack : undefined,
    });
  }
}
