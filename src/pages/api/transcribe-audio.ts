import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) {
    return res.status(500).json({ 
      error: "RapidAPI key not configured",
      message: "Please add RAPIDAPI_KEY to your .env.local file"
    });
  }

  try {
    const { audioUrl } = req.body;

    if (!audioUrl) {
      return res.status(400).json({ error: "Audio URL is required" });
    }

    console.log("🎤 Transcribing audio from URL:", audioUrl);

    // Download the audio file from Supabase
    console.log("📥 Downloading audio file from Supabase...");
    const audioResponse = await fetch(audioUrl);
    if (!audioResponse.ok) {
      throw new Error(`Failed to download audio from Supabase: ${audioResponse.statusText}`);
    }
    
    const audioArrayBuffer = await audioResponse.arrayBuffer();
    const audioBlob = new Blob([audioArrayBuffer], { type: "audio/wav" });
    console.log("✅ Audio downloaded:", audioBlob.size, "bytes");

    // Create FormData with the audio file
    const formData = new FormData();
    // API expects 'file' or 'audio' - usually 'audio' or 'file'. 
    // Based on standard OpenAI Whisper compatible endpoints it's 'file', but for this specific API let's check.
    // Previous code used "audio". Let's try "audio" first as per my previous attempt.
    formData.append("audio", audioBlob, "audio.wav");

    console.log("📤 Sending audio file to speech-to-text24 API...");
    
    const response = await fetch("https://speech-to-text24.p.rapidapi.com/speech_recognition/v1", {
      method: "POST",
      headers: {
        "x-rapidapi-key": apiKey,
        "x-rapidapi-host": "speech-to-text24.p.rapidapi.com",
        // Content-Type is set automatically with boundary for FormData
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Transcription API error:", response.status, errorText);
      throw new Error(`Transcription API failed: ${response.status} ${errorText}`);
    }

    // Check content type to ensure JSON
    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      const text = await response.text();
      console.error("❌ Transcription API returned non-JSON:", text);
      throw new Error("Transcription API returned non-JSON response");
    }

    const data = await response.json();
    console.log("✅ Transcription successful!");

    return res.status(200).json({
      success: true,
      transcript: data.text || "",
      duration: data.transcription_info?.duration || 0,
      fullResponse: data,
    });

  } catch (error) {
    console.error("❌ Transcription error:", error);
    
    return res.status(500).json({
      error: "Transcription failed",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
}