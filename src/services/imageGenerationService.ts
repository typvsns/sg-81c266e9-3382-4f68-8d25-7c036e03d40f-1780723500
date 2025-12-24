/**
 * Image Generation Service
 * Handles AI image generation using Google Imagen 4 Fast via Replicate
 */

export interface ImageGenerationOptions {
  prompt: string;
  aspectRatio?: "16:9" | "9:16" | "1:1";
  style?: "cinematic" | "minimal" | "vibrant" | "documentary" | "animated" | "artistic";
}

export interface ImageGenerationResult {
  success: boolean;
  imageUrl?: string;
  prompt?: string;
  style?: string;
  aspectRatio?: string;
  error?: string;
}

/**
 * Generate an image using Google Imagen 4 Fast
 */
export async function generateImage(
  options: ImageGenerationOptions
): Promise<ImageGenerationResult> {
  try {
    const response = await fetch("/api/replicate/generate-image", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(options),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error: any) {
    console.error("Error generating image:", error);
    return {
      success: false,
      error: error.message || "Failed to generate image",
    };
  }
}

/**
 * Generate multiple images for a scene
 */
export async function generateSceneImages(
  prompts: string[],
  options: Omit<ImageGenerationOptions, "prompt">
): Promise<ImageGenerationResult[]> {
  try {
    const results = await Promise.all(
      prompts.map((prompt) =>
        generateImage({
          ...options,
          prompt,
        })
      )
    );

    return results;
  } catch (error: any) {
    console.error("Error generating scene images:", error);
    return prompts.map(() => ({
      success: false,
      error: error.message || "Failed to generate images",
    }));
  }
}

/**
 * Get style description for UI display
 */
export function getStyleDescription(style: string): string {
  const descriptions: Record<string, string> = {
    cinematic: "Movie-quality visuals with dramatic lighting and composition",
    minimal: "Clean, modern aesthetic with elegant simplicity",
    vibrant: "Bold, energetic colors that pop and grab attention",
    documentary: "Authentic, realistic style like professional photography",
    animated: "3D rendered look with Pixar-quality animation style",
    artistic: "Creative, expressive visuals with unique artistic flair",
  };

  return descriptions[style] || descriptions.cinematic;
}

/**
 * Validate aspect ratio
 */
export function isValidAspectRatio(ratio: string): ratio is "16:9" | "9:16" | "1:1" {
  return ["16:9", "9:16", "1:1"].includes(ratio);
}

/**
 * Get aspect ratio dimensions for preview
 */
export function getAspectRatioDimensions(ratio: string): { width: number; height: number } {
  const dimensions: Record<string, { width: number; height: number }> = {
    "16:9": { width: 1920, height: 1080 },
    "9:16": { width: 1080, height: 1920 },
    "1:1": { width: 1080, height: 1080 },
  };

  return dimensions[ratio] || dimensions["16:9"];
}