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

    // Validate environment variables
    if (!projectId) {
      console.error("Missing GOOGLE_CLOUD_PROJECT_ID environment variable");
      return res.status(500).json({ error: "Google Cloud Project ID not configured" });
    }

    if (!credentialsJson) {
      console.error("Missing GOOGLE_APPLICATION_CREDENTIALS_JSON environment variable");
      return res.status(500).json({ error: "Google Cloud credentials not configured" });
    }

    // Validate and parse credentials JSON
    let credentials;
    try {
      // Trim whitespace and remove escape characters
      let trimmedJson = credentialsJson.trim();
      
      // Handle escaped JSON (common when copy-pasting into environment variables)
      // Remove leading/trailing quotes if present
      if ((trimmedJson.startsWith('"') && trimmedJson.endsWith('"')) || 
          (trimmedJson.startsWith("'") && trimmedJson.endsWith("'"))) {
        trimmedJson = trimmedJson.slice(1, -1);
      }
      
      // Replace escaped quotes with regular quotes
      trimmedJson = trimmedJson.replace(/\\"/g, '"');
      
      // Replace escaped newlines in private key
      trimmedJson = trimmedJson.replace(/\\n/g, '\n');
      
      if (!trimmedJson.startsWith("{") || !trimmedJson.endsWith("}")) {
        console.error("Invalid credentials format: must be valid JSON object");
        console.error("First 100 chars:", trimmedJson.substring(0, 100));
        return res.status(500).json({ 
          error: "Invalid credentials format. Please check GOOGLE_APPLICATION_CREDENTIALS_JSON in environment variables." 
        });
      }

      credentials = JSON.parse(trimmedJson);

      // Validate required fields
      if (!credentials.type || !credentials.project_id || !credentials.private_key || !credentials.client_email) {
        console.error("Missing required fields in service account credentials");
        return res.status(500).json({ 
          error: "Invalid service account credentials structure" 
        });
      }
    } catch (parseError) {
      console.error("Failed to parse GOOGLE_APPLICATION_CREDENTIALS_JSON:", parseError);
      console.error("Credentials preview:", credentialsJson.substring(0, 200));
      return res.status(500).json({ 
        error: `Invalid JSON in credentials: ${parseError instanceof Error ? parseError.message : "Unknown error"}` 
      });
    }

    // Get access token using service account
    let accessToken;
    try {
      const auth = new GoogleAuth({
        credentials,
        scopes: ["https://www.googleapis.com/auth/cloud-platform"],
      });

      const client = await auth.getClient();
      const tokenResponse = await client.getAccessToken();

      if (!tokenResponse.token) {
        throw new Error("Failed to get access token from Google Auth");
      }

      accessToken = tokenResponse.token;
    } catch (authError) {
      console.error("Authentication error:", authError);
      return res.status(500).json({ 
        error: `Authentication failed: ${authError instanceof Error ? authError.message : "Unknown error"}` 
      });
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

    console.log("Calling Imagen API with prompt:", prompt.substring(0, 100) + "...");

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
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
      console.error("Unexpected Imagen API response:", JSON.stringify(data));
      throw new Error("No image generated in API response");
    }

    // Convert base64 to data URL
    const base64Image = data.predictions[0].bytesBase64Encoded;
    const imageUrl = `data:image/png;base64,${base64Image}`;

    console.log("Image generated successfully");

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