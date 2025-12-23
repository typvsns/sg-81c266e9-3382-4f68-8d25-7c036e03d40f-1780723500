import type { NextApiRequest, NextApiResponse } from "next";
import { GoogleAuth } from "google-auth-library";

interface ImagenRequest {
  prompt: string;
  aspectRatio?: string;
  negativePrompt?: string;
}

interface ImagenResponse {
  imageUrl: string;
  prompt: string;
}

// Map aspect ratios to Imagen format
const getImagenAspectRatio = (aspectRatio: string): string => {
  switch (aspectRatio) {
    case "9:16": // Portrait (TikTok, Reels)
      return "9:16";
    case "16:9": // Landscape (YouTube)
      return "16:9";
    case "1:1": // Square (Instagram Feed)
      return "1:1";
    default:
      return "9:16";
  }
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ImagenResponse | { error: string }>
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { prompt, aspectRatio = "9:16", negativePrompt = "" } = req.body as ImagenRequest;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  try {
    const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID;
    const location = process.env.GOOGLE_CLOUD_LOCATION || "us-central1";
    const credentialsJson = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON;

    if (!projectId || !credentialsJson) {
      console.error("Missing Google Cloud credentials");
      return res.status(500).json({ error: "Google Cloud credentials not configured" });
    }

    // Parse credentials
    const credentials = JSON.parse(credentialsJson);

    // Get access token using service account
    const auth = new GoogleAuth({
      credentials,
      scopes: ["https://www.googleapis.com/auth/cloud-platform"],
    });

    const client = await auth.getClient();
    const accessToken = await client.getAccessToken();

    if (!accessToken.token) {
      throw new Error("Failed to get access token");
    }

    // Convert aspect ratio to Imagen format
    const imagenAspectRatio = getImagenAspectRatio(aspectRatio);

    // Call Vertex AI Imagen API
    const endpoint = `https://${location}-aiplatform.googleapis.com/v1/projects/${projectId}/locations/${location}/publishers/google/models/imagegeneration@006:predict`;

    const requestBody = {
      instances: [
        {
          prompt: prompt,
        },
      ],
      parameters: {
        sampleCount: 1,
        aspectRatio: imagenAspectRatio,
        negativePrompt: negativePrompt,
        safetyFilterLevel: "block_some",
        personGeneration: "allow_adult",
      },
    };

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Imagen API Error:", errorText);
      throw new Error(`Imagen API failed: ${response.status} ${errorText}`);
    }

    const data = await response.json();

    // Extract image from response
    if (!data.predictions || !data.predictions[0] || !data.predictions[0].bytesBase64Encoded) {
      throw new Error("No image generated");
    }

    // Convert base64 to data URL
    const base64Image = data.predictions[0].bytesBase64Encoded;
    const imageUrl = `data:image/png;base64,${base64Image}`;

    return res.status(200).json({
      imageUrl,
      prompt,
    });
  } catch (error) {
    console.error("Image generation error:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to generate image",
    });
  }
}