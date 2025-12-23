import type { NextApiRequest, NextApiResponse } from "next";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { originalScript, platform, videoMetadata } = req.body;

  if (!originalScript) {
    return res.status(400).json({ error: "Original script is required" });
  }

  try {
    const prompt = `You are an expert video script writer. Analyze this ${platform} video script and create an improved, engaging version optimized for short-form content.

Original Script:
${originalScript}

${videoMetadata ? `Video Context: ${JSON.stringify(videoMetadata)}` : ""}

Create a new script that:
1. Maintains the core message and key points
2. Uses hook-driven opening (first 3 seconds must grab attention)
3. Has clear structure: Hook → Value → CTA
4. Uses conversational, direct language
5. Optimized for ${platform} audience
6. Length: 30-90 seconds when spoken
7. Include suggestions for visual cues in [brackets]

Return ONLY the new script, no explanations.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        {
          role: "system",
          content: "You are an expert video script writer specializing in viral short-form content."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.8,
      max_tokens: 1000,
    });

    const generatedScript = completion.choices[0]?.message?.content || "";

    // Use Grok for additional analysis if available
    let grokInsights = null;
    if (process.env.GROK_API_KEY) {
      try {
        const grokResponse = await fetch("https://api.x.ai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.GROK_API_KEY}`,
          },
          body: JSON.stringify({
            messages: [
              {
                role: "system",
                content: "You are Grok, analyzing viral video content trends."
              },
              {
                role: "user",
                content: `Analyze this script for viral potential and suggest 3 key improvements:\n\n${generatedScript}`
              }
            ],
            model: "grok-beta",
            temperature: 0.7,
          }),
        });

        if (grokResponse.ok) {
          const grokData = await grokResponse.json();
          grokInsights = grokData.choices[0]?.message?.content;
        }
      } catch (error) {
        console.error("Grok API error:", error);
        // Continue without Grok insights
      }
    }

    return res.status(200).json({
      generatedScript,
      grokInsights,
      model: "gpt-4-turbo-preview",
    });
  } catch (error) {
    console.error("Script analysis error:", error);
    return res.status(500).json({
      error: "Failed to analyze script",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
}