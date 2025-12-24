import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { prompt, style = "cinematic" } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    // Check if we have Google Cloud credentials
    const hasCredentials = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON || 
                          process.env.GOOGLE_CLOUD_PROJECT_ID;

    if (!hasCredentials) {
      // Return mock data for demo mode
      console.log("Demo mode: Returning mock image URL");
      return res.status(200).json({
        imageUrl: `https://images.unsplash.com/photo-1574169208507-84376144848b?w=800&h=600&fit=crop&q=80`,
        metadata: {
          prompt,
          style,
          timestamp: new Date().toISOString(),
          demo: true
        }
      });
    }

    // Production mode with real API
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const googleAI = await import("@google-ai/generativelanguage") as any;
    const ImageGeneratorServiceClient = googleAI.ImageGeneratorServiceClient || googleAI.v1?.ImageGeneratorServiceClient;

    if (!ImageGeneratorServiceClient) {
      console.warn("ImageGeneratorServiceClient not found in library, using fallback");
      return res.status(200).json({
        imageUrl: `https://images.unsplash.com/photo-1574169208507-84376144848b?w=800&h=600&fit=crop&q=80`,
        metadata: { prompt, style, demo: true, reason: "library_missing" }
      });
    }

    const { GoogleAuth } = await import("google-auth-library");

    let credentials;
    try {
      credentials = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON || "{}");
    } catch (e) {
      console.error("Failed to parse Google credentials:", e);
      return res.status(200).json({
        imageUrl: `https://images.unsplash.com/photo-1574169208507-84376144848b?w=800&h=600&fit=crop&q=80`,
        metadata: { prompt, style, demo: true }
      });
    }

    const auth = new GoogleAuth({
      credentials,
      scopes: ["https://www.googleapis.com/auth/cloud-platform"],
    });

    const client = new ImageGeneratorServiceClient({
      authClient: await auth.getClient(),
    });

    const stylePrompts: Record<string, string> = {
      cinematic: "cinematic, film grain, dramatic lighting, wide angle",
      minimal: "minimal, clean, simple, white background",
      vibrant: "vibrant colors, high saturation, energetic, bold",
      documentary: "documentary style, realistic, natural lighting",
      animated: "animated, illustration, cartoon style, colorful",
      artistic: "artistic, painterly, expressive, creative"
    };

    const styleModifier = stylePrompts[style] || stylePrompts.cinematic;
    const fullPrompt = `${prompt}, ${styleModifier}, high quality, professional`;

    const [response] = await client.generateImages({
      model: "models/imagen-3.0-generate-001",
      prompt: fullPrompt,
      numberOfImages: 1,
      aspectRatio: "16:9",
    });

    if (!response.generatedImages || response.generatedImages.length === 0) {
      console.log("No images generated, using fallback");
      return res.status(200).json({
        imageUrl: `https://images.unsplash.com/photo-1574169208507-84376144848b?w=800&h=600&fit=crop&q=80`,
        metadata: { prompt, style, demo: true }
      });
    }

    const imageData = response.generatedImages[0].image;
    const base64Image = Buffer.from(imageData).toString("base64");
    const imageUrl = `data:image/png;base64,${base64Image}`;

    return res.status(200).json({
      imageUrl,
      metadata: {
        prompt: fullPrompt,
        style,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error: any) {
    console.error("Image generation error:", error);
    
    // Always return a fallback image instead of erroring
    return res.status(200).json({
      imageUrl: `https://images.unsplash.com/photo-1574169208507-84376144848b?w=800&h=600&fit=crop&q=80`,
      metadata: {
        prompt: req.body.prompt || "fallback",
        style: req.body.style || "cinematic",
        demo: true,
        error: "Using fallback image"
      }
    });
  }
}