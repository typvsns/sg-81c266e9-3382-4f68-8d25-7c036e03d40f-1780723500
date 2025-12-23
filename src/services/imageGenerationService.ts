export interface GenerateImageRequest {
  prompt: string;
  aspectRatio?: string;
  negativePrompt?: string;
}

export interface GenerateImageResponse {
  imageUrl: string;
  prompt: string;
}

export async function generateSceneImage(
  sceneDescription: string,
  sceneId: string
): Promise<GenerateImageResponse> {
  // Enhance the prompt for better image quality
  const enhancedPrompt = `High quality cinematic image: ${sceneDescription}. Professional photography, detailed, vibrant colors, 4K quality`;

  const response = await fetch("/api/imagen/generate-image", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt: enhancedPrompt,
      aspectRatio: "16:9",
      negativePrompt: "blurry, low quality, distorted, ugly, bad anatomy",
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to generate image");
  }

  return response.json();
}

export async function regenerateSceneImage(
  sceneDescription: string,
  sceneId: string,
  customPrompt?: string
): Promise<GenerateImageResponse> {
  const prompt = customPrompt || sceneDescription;
  return generateSceneImage(prompt, sceneId);
}