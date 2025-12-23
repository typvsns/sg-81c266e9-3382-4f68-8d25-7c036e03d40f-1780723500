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
  res: NextApiResponse<ImagenResponse | { error: string; details?: string }>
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
      const credentialsJson = Buffer.from(
        process.env.GOOGLE_APPLICATION_CREDENTIALS_BASE64 || "",
        "base64"
      ).toString("utf-8");
      
      console.log("📋 Raw decoded JSON length:", credentialsJson.length);
      
      credentials = JSON.parse(credentialsJson);
      
      console.log("✅ Credentials parsed successfully");
      console.log("Project ID:", credentials.project_id);
      console.log("Client Email:", credentials.client_email);
      console.log("Private Key exists:", !!credentials.private_key);
      console.log("Private Key length:", credentials.private_key?.length || 0);
      
      // Simple approach - just replace escaped newlines with actual newlines
      if (credentials.private_key) {
        const originalKey = credentials.private_key;
        console.log("🔍 Original key first 100 chars:", originalKey.substring(0, 100));
        console.log("🔍 Original key last 100 chars:", originalKey.substring(originalKey.length - 100));
        
        // Replace literal \n with actual newlines
        credentials.private_key = credentials.private_key.replace(/\\n/g, '\n');
        
        console.log("✅ After newline replacement:");
        console.log("🔍 Key first 100 chars:", credentials.private_key.substring(0, 100));
        console.log("🔍 Key last 100 chars:", credentials.private_key.substring(credentials.private_key.length - 100));
        console.log("🔍 Key has real newlines:", credentials.private_key.includes('\n'));
        
        // Verify PEM structure
        const hasBeginHeader = credentials.private_key.includes('-----BEGIN PRIVATE KEY-----');
        const hasEndHeader = credentials.private_key.includes('-----END PRIVATE KEY-----');
        console.log("✅ Has BEGIN header:", hasBeginHeader);
        console.log("✅ Has END header:", hasEndHeader);
        
        if (!hasBeginHeader || !hasEndHeader) {
          throw new Error("Private key missing PEM headers");
        }
      }
    } catch (error) {
      console.error("❌ Failed to decode credentials:", error);
      return res.status(500).json({ 
        error: "Invalid Google credentials configuration",
        details: error instanceof Error ? error.message : String(error)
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