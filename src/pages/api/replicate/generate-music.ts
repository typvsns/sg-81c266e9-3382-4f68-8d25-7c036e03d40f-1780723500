import type { NextApiRequest, NextApiResponse } from "next";
import Replicate from "replicate";

/**
 * Generate music using Google Lyria 2 via Replicate
 * Model: google-deepmind/lyria-2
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
    duration = 30,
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
    console.log("🎵 Generating music with Google Lyria 2 via Replicate...");
    console.log("📝 Prompt:", prompt);
    console.log("⏱️ Duration:", duration, "seconds");
    console.log("🎼 Style:", style);

    const replicate = new Replicate({
      auth: replicateApiKey,
    });

    // Enhance prompt with style descriptor
    const styleDescriptors: Record<string, string> = {
      upbeat: "upbeat, energetic, positive tempo",
      ambient: "ambient, atmospheric, calm background music",
      epic: "epic, cinematic, grand orchestral",
      chill: "chill, relaxed, laid-back vibes",
      corporate: "professional, corporate, motivational background",
    };

    const enhancedPrompt = `${prompt}, ${styleDescriptors[style] || "background music"}`;

    // Run Google Lyria 2 model
    // Note: Replace with actual Lyria 2 model ID when available
    const output = await replicate.run(
      "google-deepmind/lyria-2:latest" as any,
      {
        input: {
          prompt: enhancedPrompt,
          duration: duration,
          output_format: "mp3",
        },
      }
    );

    console.log("✅ Lyria 2 music generation successful");

    // Replicate returns the audio URL
    const audioUrl = Array.isArray(output) ? output[0] : output;

    if (!audioUrl) {
      throw new Error("No audio URL returned from Lyria 2");
    }

    return res.status(200).json({
      success: true,
      audioUrl: audioUrl,
      provider: "replicate-lyria2",
      duration: duration,
      style: style,
    });
  } catch (error: any) {
    console.error("❌ Lyria 2 music generation error:", error);
    
    // Check if it's a model availability issue
    if (error.message?.includes("not found") || error.message?.includes("does not exist")) {
      return res.status(503).json({
        error: "Google Lyria 2 model not yet available on Replicate",
        details: "This model may not be publicly available yet. Will use fallback music service.",
        fallback: true,
      });
    }

    return res.status(500).json({
      error: "Failed to generate music with Lyria 2",
      details: error.message,
    });
  }
}