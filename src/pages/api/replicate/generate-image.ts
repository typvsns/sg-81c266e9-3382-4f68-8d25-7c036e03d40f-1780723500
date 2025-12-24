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
        aspect_ratio: imagenAspectRatio,
        output_format: "png",
        safety_tolerance: 2,
      },
    });

    console.log("✅ Image generated successfully");
    console.log("Raw output:", JSON.stringify(output, null, 2));

    // Handle Replicate output - it returns a FileOutput object with a url() method
    let imageUrl = "";
    
    if (Array.isArray(output)) {
      const firstOutput = output[0];
      if (typeof firstOutput === "string") {
        imageUrl = firstOutput;
      } else if (firstOutput && typeof firstOutput === "object") {
        // FileOutput object has a url() method or a toString() that returns the URL
        imageUrl = firstOutput.toString();
      }
    } else if (typeof output === "string") {
      imageUrl = output;
    } else if (output && typeof output === "object") {
      // FileOutput object
      imageUrl = output.toString();
    }

    console.log("Final Image URL:", imageUrl);

    if (!imageUrl || imageUrl === "[object Object]") {
      throw new Error("Failed to extract image URL from Replicate response");
    }

    return res.status(200).json({
      success: true,
      imageUrl: imageUrl,
      prompt: prompt,
      aspectRatio: aspectRatio,
    });
  } catch (error: unknown) {
    console.error("❌ Image generation failed:");
    console.error("Error:", error);
    
    return res.status(500).json({
      success: false,
      error: "Failed to generate image",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}