import type { NextApiRequest, NextApiResponse } from "next";

const VOICE_IDS = {
  professional: "21m00Tcm4TlvDq8ikWAM", // Rachel - Professional
  energetic: "pNInz6obpgDQGcFmaJgB", // Adam - Energetic
  calm: "EXAVITQu4vr4xnSDxMaL", // Bella - Calm
  dramatic: "VR6AewLTigWG4xSOukaG", // Arnold - Dramatic
  casual: "yoZ06aMxZJJ28mfd3POQ", // Sam - Casual
  authoritative: "FGY2WhTYpPnrIDTdsKH5", // Laura - Authoritative
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { script, voiceStyle = "professional" } = req.body;

  if (!script) {
    return res.status(400).json({ error: "Script is required" });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "ElevenLabs API key not configured" });
  }

  const voiceId = VOICE_IDS[voiceStyle as keyof typeof VOICE_IDS] || VOICE_IDS.professional;

  try {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "Accept": "audio/mpeg",
          "Content-Type": "application/json",
          "xi-api-key": apiKey,
        },
        body: JSON.stringify({
          text: script,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.5,
            use_speaker_boost: true,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`ElevenLabs API error: ${errorText}`);
    }

    const audioBuffer = await response.arrayBuffer();
    const base64Audio = Buffer.from(audioBuffer).toString("base64");

    return res.status(200).json({
      audioUrl: `data:audio/mpeg;base64,${base64Audio}`,
      voiceStyle,
      duration: null, // Would need to calculate from audio
    });
  } catch (error) {
    console.error("ElevenLabs API error:", error);
    return res.status(500).json({
      error: "Failed to generate voice",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
}