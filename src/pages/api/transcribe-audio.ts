import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const rapidApiKey = process.env.RAPIDAPI_KEY;

  if (!rapidApiKey) {
    return res.status(500).json({
      error: "RapidAPI key not configured",
      message: "Please add RAPIDAPI_KEY to your .env.local file",
    });
  }

  try {
    const { videoUrl } = req.body;

    if (!videoUrl) {
      return res.status(400).json({ error: "Video URL is required" });
    }

    console.log("📥 Downloading video from URL...");
    
    // Download the video file
    const videoResponse = await fetch(videoUrl);
    if (!videoResponse.ok) {
      throw new Error(`Failed to download video: ${videoResponse.statusText}`);
    }

    const videoBuffer = await videoResponse.arrayBuffer();
    console.log("✅ Video downloaded, size:", videoBuffer.byteLength, "bytes");

    // Create a Blob from the buffer
    const videoBlob = new Blob([videoBuffer], { type: "video/mp4" });

    // Create FormData and append the video file
    const formData = new FormData();
    formData.append("audio_file", videoBlob, "video.mp4");

    console.log("📤 Sending video file to speech-to-text24 API...");

    // Send to transcription API
    const transcriptionResponse = await fetch(
      "https://speech-to-text24.p.rapidapi.com/api/v1/transcribe",
      {
        method: "POST",
        headers: {
          "X-RapidAPI-Key": rapidApiKey,
          "X-RapidAPI-Host": "speech-to-text24.p.rapidapi.com",
        },
        body: formData,
      }
    );

    console.log("📦 Transcription Response Status:", transcriptionResponse.status);
    console.log("📦 Transcription Response Content-Type:", transcriptionResponse.headers.get("content-type"));

    if (!transcriptionResponse.ok) {
      const errorText = await transcriptionResponse.text();
      console.error("❌ Transcription API error:", errorText);
      throw new Error(`Transcription failed: ${transcriptionResponse.statusText}`);
    }

    const contentType = transcriptionResponse.headers.get("content-type");
    
    let transcriptionData;
    if (contentType?.includes("application/json")) {
      transcriptionData = await transcriptionResponse.json();
      console.log("✅ Transcription successful (JSON response)");
    } else {
      const responseText = await transcriptionResponse.text();
      console.log("❌ Transcription API returned non-JSON:", responseText);
      throw new Error(`Unexpected response format: ${responseText}`);
    }

    // Extract transcript and duration
    const transcript = transcriptionData.text || transcriptionData.transcript || "";
    const duration = transcriptionData.duration || 0;

    console.log("✅ Transcript length:", transcript.length, "characters");
    console.log("✅ Duration:", duration, "seconds");

    return res.status(200).json({
      success: true,
      transcript,
      duration,
    });
  } catch (error) {
    console.error("❌ Transcription error:", error);
    return res.status(500).json({
      error: "Transcription failed",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
}