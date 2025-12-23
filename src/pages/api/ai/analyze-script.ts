import type { NextApiRequest, NextApiResponse } from "next";
import OpenAI from "openai";

interface AnalyzeScriptRequest {
  originalScript: string;
  platform: "youtube" | "instagram" | "tiktok";
  videoMetadata?: Record<string, unknown>;
}

interface AnalyzeScriptResponse {
  generatedScript: string;
  grokInsights: string;
  model: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AnalyzeScriptResponse | { error: string }>
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { originalScript, platform, videoMetadata } = req.body as AnalyzeScriptRequest;

  if (!originalScript) {
    return res.status(400).json({ error: "Original script is required" });
  }

  const openaiKey = process.env.OPENAI_API_KEY;
  const grokKey = process.env.GROK_API_KEY;

  if (!openaiKey && !grokKey) {
    return res.status(500).json({ error: "No AI API keys configured" });
  }

  try {
    let generatedScript = "";
    let grokInsights = "";
    let model = "";

    // Use Grok for initial analysis and insights
    if (grokKey) {
      try {
        const grokResponse = await fetch("https://api.x.ai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${grokKey}`,
          },
          body: JSON.stringify({
            model: "grok-beta",
            messages: [
              {
                role: "system",
                content: `You are an expert video content analyst. Analyze video scripts and provide insights on how to improve them for ${platform} platform.`
              },
              {
                role: "user",
                content: `Analyze this ${platform} video script and provide insights on:\n1. Key themes and messages\n2. Audience engagement potential\n3. Viral elements\n4. Areas for improvement\n\nScript:\n${originalScript.substring(0, 2000)}`
              }
            ],
            temperature: 0.7,
          }),
        });

        if (grokResponse.ok) {
          const grokData = await grokResponse.json();
          grokInsights = grokData.choices[0]?.message?.content || "No insights generated";
          model = "grok-beta";
        }
      } catch (error) {
        console.error("Grok API error:", error);
        grokInsights = "Grok analysis unavailable";
      }
    }

    // Use OpenAI to generate improved script
    if (openaiKey) {
      const openai = new OpenAI({ apiKey: openaiKey });

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are a professional video script writer. Transform the given script into an engaging, platform-optimized version for ${platform}. Maintain the core message but make it more compelling, concise, and suitable for the platform's audience.`
          },
          {
            role: "user",
            content: `Original Script:\n${originalScript}\n\n${grokInsights ? `Grok Insights:\n${grokInsights}\n\n` : ""}Create an improved version of this script that:\n1. Hooks viewers in the first 3 seconds\n2. Uses dynamic language and pacing\n3. Includes clear call-to-action\n4. Optimized for ${platform} format\n5. Maintains authenticity and value`
          }
        ],
        temperature: 0.8,
        max_tokens: 2000,
      });

      generatedScript = completion.choices[0]?.message?.content || originalScript;
      model = model ? `${model} + gpt-4o-mini` : "gpt-4o-mini";
    } else {
      // Fallback to basic transformation if only Grok is available
      generatedScript = originalScript;
      model = model || "none";
    }

    return res.status(200).json({
      generatedScript,
      grokInsights,
      model,
    });
  } catch (error) {
    console.error("AI analysis error:", error);
    return res.status(500).json({ 
      error: error instanceof Error ? error.message : "Failed to analyze script" 
    });
  }
}