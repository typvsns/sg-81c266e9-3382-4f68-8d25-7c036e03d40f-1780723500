import type { NextApiRequest, NextApiResponse } from "next";
import OpenAI from "openai";
import type { SceneDescription } from "@/types";

interface AnalyzeScriptRequest {
  originalScript: string;
  platform: "youtube" | "instagram" | "tiktok";
  videoMetadata?: {
    duration?: number;
    views?: number;
    likes?: number;
    [key: string]: unknown;
  };
}

interface AnalyzeScriptResponse {
  generatedScript: string;
  scenes: SceneDescription[];
  grokInsights: string;
  model: string;
}

// Intelligent duration target calculator
function calculateTargetDuration(originalDuration?: number): string {
  if (!originalDuration) {
    return "similar length to the original";
  }

  // Critical monetization threshold: 49-60 seconds → always go to 61+
  if (originalDuration >= 49 && originalDuration <= 60) {
    return "61-65 seconds (CRITICAL: Must exceed 60 seconds for monetization)";
  }

  // Short videos (≤48s) → match original length
  if (originalDuration <= 48) {
    return `${originalDuration - 2} to ${originalDuration + 2} seconds (match original short format)`;
  }

  // Long videos (≥70s) → match original length
  if (originalDuration >= 70) {
    return `${originalDuration - 5} to ${originalDuration + 5} seconds (match original long format)`;
  }

  // Default fallback
  return `around ${originalDuration} seconds`;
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
    let scenes: SceneDescription[] = [];
    let grokInsights = "";
    let model = "";

    const videoDuration = videoMetadata?.duration;
    const targetDuration = calculateTargetDuration(videoDuration);

    // Enhanced viral video creation guide (from PDF)
    const viralGuidePrinciples = `
VIRAL VIDEO SCRIPT PRINCIPLES (Apply to ALL scripts):

1. HOOK (First 3 Seconds - MANDATORY):
   - Start with pattern interrupt or bold statement
   - Create immediate curiosity or shock value
   - Use "you won't believe", "this changed everything", direct questions
   - NO slow intros or context-setting

2. EMOTIONAL STORYTELLING ARC:
   - Build tension progressively
   - Use "but then...", "here's the problem...", "this is where it gets crazy..."
   - Create emotional peaks and valleys
   - End with resolution or call-to-action

3. PACING & RETENTION:
   - Change scene/topic every 3-5 seconds
   - Use pattern interrupts: questions, pauses, tone shifts
   - Create "scroll stoppers" throughout
   - Build to climax, don't front-load everything

4. ENGAGEMENT TRIGGERS:
   - Ask questions directly to viewer
   - Use "you", "your", "imagine" language
   - Create suspense: "wait for it...", "but here's the twist..."
   - Controversial or polarizing angles (when appropriate)

5. PLATFORM OPTIMIZATION:
   - TikTok: Fast-paced, trendy, authentic, 21-60s sweet spot (MUST be 61+ for monetization if near 60s)
   - Instagram: Visually driven, aspirational, 15-60s (MUST be 61+ for monetization if near 60s)
   - YouTube: Detailed, value-driven, can be longer but maintain energy

6. CALL-TO-ACTION:
   - End with clear next step
   - "Follow for part 2", "Comment if you agree", "Save this for later"
   - Create FOMO or urgency

7. VIRALITY MULTIPLIERS:
   - Relatability: "We've all been there..."
   - Controversy: Challenge common beliefs
   - Utility: "Here's how to...", "3 ways to..."
   - Entertainment: Humor, drama, surprise twists
`;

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
                content: `You are an expert viral video content analyst specializing in ${platform} content. Analyze scripts for viral potential, engagement hooks, emotional triggers, and monetization optimization.`
              },
              {
                role: "user",
                content: `Analyze this ${platform} video script for viral potential and monetization optimization:

ORIGINAL VIDEO DURATION: ${videoDuration ? `${videoDuration} seconds` : "unknown"}
TARGET DURATION: ${targetDuration}

SCRIPT:
${originalScript.substring(0, 3000)}

Provide insights on:
1. Current viral elements and hooks
2. Emotional arc and storytelling strength
3. Engagement triggers present
4. Platform optimization for ${platform}
5. Monetization readiness (especially duration for ${platform})
6. Key improvements needed for maximum virality`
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

    // Use OpenAI to generate improved viral script AND scene descriptions
    if (openaiKey) {
      const openai = new OpenAI({ apiKey: openaiKey });

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are a world-class viral video script writer AND cinematographer specializing in ${platform} content. You create scripts that maximize engagement, retention, and monetization potential, along with detailed scene-by-scene visual descriptions.

${viralGuidePrinciples}

CRITICAL DURATION REQUIREMENTS:
- Original video duration: ${videoDuration ? `${videoDuration} seconds` : "unknown"}
- Target duration: ${targetDuration}
- If original is 49-60 seconds, the new script MUST be 61-65 seconds (monetization threshold)
- Match pacing and word count to hit target duration precisely
- Count approximate speaking time: ~150 words per minute average

SCENE BREAKDOWN REQUIREMENTS:
- Break the script into 5-8 distinct scenes (every 5-10 seconds)
- For each scene, provide detailed visual description
- Include camera angles, lighting, mood, and specific imagery
- Make visuals compelling and platform-appropriate
- Ensure visual continuity between scenes`
          },
          {
            role: "user",
            content: `Transform this ${platform} video script into a VIRAL, MONETIZATION-OPTIMIZED version WITH detailed scene descriptions.

ORIGINAL SCRIPT (${videoDuration ? `${videoDuration}s` : "unknown duration"}):
${originalScript}

${grokInsights ? `EXPERT ANALYSIS:\n${grokInsights}\n\n` : ""}

OUTPUT FORMAT (JSON):
{
  "script": "The complete voiceover script text...",
  "scenes": [
    {
      "sceneNumber": 1,
      "timestamp": "0:00-0:05",
      "duration": 5,
      "narration": "Text spoken during this scene",
      "visualDescription": "Detailed description of what's shown on screen",
      "imageStyle": "cinematic/vibrant/minimal/etc",
      "cameraAngle": "close-up/wide shot/aerial/etc",
      "lighting": "dramatic/bright/moody/etc",
      "mood": "exciting/mysterious/uplifting/etc"
    }
  ]
}

REQUIREMENTS:
1. ⚡ HOOK (0-3s): Start with an IMMEDIATE pattern interrupt or bold statement
2. 📈 EMOTIONAL ARC: Build tension, create peaks and valleys, deliver satisfying resolution
3. 🎯 ENGAGEMENT: Use direct "you" language, questions, suspense, calls-to-action
4. ⏱️ DURATION: ${targetDuration} - THIS IS CRITICAL FOR MONETIZATION
5. 🔥 VIRALITY: Incorporate relatability, controversy, utility, or entertainment value
6. 📱 ${platform.toUpperCase()} OPTIMIZATION: Fast-paced, trendy language, platform-specific style
7. 🎬 VISUAL STORYTELLING: Each scene should be visually distinct and compelling

Generate ONLY valid JSON with the script and detailed scene breakdowns.`
          }
        ],
        temperature: 0.85,
        max_tokens: 4000,
        response_format: { type: "json_object" }
      });

      const responseContent = completion.choices[0]?.message?.content || "{}";
      
      try {
        const parsed = JSON.parse(responseContent);
        generatedScript = parsed.script || originalScript;
        scenes = parsed.scenes || [];
      } catch (parseError) {
        console.error("Failed to parse AI response:", parseError);
        generatedScript = originalScript;
        scenes = [];
      }

      model = model ? `${model} + gpt-4o-mini` : "gpt-4o-mini";
    } else {
      // Fallback to basic transformation if only Grok is available
      generatedScript = originalScript;
      scenes = [];
      model = model || "none";
    }

    // Add metadata comment at the end (for debugging, not spoken)
    const metadata = `\n\n[Target: ${targetDuration}${videoDuration ? ` | Original: ${videoDuration}s` : ""}]`;
    
    return res.status(200).json({
      generatedScript: generatedScript + metadata,
      scenes,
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