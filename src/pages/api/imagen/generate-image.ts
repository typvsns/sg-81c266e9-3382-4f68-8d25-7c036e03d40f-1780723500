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
    const credentialsBase64 = process.env.GOOGLE_APPLICATION_CREDENTIALS_BASE64;

    // Validate environment variables
    if (!projectId) {
      console.error("Missing GOOGLE_CLOUD_PROJECT_ID environment variable");
      return res.status(500).json({ error: "Google Cloud Project ID not configured" });
    }

    if (!credentialsBase64) {
      console.error("Missing GOOGLE_APPLICATION_CREDENTIALS_BASE64 environment variable");
      return res.status(500).json({ error: "Google Cloud credentials not configured" });
    }

    // Decode base64 credentials
    let credentials;
    try {
      const credentialsJson = Buffer.from(credentialsBase64, "base64").toString("utf-8");
      credentials = JSON.parse(credentialsJson);

      // Validate required fields exist
      const requiredFields = ["type", "project_id", "private_key", "client_email"];
      const missingFields = requiredFields.filter(field => !credentials[field]);
      
      if (missingFields.length > 0) {
        console.error("Missing required fields:", missingFields);
        console.error("Available fields:", Object.keys(credentials));
        return res.status(500).json({ 
          error: `Missing required credential fields: ${missingFields.join(", ")}` 
        });
      }

      // CRITICAL FIX: Replace literal \n with actual newlines in private_key
      if (credentials.private_key) {
        // Handle both escaped newlines (\\n) and literal \n
        credentials.private_key = credentials.private_key
          .replace(/\\n/g, "\n")
          .replace(/\n\s+/g, "\n")  // Remove any extra whitespace after newlines
          .trim();
        
        console.log("Private key first 50 chars:", credentials.private_key.substring(0, 50));
        console.log("Private key last 50 chars:", credentials.private_key.substring(credentials.private_key.length - 50));
        console.log("Private key contains \\n?", credentials.private_key.includes("\\n"));
        console.log("Private key contains actual newlines?", credentials.private_key.includes("\n"));
      }

      console.log("Credentials decoded and parsed successfully");
      console.log("Project ID:", credentials.project_id);
      console.log("Client Email:", credentials.client_email);
      
    } catch (parseError) {
      console.error("Failed to decode/parse credentials:", parseError);
      return res.status(500).json({ 
        error: `Invalid credentials format: ${parseError instanceof Error ? parseError.message : "Unknown parsing error"}` 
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