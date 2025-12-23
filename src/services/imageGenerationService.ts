export interface GenerateImageRequest {
  prompt: string;
  aspectRatio?: string;
  negativePrompt?: string;
}

export interface GenerateImageResponse {
  imageUrl: string;
  prompt: string;
}

export async function generateImage(request: GenerateImageRequest): Promise<string> {
  const response = await fetch("/api/imagen/generate-image", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to generate image");
  }

  const data: GenerateImageResponse = await response.json();
  return data.imageUrl;
}