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

    // Convert aspect ratio to width/height for FLUX
    const aspectRatioMap: Record<string, { width: number; height: number }> = {
      "16:9": { width: 1344, height: 768 },
      "9:16": { width: 768, height: 1344 },
      "1:1": { width: 1024, height: 1024 },
      "4:3": { width: 1152, height: 896 },
      "3:4": { width: 896, height: 1152 }
    };

    const dimensions = aspectRatioMap[aspectRatio] || aspectRatioMap["16:9"];

    console.log("Generating image with FLUX.1 [schnell]...", {
      prompt: enhancedPrompt,
      aspectRatio,
      dimensions,
      style
    });

    // Use FLUX.1 [schnell] - fast, high-quality model
    const output = await replicate.run(
      "black-forest-labs/flux-schnell",
      {
        input: {
          prompt: enhancedPrompt,
          width: dimensions.width,
          height: dimensions.height,
          num_inference_steps: 4,
          output_format: "webp",
          output_quality: 90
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
    console.error("Error generating image with FLUX:", error);
    
    res.status(500).json({
      error: "Failed to generate image with FLUX",
      details: error.message || "Unknown error occurred"
    });
  }
}