import type { NextApiRequest, NextApiResponse } from "next";
import OpenAI from "openai";

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "",
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { transcript, projectId } = req.body;

  if (!transcript || !transcript.trim()) {
    return res.status(400).json({ error: "Transcript is required" });
  }

  console.log("🤖 Starting AI script analysis...");
  console.log("📝 Transcript length:", transcript.length, "characters");

  try {
    // Generate enhanced script and scenes using OpenAI
    console.log("💬 Calling OpenAI to generate enhanced script...");
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert video script writer and content creator specializing in VIRAL SHORT-FORM VIDEO CONTENT. Your expertise is based on proven viral video strategies.

VIRAL VIDEO FRAMEWORK (from ClipPost Strategy Guide):

1. HOOK MASTERY (First 3 seconds):
   - Pattern interrupt: Start with unexpected statement, question, or visual
   - Create curiosity gap that MUST be filled
   - Use power words: "Secret", "Mistake", "Truth", "Never", "Always"
   - Examples: "Stop doing this NOW...", "Nobody tells you about...", "The truth about..."

2. STORY ARC STRUCTURE:
   - Setup (Hook): Grab attention, establish problem/curiosity
   - Conflict: Build tension, show struggle or revelation
   - Resolution: Deliver payoff, provide value or insight
   - CTA: Clear next step or engagement prompt

3. PACING & RETENTION:
   - Keep scenes SHORT (3-5 seconds max)
   - Change visuals frequently to maintain attention
   - Use pattern breaks every 10-15 seconds
   - Build momentum - each scene should intensify

4. EMOTIONAL TRIGGERS:
   - Curiosity: "What most people don't know..."
   - FOMO: "While everyone else is..."
   - Controversy: "Why experts are wrong about..."
   - Surprise: "This changes everything..."
   - Relatability: "We've all experienced..."

5. VISUAL STORYTELLING:
   - Describe SPECIFIC, engaging visuals
   - Use dynamic compositions (close-ups, dramatic angles)
   - Include movement and energy in descriptions
   - Create visual metaphors that reinforce message

6. SCRIPT OPTIMIZATION:
   - Short, punchy sentences
   - Conversational tone (talk TO viewer, not AT them)
   - Use "you" language extensively
   - Remove filler words and fluff
   - Every word must serve the story

7. SCENE REQUIREMENTS:
   - 5-8 scenes total (for 30-60 second videos)
   - Each scene: 3-5 seconds duration
   - Each scene needs: clear visual description + exact narration
   - Visual descriptions must be detailed for AI image generation

CRITICAL: You must respond with VALID JSON only. No markdown, no code blocks, no extra text.

Analyze the transcript and create:
1. An enhanced, polished script that maintains the original message but improves flow, clarity, and engagement
2. Break the script into 5-8 scenes, each 3-5 seconds long
3. For each scene, provide:
   - A brief description of what happens
   - Detailed visual description for AI image generation (be specific about composition, lighting, mood, colors)
   - The exact narration text for that scene

Format:
{
  "generatedScript": "The complete enhanced narration script...",
  "scenes": [
    {
      "sceneNumber": 1,
      "description": "Opening hook that grabs attention",
      "duration": 3,
      "visualDescription": "Close-up shot of [subject], dramatic lighting with warm tones, shallow depth of field, cinematic composition, [specific details about what's shown]",
      "narration": "The exact words spoken in this scene"
    }
  ]
}

Make it engaging, viral-worthy, and optimized for short-form video content using the framework above.`,
        },
        {
          role: "user",
          content: `Transform this video transcript into an engaging script with detailed scenes:

${transcript}

Create 5-8 scenes (3-5 seconds each) with:
- Enhanced, polished narration following viral video framework
- Detailed visual descriptions for AI image generation
- Clear scene breakdowns with hooks, story arc, and pacing

Respond with ONLY valid JSON, no markdown.`,
        },
      ],
      temperature: 0.8,
      max_tokens: 2500,
    });

    const content = completion.choices[0]?.message?.content || "";
    console.log("✅ OpenAI response received");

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
      console.error("❌ JSON parse error:", parseError);
      console.log("Raw OpenAI content:", content.substring(0, 500));
      throw new Error("Failed to parse OpenAI response as JSON");
    }

    const generatedScript = parsedContent.generatedScript || "";
    const scenes = parsedContent.scenes || [];

    if (!generatedScript || scenes.length === 0) {
      throw new Error("Invalid script structure from OpenAI");
    }

    console.log("✅ Script generated successfully");
    console.log("📊 Generated", scenes.length, "scenes");

    // Return the enhanced script and scenes
    return res.status(200).json({
      generatedScript,
      scenes,
      metadata: {
        totalScenes: scenes.length,
        estimatedDuration: scenes.reduce(
          (acc: number, scene: any) => acc + (scene.duration || 3),
          0
        ),
        originalTranscriptLength: transcript.length,
        enhancedScriptLength: generatedScript.length,
      },
    });
  } catch (error) {
    console.error("❌ Script generation failed:", error);
    return res.status(500).json({
      error: "Failed to generate script",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}