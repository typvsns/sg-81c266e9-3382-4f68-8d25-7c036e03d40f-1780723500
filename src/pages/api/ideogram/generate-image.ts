import type { NextApiRequest, NextApiResponse } from "next";

interface IdeogramRequest {
  prompt: string;
  aspectRatio?: "ASPECT_10_16" | "ASPECT_16_10" | "ASPECT_9_16" | "ASPECT_16_9" | "ASPECT_1_1";
  model?: "V_2" | "V_2_TURBO";
  magicPromptOption?: "AUTO" | "ON" | "OFF";
}

interface IdeogramResponse {
  created: string;
  data: Array<{
    url: string;
    prompt: string;
    resolution: string;
    is_image_safe: boolean;
  }>;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.IDEOGRAM_API_KEY;

  if (!apiKey || apiKey === "your_ideogram_api_key_here") {
    return res.status(500).json({ 
      error: "Ideogram API key not configured",
      message: "Please add IDEOGRAM_API_KEY to your .env.local file"
    });
  }

  try {
    const { prompt, style = "realistic", aspectRatio = "16:9" } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    console.log("🎨 Generating image with aspect ratio:", aspectRatio);

    // Map style to Ideogram magic prompt option
    const magicPromptOption = style === "realistic" ? "AUTO" : "ON";

    // Map common aspect ratios to Ideogram format
    let ideogramAspectRatio: IdeogramRequest["aspectRatio"] = "ASPECT_16_9";
    if (aspectRatio === "9:16") {
      ideogramAspectRatio = "ASPECT_9_16";
    } else if (aspectRatio === "1:1") {
      ideogramAspectRatio = "ASPECT_1_1";
    } else if (aspectRatio === "16:9") {
      ideogramAspectRatio = "ASPECT_16_9";
    }

    console.log("📐 Mapped to Ideogram format:", ideogramAspectRatio);

    const ideogramRequest: IdeogramRequest = {
      prompt,
      aspectRatio: ideogramAspectRatio,
      model: "V_2_TURBO", // Faster generation
      magicPromptOption,
    };

    const response = await fetch("https://api.ideogram.ai/generate", {
      method: "POST",
      headers: {
        "Api-Key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image_request: ideogramRequest,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Ideogram API error:", errorData);
      return res.status(response.status).json({
        error: "Image generation failed",
        details: errorData,
      });
    }

    const data: IdeogramResponse = await response.json();

    if (!data.data || data.data.length === 0) {
      return res.status(500).json({ error: "No images generated" });
    }

    // Return the first generated image
    const generatedImage = data.data[0];

    console.log("✅ Image generated:", generatedImage.resolution);

    return res.status(200).json({
      success: true,
      imageUrl: generatedImage.url,
      prompt: generatedImage.prompt,
      resolution: generatedImage.resolution,
      isSafe: generatedImage.is_image_safe,
      aspectRatio: aspectRatio, // Return the requested aspect ratio
    });
  } catch (error) {
    console.error("Error generating image with Ideogram:", error);
    return res.status(500).json({
      error: "Internal server error",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
}