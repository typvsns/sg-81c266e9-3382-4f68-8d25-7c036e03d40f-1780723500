import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const integrations = {
    transcription: {
      service: "AssemblyAI / Whisper API",
      purpose: "Video transcription",
      configured: Boolean(process.env.ASSEMBLYAI_API_KEY || process.env.OPENAI_API_KEY),
    },
    textGeneration: {
      service: "OpenAI GPT-4",
      purpose: "Hooks, scripts, prompts generation",
      configured: Boolean(process.env.OPENAI_API_KEY),
    },
    imageGeneration: {
      service: "Google Imagen / Stability AI",
      purpose: "Scene image generation",
      configured: Boolean(process.env.GOOGLE_AI_API_KEY || process.env.STABILITY_API_KEY),
    },
    videoAnimation: {
      service: "Runway ML / State-of-the-art AI",
      purpose: "5s/10s scene animations",
      configured: Boolean(process.env.RUNWAYML_API_KEY),
    },
    voiceGeneration: {
      service: "ElevenLabs",
      purpose: "Voiceover generation",
      configured: Boolean(process.env.ELEVENLABS_API_KEY),
    },
    musicGeneration: {
      service: "Replicate (MusicGen)",
      purpose: "Background music generation",
      configured: Boolean(process.env.REPLICATE_API_TOKEN),
    },
    videoProcessing: {
      service: "FFmpeg",
      purpose: "Video combining, encoding, motion, transitions",
      configured: true,
    },
  };

  const allConfigured = Object.values(integrations).every(i => i.configured);

  return res.status(200).json({
    status: allConfigured ? "ready" : "partial",
    integrations,
    message: allConfigured 
      ? "All integrations configured" 
      : "Some integrations need API keys",
  });
}