import type { NextApiRequest, NextApiResponse } from "next";

/**
 * Transcribe audio from a video URL using OpenAI Whisper API
 * This is used as a fallback when no transcript is available from the platform
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { audioUrl } = req.body;

  if (!audioUrl) {
    return res.status(400).json({ error: "Audio URL is required" });
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    console.error("❌ OpenAI API key not configured");
    return res.status(500).json({
      error: "Speech-to-text service not configured. Please add OPENAI_API_KEY to environment variables.",
    });
  }

  try {
    console.log("🎤 Starting transcription for URL:", audioUrl.substring(0, 100) + "...");

    // Step 1: Download audio/video from URL
    console.log("⬇️ Downloading media file...");
    const audioResponse = await fetch(audioUrl);
    if (!audioResponse.ok) {
      console.error(`❌ Failed to download media: ${audioResponse.status} ${audioResponse.statusText}`);
      throw new Error(`Failed to download media: ${audioResponse.status}`);
    }

    const audioBuffer = await audioResponse.arrayBuffer();
    const audioBlob = new Blob([audioBuffer]);
    console.log(`✅ Downloaded ${(audioBuffer.byteLength / 1024 / 1024).toFixed(2)}MB media file`);

    // Step 2: Create FormData for OpenAI Whisper API
    // Note: Whisper supports both audio and video formats
    // Supported formats: mp3, mp4, mpeg, mpga, m4a, wav, webm
    console.log("📤 Sending to OpenAI Whisper API...");
    const formData = new FormData();
    formData.append("file", audioBlob, "media.mp4");
    formData.append("model", "whisper-1");
    formData.append("language", "en");
    formData.append("response_format", "verbose_json"); // Get more detailed response

    // Step 3: Send to OpenAI Whisper API
    const transcriptResponse = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
      },
      body: formData,
    });

    if (!transcriptResponse.ok) {
      const errorData = await transcriptResponse.text();
      console.error("❌ OpenAI Whisper error:", errorData);
      throw new Error(`Failed to transcribe: ${transcriptResponse.status} - ${errorData}`);
    }

    const transcriptData = await transcriptResponse.json();
    const transcript = transcriptData.text || "";

    if (!transcript || transcript.trim().length === 0) {
      console.error("❌ No speech detected in the media");
      throw new Error("No speech detected in the audio");
    }

    console.log(`✅ Transcription successful! Length: ${transcript.length} characters`);
    console.log("📝 Transcript preview:", transcript.substring(0, 200) + "...");

    return res.status(200).json({
      transcript,
      language: transcriptData.language || "en",
      duration: transcriptData.duration || 0,
    });
  } catch (error) {
    console.error("❌ Transcription error:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to transcribe audio",
      details: error instanceof Error ? error.stack : undefined,
    });
  }
}