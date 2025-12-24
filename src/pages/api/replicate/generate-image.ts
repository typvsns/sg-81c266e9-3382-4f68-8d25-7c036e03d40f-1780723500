import type { NextApiRequest, NextApiResponse } from "next";
import Replicate from "replicate";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiToken = process.env.REPLICATE_API_TOKEN;
  if (!apiToken) {
    return res.status(500).json({ error: "Replicate API token not configured" });
  }

  try {
    const { prompt, aspectRatio = "16:9", style = "cinematic" } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const replicate = new Replicate({
      auth: apiToken,
    });

    // Style-specific prompt enhancements
    const stylePrompts: Record<string, string> = {
      cinematic: "cinematic lighting, film grain, dramatic composition, movie still, professional photography, 8k, ultra detailed",
      minimal: "minimalist, clean, simple, modern design, white space, elegant composition, professional",
      vibrant: "vibrant colors, high saturation, bold, energetic, dynamic, eye-catching, colorful",
      documentary: "documentary photography, realistic, authentic, natural lighting, photojournalism style, raw",
      animated: "3D render, animated style, Pixar quality, colorful, stylized, cartoon aesthetic, smooth",
      artistic: "artistic, creative, expressive, painterly, unique perspective, artistic vision, masterpiece"
    };

    const styleEnhancement = stylePrompts[style] || stylePrompts.cinematic;
    const enhancedPrompt = `${prompt}, ${styleEnhancement}`;

    // Map our aspect ratios to Imagen-4-fast format
    const aspectRatioMap: Record<string, string> = {
      "16:9": "16:9",
      "9:16": "9:16",
      "1:1": "1:1",
      "4:3": "4:3",
      "3:4": "3:4"
    };

    const imagenAspectRatio = aspectRatioMap[aspectRatio] || "16:9";

    console.log("Generating image with Imagen-4-fast...", {
      prompt: enhancedPrompt,
      aspectRatio: imagenAspectRatio,
      style
    });

    // Use Imagen-4-fast model
    const output = await replicate.run(
      "google-deepmind/imagen-4-fast",
      {
        input: {
          prompt: enhancedPrompt,
          aspect_ratio: imagenAspectRatio,
          output_format: "jpg",
          safety_filter_level: "block_only_high"
        }
      }
    ) as unknown as string | string[];

    // Output is a URL to the generated image
    const imageUrl = Array.isArray(output) ? output[0] : output;

    console.log("Image generated successfully:", imageUrl);

    res.status(200).json({
      success: true,
      imageUrl,
      prompt: enhancedPrompt,
      style,
      aspectRatio
    });

  } catch (error: any) {
    console.error("Error generating image with Imagen-4-fast:", error);
    
    res.status(500).json({
      error: "Failed to generate image with Imagen-4-fast",
      details: error.message || "Unknown error occurred"
    });
  }
}