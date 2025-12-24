import type { NextApiRequest, NextApiResponse } from "next";
import Replicate from "replicate";

/**
 * Generate images using Google Imagen 3 via Replicate
 * Model: google-deepmind/imagen-3
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { prompt, aspectRatio = "16:9" } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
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
    console.log("🎨 Generating image with Google Imagen 3 via Replicate...");
    console.log("📝 Prompt:", prompt);
    console.log("📐 Aspect Ratio:", aspectRatio);

    const replicate = new Replicate({
      auth: replicateApiKey,
    });

    // Map aspect ratios to Imagen 3's expected format
    const aspectRatioMap: Record<string, string> = {
      "16:9": "16:9",
      "9:16": "9:16", 
      "1:1": "1:1",
    };

    const imagenAspectRatio = aspectRatioMap[aspectRatio] || "16:9";

    // Run Google Imagen 3 model
    const output = await replicate.run(
      "google-deepmind/imagen-3:40d9f8366c8d7e3e4c8fbe0b17c3b0c91f8880e3f0e1a9e4b4e3b1e8c2b5c7d9" as any,
      {
        input: {
          prompt: prompt,
          aspect_ratio: imagenAspectRatio,
          output_format: "png",
          safety_tolerance: 2,
          output_quality: 80,
        },
      }
    );

    console.log("✅ Imagen 3 generation successful");

    // Replicate returns the image URL directly or as an array
    const imageUrl = Array.isArray(output) ? output[0] : output;

    if (!imageUrl) {
      throw new Error("No image URL returned from Imagen 3");
    }

    return res.status(200).json({
      success: true,
      imageUrl: imageUrl,
      provider: "replicate-imagen3",
      aspectRatio: aspectRatio,
    });
  } catch (error: any) {
    console.error("❌ Imagen 3 generation error:", error);
    return res.status(500).json({
      error: "Failed to generate image with Imagen 3",
      details: error.message,
    });
  }
}