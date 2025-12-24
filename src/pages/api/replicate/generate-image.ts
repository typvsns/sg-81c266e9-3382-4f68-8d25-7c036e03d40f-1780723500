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

    // Map aspect ratios to exact dimensions for FLUX.1 [schnell]
    // FLUX requires width and height that are multiples of 32
    const dimensionMap: Record<string, { width: number; height: number }> = {
      "16:9": { width: 1344, height: 768 },   // 16:9 landscape
      "9:16": { width: 768, height: 1344 },   // 9:16 vertical/portrait
      "1:1": { width: 1024, height: 1024 },   // 1:1 square
      "4:3": { width: 1152, height: 896 },    // 4:3 landscape
      "3:4": { width: 896, height: 1152 },    // 3:4 portrait
      "4:5": { width: 896, height: 1120 }     // 4:5 portrait (Instagram)
    };

    const dimensions = dimensionMap[aspectRatio] || dimensionMap["16:9"];

    console.log("Generating image with FLUX.1 [schnell]...", {
      prompt: enhancedPrompt,
      aspectRatio,
      dimensions,
      style
    });

    // Use FLUX.1 [schnell] for fast, high-quality image generation
    const output = await replicate.run(
      "black-forest-labs/flux-schnell",
      {
        input: {
          prompt: enhancedPrompt,
          width: dimensions.width,
          height: dimensions.height,
          num_outputs: 1,
          output_format: "jpg",
          output_quality: 90,
          disable_safety_checker: false
        }
      }
    );

    // FLUX returns an array of URLs
    const imageUrl = Array.isArray(output) ? output[0] : output;

    console.log("Image generated successfully:", imageUrl);

    res.status(200).json({
      success: true,
      imageUrl,
      prompt: enhancedPrompt,
      style,
      aspectRatio,
      dimensions
    });

  } catch (error: any) {
    console.error("Error generating image with FLUX.1 [schnell]:", error);
    
    res.status(500).json({
      error: "Failed to generate image with FLUX.1 [schnell]",
      details: error.message || "Unknown error occurred"
    });
  }
}