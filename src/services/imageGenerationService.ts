/**
 * Image Generation Service
 * Handles AI image generation using Ideogram (primary) or Google Imagen (fallback)
 */

interface ImageGenerationOptions {
  prompt: string;
  style?: string;
  provider?: "ideogram" | "google"; // Allow provider selection
  aspectRatio?: "16:9" | "9:16" | "1:1";
}

interface ImageGenerationResult {
  success: boolean;
  imageUrl?: string;
  error?: string;
  provider?: string;
}

/**
 * Generate an image using AI
 * Uses Ideogram by default, falls back to Google Imagen if specified
 */
export async function generateImage(
  options: ImageGenerationOptions
): Promise<ImageGenerationResult> {
  const { prompt, style = "realistic", provider = "ideogram", aspectRatio = "16:9" } = options;

  try {
    if (provider === "ideogram") {
      // Primary: Use Ideogram
      const response = await fetch("/api/ideogram/generate-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt, style, aspectRatio }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("Ideogram API error:", data);
        return {
          success: false,
          error: data.error || "Failed to generate image with Ideogram",
          provider: "ideogram",
        };
      }

      return {
        success: true,
        imageUrl: data.imageUrl,
        provider: "ideogram",
      };
    } else {
      // Fallback: Use Google Imagen (when quota is available)
      // Google Imagen usually handles aspect ratio differently or implies it from generation parameters
      // For now we just pass prompt and style
      const response = await fetch("/api/imagen/generate-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt, style }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("Google Imagen API error:", data);
        return {
          success: false,
          error: data.error || "Failed to generate image with Google Imagen",
          provider: "google",
        };
      }

      return {
        success: true,
        imageUrl: data.imageUrl,
        provider: "google",
      };
    }
  } catch (error) {
    console.error("Error generating image:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}

/**
 * Generate multiple images in parallel
 */
export async function generateImages(
  prompts: string[],
  style?: string,
  provider?: "ideogram" | "google"
): Promise<ImageGenerationResult[]> {
  const generatePromises = prompts.map((prompt) =>
    generateImage({ prompt, style, provider })
  );

  return Promise.all(generatePromises);
}