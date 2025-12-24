import type { NextApiRequest, NextApiResponse } from "next";
import Replicate from "replicate";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN || "",
});

/**
 * Map user-friendly aspect ratio to Imagen-4-fast format
 * Imagen-4-fast supports: "1:1", "16:9", "9:16", "3:4", "4:3"
 */
function mapAspectRatio(aspectRatio: string): string {
  const mapping: Record<string, string> = {
    "1:1": "1:1",
    "16:9": "16:9",
    "9:16": "9:16",
    "4:5": "3:4", // Map 4:5 to closest supported format (3:4)
    "4:3": "4:3",
    "3:4": "3:4",
  };

  return mapping[aspectRatio] || "9:16"; // Default to vertical if unknown
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { prompt, aspectRatio = "9:16" } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    console.log("🎨 Generating image with Imagen-4-fast:");
    console.log("  - Prompt:", prompt.substring(0, 100) + "...");
    console.log("  - Requested aspect ratio:", aspectRatio);

    // Map to Imagen-4-fast supported aspect ratio
    const imagenAspectRatio = mapAspectRatio(aspectRatio);
    console.log("  - Mapped aspect ratio:", imagenAspectRatio);

    // Generate image using Replicate's Imagen-4-fast model
    const output = await replicate.run("google/imagen-4-fast", {
      input: {
        prompt: prompt,
        aspect_ratio: imagenAspectRatio, // Use aspect_ratio string, not width/height
        output_format: "png",
        safety_tolerance: 2,
      },
    });

    console.log("✅ Image generated successfully");
    console.log("Output type:", typeof output);

    // Handle Replicate output which can be string, array of strings, or FileOutput objects
    // Convert explicitly to string to avoid [object Object] issues
    let imageUrlString = "";
    const rawOutput = Array.isArray(output) ? output[0] : output;
    
    if (typeof rawOutput === 'string') {
        imageUrlString = rawOutput;
    } else {
        // Fallback for FileOutput or other objects -> string conversion usually gives URL
        imageUrlString = String(rawOutput);
    }
    
    console.log("Final Image URL:", imageUrlString);

    return res.status(200).json({
      imageUrl: imageUrlString,
      prompt: prompt, // Fixed: using 'prompt' instead of undefined 'enhancedPrompt'
      aspectRatio: aspectRatio,
    });
  } catch (error: unknown) {
    console.error("❌ Image generation failed:", error);
    return res.status(500).json({
      error: "Failed to generate image",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}