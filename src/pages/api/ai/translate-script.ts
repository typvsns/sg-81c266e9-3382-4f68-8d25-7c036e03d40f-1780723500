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

  try {
    const { script, targetLanguage } = req.body;

    if (!script || !targetLanguage) {
      return res.status(400).json({ error: "Script and target language are required" });
    }

    console.log(`🌍 Translating script to ${targetLanguage}...`);

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert translator specializing in video scripts and content localization. Your translations must:

1. **Maintain Context & Nuance**: Preserve the original meaning, tone, emotional impact, and cultural context
2. **Handle Slang & Idioms**: Adapt colloquialisms, idioms, and slang to equivalent expressions in the target language
3. **Preserve Format**: Keep the same structure, paragraph breaks, and formatting as the original
4. **Natural Flow**: Ensure the translation sounds natural and native to speakers of the target language
5. **Cultural Adaptation**: Adjust cultural references where necessary to resonate with the target audience
6. **Maintain Voice**: Keep the same narrative voice, personality, and style as the original

Translate the following script to ${targetLanguage}. Return ONLY the translated script text, no additional commentary or explanations.`
        },
        {
          role: "user",
          content: script
        }
      ],
      temperature: 0.7,
      max_tokens: 4000,
    });

    const translatedScript = completion.choices[0]?.message?.content?.trim();

    if (!translatedScript) {
      throw new Error("Failed to generate translation");
    }

    console.log("✅ Translation completed successfully");

    return res.status(200).json({
      success: true,
      translatedScript,
      targetLanguage,
    });

  } catch (error: any) {
    console.error("❌ Translation error:", error);
    return res.status(500).json({ 
      error: "Failed to translate script",
      details: error.message 
    });
  }
}