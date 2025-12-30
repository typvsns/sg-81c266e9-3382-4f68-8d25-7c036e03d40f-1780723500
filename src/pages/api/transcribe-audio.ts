import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  console.log("🎤 [Transcribe API] Request received");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const rapidApiKey = process.env.RAPIDAPI_KEY;
  console.log("🔑 [Transcribe API] API key exists:", !!rapidApiKey);

  if (!rapidApiKey) {
    console.error("❌ [Transcribe API] No RAPIDAPI_KEY found in environment");
    return res.status(500).json({
      error: "RapidAPI key not configured",
      message: "Please add RAPIDAPI_KEY to your .env.local file",
    });
  }

  try {
    const { videoUrl, platform } = req.body;

    if (!videoUrl) {
      console.error("❌ [Transcribe API] No video URL provided");
      return res.status(400).json({ error: "Video URL is required" });
    }

    console.log("📹 [Transcribe API] Video URL:", videoUrl.substring(0, 100) + "...");
    console.log("🎬 [Transcribe API] Platform:", platform);

    // Try direct URL approach first (simpler, faster)
    console.log("🎤 [Transcribe API] Sending video URL directly to speech-to-text24 API...");
    
    const apiResponse = await fetch("https://speech-to-text24.p.rapidapi.com/text", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-rapidapi-host": "speech-to-text24.p.rapidapi.com",
        "x-rapidapi-key": rapidApiKey,
      },
      body: JSON.stringify({
        url: videoUrl,  // Send video URL directly
        file: "",       // Empty file parameter
        language: "en", // English language
      }),
    });

    console.log("📊 [Transcribe API] Response status:", apiResponse.status);

    if (!apiResponse.ok) {
      const errorText = await apiResponse.text();
      console.error("❌ [Transcribe API] API error:", errorText);
      
      return res.status(apiResponse.status).json({
        error: "Transcription API error",
        details: errorText,
        message: "The speech-to-text service couldn't process the video. The video may not have clear audio or the URL may not be accessible.",
      });
    }

    const data = await apiResponse.json();
    console.log("✅ [Transcribe API] Success! Response data:", JSON.stringify(data).substring(0, 200));

    // Extract transcript and duration from response
    const transcript = data.text || data.transcription || data.transcript || "";
    const duration = data.duration || data.duration_seconds || data.transcription_info?.duration || 0;

    console.log("📝 [Transcribe API] Transcript length:", transcript.length);
    console.log("⏱️ [Transcribe API] Duration:", duration, "seconds");

    if (!transcript || transcript.trim().length === 0) {
      console.error("❌ [Transcribe API] No transcript text in response");
      return res.status(500).json({
        error: "No transcript generated",
        message: "The transcription service returned an empty result. The video may not have clear audio.",
      });
    }

    // Return the transcript with proper structure
    return res.status(200).json({
      success: true,
      transcript: data.text || "",
      duration: data.transcription_info?.duration || 0, // Extract duration from nested object
      fullResponse: data,
    });
  } catch (error) {
    console.error("❌ [Transcribe API] Unexpected error:", error);
    return res.status(500).json({
      error: "Internal server error",
      message: error instanceof Error ? error.message : "Unknown error occurred",
      stack: process.env.NODE_ENV === "development" && error instanceof Error ? error.stack : undefined,
    });
  }
}