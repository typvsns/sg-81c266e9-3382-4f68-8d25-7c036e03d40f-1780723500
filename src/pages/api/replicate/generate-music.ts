import type { NextApiRequest, NextApiResponse } from "next";
import Replicate from "replicate";

/**
 * Generate music using MusicGen via Replicate
 * Using Meta's MusicGen model as Lyria 2 is not publicly available yet
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { 
    prompt, 
    duration = 8,
    style = "upbeat" 
  } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Music prompt is required" });
  }

  const replicateApiKey = process.env.REPLICATE_API_TOKEN;

  if (!replicateApiKey) {
    console.error("❌ REPLICATE_API_TOKEN not found in environment variables");
    return res.status(500).json({
      error: "Replicate API token not configured",
      details: "Please add REPLICATE_API_TOKEN to your .env.local file",
    });
  }

  try {
    console.log("🎵 Generating music with MusicGen via Replicate...");
    console.log("📝 Prompt:", prompt);
    console.log("⏱️ Duration:", duration, "seconds");
    console.log("🎼 Style:", style);

    const replicate = new Replicate({
      auth: replicateApiKey,
    });

    // Enhance prompt with style descriptor
    const styleDescriptors: Record<string, string> = {
      upbeat: "upbeat, energetic, positive tempo, electronic",
      ambient: "ambient, atmospheric, calm background music, soft synths",
      epic: "epic, cinematic, grand orchestral, dramatic",
      chill: "chill, relaxed, laid-back vibes, lo-fi",
      corporate: "professional, corporate, motivational background, uplifting",
    };

    const enhancedPrompt = `${prompt}, ${styleDescriptors[style] || "background music"}`;

    // Use Meta's MusicGen model (publicly available alternative)
    const output = await replicate.run(
      "meta/musicgen:671ac645ce5e552cc63a54a2bbff63fcf798043055d2dac5fc9e36a837eedcfb",
      {
        input: {
          prompt: enhancedPrompt,
          duration: duration,
          model_version: "stereo-large",
          output_format: "mp3",
          normalization_strategy: "loudness",
        },
      }
    );

    console.log("✅ MusicGen generation successful");

    // Replicate returns the audio URL
    const audioUrl = Array.isArray(output) ? output[0] : output;

    if (!audioUrl) {
      throw new Error("No audio URL returned from MusicGen");
    }

    return res.status(200).json({
      success: true,
      audioUrl: audioUrl,
      provider: "replicate-musicgen",
      duration: duration,
      style: style,
    });
  } catch (error: any) {
    console.error("❌ MusicGen generation error:", error);
    
    return res.status(500).json({
      error: "Failed to generate music with MusicGen",
      details: error.message,
    });
  }
}