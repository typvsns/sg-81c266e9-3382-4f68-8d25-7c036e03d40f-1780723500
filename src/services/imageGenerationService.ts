/**
 * Image Generation Service
 * Handles AI image generation using Google Imagen 3 via Replicate
 */

interface ImageGenerationOptions {
  prompt: string;
  style?: string;
  aspectRatio?: "16:9" | "9:16" | "1:1";
}

interface ImageGenerationResult {
  success: boolean;
  imageUrl?: string;
  error?: string;
  provider?: string;
}

/**
 * Generate an image using Google Imagen 3 via Replicate
 */
export async function generateImage(
  options: ImageGenerationOptions
): Promise<ImageGenerationResult> {
  const { prompt, style = "realistic", aspectRatio = "16:9" } = options;

  try {
    console.log("🎨 Generating image with Google Imagen 3 via Replicate...");
    console.log("📝 Prompt:", prompt);
    console.log("🎨 Style:", style);
    console.log("📐 Aspect Ratio:", aspectRatio);

    // Enhance prompt with style descriptor
    const styleDescriptors: Record<string, string> = {
      cinematic: "cinematic lighting, dramatic composition, film-like quality",
      minimal: "minimalist, clean, simple aesthetic",
      vibrant: "vibrant colors, bold, colorful imagery",
      documentary: "realistic, authentic, photographic style",
      animated: "animated style, motion graphics aesthetic",
      artistic: "artistic, creative, expressive visual",
    };

    const enhancedPrompt = styleDescriptors[style] 
      ? `${prompt}, ${styleDescriptors[style]}`
      : prompt;

    const response = await fetch("/api/replicate/generate-image", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ 
        prompt: enhancedPrompt, 
        aspectRatio 
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Imagen 3 API error:", data);
      return {
        success: false,
        error: data.error || "Failed to generate image with Imagen 3",
        provider: "replicate-imagen3",
      };
    }

    return {
      success: true,
      imageUrl: data.imageUrl,
      provider: "replicate-imagen3",
    };
  } catch (error) {
    console.error("Error generating image:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}

/**
 * Generate multiple images in parallel with aspect ratio
 */
export async function generateImages(
  prompts: string[],
  style?: string,
  aspectRatio?: "16:9" | "9:16" | "1:1"
): Promise<ImageGenerationResult[]> {
  const generatePromises = prompts.map((prompt) =>
    generateImage({ prompt, style, aspectRatio })
  );

  return Promise.all(generatePromises);
}