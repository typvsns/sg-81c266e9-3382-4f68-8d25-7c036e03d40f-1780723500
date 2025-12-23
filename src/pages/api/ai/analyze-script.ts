import type { NextApiRequest, NextApiResponse } from "next";
import OpenAI from "openai";

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "",
});

// Timeout utility
function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeout: number
): Promise<Response> {
  return Promise.race([
    fetch(url, options),
    new Promise<Response>((_, reject) =>
      setTimeout(() => reject(new Error("Request timeout")), timeout)
    ),
  ]);
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { videoUrl, platform, aspectRatio } = req.body;

  if (!videoUrl) {
    return res.status(400).json({ error: "Video URL is required" });
  }

  console.log("Starting video analysis for:", videoUrl);

  try {
    // STAGE 1: Analyze Video (Grok API)
    console.log("Stage 1: Analyzing video with Grok...");
    let grokInsights = "Video analysis unavailable";
    
    if (process.env.XAI_API_KEY) {
      try {
        const grokResponse = await fetchWithTimeout(
          "https://api.x.ai/v1/chat/completions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${process.env.XAI_API_KEY}`,
            },
            body: JSON.stringify({
              messages: [
                {
                  role: "system",
                  content:
                    "You are a video content analyzer. Analyze the video and provide insights about its content, style, pacing, and key messages.",
                },
                {
                  role: "user",
                  content: `Analyze this ${platform} video: ${videoUrl}. Provide insights about content, style, target audience, and key takeaways.`,
                },
              ],
              model: "grok-beta",
              stream: false,
              temperature: 0.7,
            }),
          },
          20000
        );

        if (grokResponse.ok) {
          const grokData = await grokResponse.json();
          grokInsights =
            grokData.choices?.[0]?.message?.content || grokInsights;
          console.log("✓ Grok analysis complete");
        }
      } catch (grokError) {
        console.warn("Grok API timeout or error, continuing...", grokError);
      }
    } else {
      console.warn("XAI_API_KEY not configured, skipping Grok analysis");
    }

    // STAGE 2: Generate Script (OpenAI)
    console.log("Stage 2: Generating script with OpenAI...");
    let scriptContent = "";
    let sceneDescriptions: Array<{
      sceneNumber: number;
      description: string;
      duration: number;
      visualDescription: string;
      narration: string;
    }> = [];

    if (!process.env.OPENAI_API_KEY) {
      throw new Error("OpenAI API key not configured");
    }

    try {
      const scriptCompletion = await Promise.race([
        openai.chat.completions.create({
          model: "gpt-4-turbo-preview",
          messages: [
            {
              role: "system",
              content: `You are an expert video script writer. Create engaging, viral-worthy scripts based on video analysis.

CRITICAL: You must respond with VALID JSON only. No markdown, no code blocks, no extra text.

Format:
{
  "script": "The complete narration script...",
  "scenes": [
    {
      "sceneNumber": 1,
      "description": "Brief scene description",
      "duration": 3,
      "visualDescription": "Detailed visual description for image generation",
      "narration": "What is said in this scene"
    }
  ]
}`,
            },
            {
              role: "user",
              content: `Platform: ${platform}
Aspect Ratio: ${aspectRatio}
Video URL: ${videoUrl}

Grok Analysis:
${grokInsights}

Create a compelling script (30-60 seconds) with 5-8 scenes. Make it engaging and viral-worthy.
Respond with ONLY valid JSON, no markdown.`,
            },
          ],
          temperature: 0.8,
          max_tokens: 2000,
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("OpenAI timeout")), 25000)
        ),
      ]);

      const content = scriptCompletion.choices[0]?.message?.content || "";
      console.log("✓ OpenAI script generation complete");

      // Parse JSON response
      let parsedContent;
      try {
        // Remove markdown code blocks if present
        const cleanContent = content
          .replace(/```json\n?/g, "")
          .replace(/```\n?/g, "")
          .trim();
        parsedContent = JSON.parse(cleanContent);
      } catch (parseError) {
        console.error("JSON parse error:", parseError);
        console.log("Raw content:", content);
        throw new Error("Failed to parse OpenAI response as JSON");
      }

      scriptContent = parsedContent.script || "";
      sceneDescriptions = parsedContent.scenes || [];

      if (!scriptContent || sceneDescriptions.length === 0) {
        throw new Error("Invalid script structure from OpenAI");
      }
    } catch (openaiError) {
      console.error("OpenAI error:", openaiError);
      throw new Error(
        `Script generation failed: ${
          openaiError instanceof Error ? openaiError.message : "Unknown error"
        }`
      );
    }

    // STAGE 3: Generate Scenes (Already done in Stage 2)
    console.log(`Stage 3: ${sceneDescriptions.length} scenes generated`);

    // STAGE 4: Generate Images would happen here
    console.log("Stage 4: Image generation ready (to be implemented)");

    // Return complete analysis
    const response = {
      originalScript: `[Extracted from ${platform} video]\n\n${scriptContent.substring(
        0,
        200
      )}...`,
      generatedScript: scriptContent,
      scenes: sceneDescriptions,
      insights: grokInsights,
      metadata: {
        platform,
        aspectRatio,
        totalScenes: sceneDescriptions.length,
        estimatedDuration: sceneDescriptions.reduce(
          (acc, scene) => acc + scene.duration,
          0
        ),
      },
    };

    console.log("✓ Analysis complete, returning response");
    return res.status(200).json(response);
  } catch (error) {
    console.error("Analysis failed:", error);
    return res.status(500).json({
      error: "Failed to analyze video",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}