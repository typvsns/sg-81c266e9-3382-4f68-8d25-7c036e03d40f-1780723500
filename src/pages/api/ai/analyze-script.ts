import type { NextApiRequest, NextApiResponse } from "next";
import OpenAI from "openai";
import fs from "fs";
import path from "path";

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "",
});

// Word count targets by duration
const DURATION_WORD_COUNTS: Record<number, number> = {
  30: 80,
  45: 120,
  60: 165,
  90: 245,
  180: 490,
  300: 810,
};

/**
 * Calculate optimal scene range based on video duration
 */
function calculateSceneRange(durationInSeconds: number): {
  minScenes: number;
  maxScenes: number;
  targetDuration: number;
  isLongForm: boolean;
  originalDuration: number;
} {
  const originalDuration = durationInSeconds;
  const LONG_FORM_THRESHOLD = 300; // 5 minutes
  const isLongForm = durationInSeconds > LONG_FORM_THRESHOLD;
  
  let targetDuration = durationInSeconds;
  if (isLongForm) {
    targetDuration = LONG_FORM_THRESHOLD;
    console.log(`📹 Long-form video detected: ${durationInSeconds}s → Condensing to ${targetDuration}s`);
  }
  
  if (targetDuration >= 49 && targetDuration <= 60) {
    targetDuration = Math.min(65, targetDuration + 5);
    console.log(`📈 Monetization threshold detected: ${targetDuration}s`);
  }

  const minScenes = Math.ceil(targetDuration / 10);
  const maxScenes = Math.floor(targetDuration / 5);

  return {
    minScenes,
    maxScenes,
    targetDuration,
    isLongForm,
    originalDuration,
  };
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { 
      transcript, 
      projectId, 
      duration,
      videoType = "fun-facts",
      videoTone = "friendly",
      contentInstructions = ""
    } = req.body;

    if (!transcript || !transcript.trim()) {
      return res.status(400).json({ error: "Transcript is required" });
    }

    if (!duration || duration <= 0) {
      console.error("❌ Duration validation failed:", {
        received: duration,
        type: typeof duration,
        isFalsy: !duration,
        isZeroOrNegative: duration <= 0
      });
      return res.status(400).json({ error: "Valid duration is required" });
    }

    console.log("🤖 Starting AI script analysis...");
    console.log("📊 Parameters:", {
      transcriptLength: transcript.length,
      projectId,
      duration,
      videoType,
      videoTone,
      hasContentInstructions: !!contentInstructions
    });

    // Calculate target word count
    const targetWordCount = DURATION_WORD_COUNTS[duration] || 165;
    console.log(`🎯 Target word count for ${duration}s video: ${targetWordCount} words`);

    // Read PDF files from public folder
    const hooksPath = path.join(process.cwd(), "public", "600_Plus_Hooks.pdf");
    const guidePath = path.join(process.cwd(), "public", "Viral_Video_Creation_Guide.pdf");

    let hooksContent = "";
    let guideContent = "";

    try {
      console.log("📚 Reading viral content guides...");
      
      // Check if files exist
      if (fs.existsSync(hooksPath)) {
        hooksContent = "600+ Viral Hooks Database - Available for analysis. Select the 6 most relevant hooks that match the original script's topic, theme, and content.";
        console.log("✅ 600_Plus_Hooks.pdf found");
      } else {
        console.warn("⚠️ 600_Plus_Hooks.pdf not found");
      }

      if (fs.existsSync(guidePath)) {
        guideContent = "Viral Video Creation Guide - Follow proven viral video structure: Hook (0-3s) → Setup (3-10s) → Content (middle) → Payoff (last 5-10s)";
        console.log("✅ Viral_Video_Creation_Guide.pdf found");
      } else {
        console.warn("⚠️ Viral_Video_Creation_Guide.pdf not found");
      }
    } catch (error) {
      console.error("⚠️ Could not read PDF files, continuing without them:", error);
    }

    // Calculate dynamic scene range
    const { minScenes, maxScenes, targetDuration, isLongForm, originalDuration } = calculateSceneRange(duration);
    console.log(`🎬 Scene range: ${minScenes}-${maxScenes} scenes for ${targetDuration}s video`);
    
    if (isLongForm) {
      console.log(`🔄 LONG-FORM VIDEO: Condensing ${originalDuration}s → ${targetDuration}s (${Math.round(originalDuration / 60)}min → 5min)`);
    }

    try {
      // Generate hooks and scripts with OpenAI
      console.log("🤖 Calling OpenAI to generate tailored hooks and scripts...");
      
      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an expert viral video script writer specializing in short-form content for TikTok, Instagram Reels, and YouTube Shorts.

CRITICAL REQUIREMENTS:
1. Analyze the original script deeply - understand its core message, topic, and unique angles
2. Reference the 600+ viral hooks database to select the 6 BEST hooks that match this specific content
3. Generate 6 COMPLETE scripts optimized for maximum virality
4. Script #1 MUST be the absolute BEST viral script - highest engagement potential
5. Scripts #2-6 should be strong alternatives with different approaches
6. ALL scripts must be EXACTLY ${targetWordCount} words (±5 words tolerance)
7. Primary tone: ${videoTone} (but allow slight variations for different approaches)
8. Video type focus: ${videoType}
9. User instructions: ${contentInstructions || "None provided - use your best judgment"}
10. Follow Viral Video Creation Guide principles

TONE DEFINITIONS:
- friendly: Warm, conversational, approachable, relatable
- interesting: Engaging, curiosity-driven, fact-based, intriguing
- formal: Professional, authoritative, structured, credible
- educational: Teaching-focused, clear explanations, informative
- funny: Humorous, entertaining, light-hearted, playful
- inspirational: Motivating, uplifting, empowering, encouraging
- scary: Dark, suspenseful, horror-themed, eerie

VIDEO TYPE FOCUS AREAS:
- history: Historical facts, events, figures, timelines
- art: Artistic concepts, techniques, artists, movements
- science: Scientific facts, discoveries, experiments, theories
- fun-facts: Interesting trivia, surprising information, mind-blowing details
- motivational: Success stories, motivation, mindset, personal growth
- how-to: Step-by-step instructions, tutorials, practical guides
- travel: Destinations, culture, experiences, hidden gems
- life-hacks: Practical tips, shortcuts, solutions, clever tricks
- fitness: Exercise, health, wellness, training techniques
- fantasy: Mythical, magical, imaginative content, storytelling
- cooking: Recipes, techniques, food culture, culinary secrets

VIRAL HOOKS PRINCIPLES (from 600+ hooks database):
- Start with a bold statement or question that stops the scroll
- Create curiosity gap that demands resolution
- Promise valuable, unique, or surprising information
- Use pattern interrupts and unexpected angles
- Speak directly to the viewer's interests
- Create urgency or FOMO (Fear of Missing Out)
- Make it personal and relatable

SCRIPT STRUCTURE (Viral Video Creation Guide):
1. HOOK (0-3 seconds): Grab attention immediately - stop the scroll
2. SETUP (3-10 seconds): Build context and amplify curiosity
3. CONTENT (middle section): Deliver value, tell story, educate, entertain
4. PAYOFF (last 5-10 seconds): Deliver on promise, strong call-to-action

SCRIPT VARIATION APPROACHES:
- Script #1: BEST VIRAL - Maximum engagement, perfect hook-to-payoff flow
- Script #2: Story-driven narrative approach
- Script #3: Educational deep-dive with clear explanations
- Script #4: Conversational and casual tone
- Script #5: Bold and provocative angle
- Script #6: Mystery/curiosity-based reveal structure

Return a JSON object with this EXACT structure:
{
  "hookOptions": [
    "Hook 1 - perfectly tailored to script topic...",
    "Hook 2 - alternative angle...",
    "Hook 3 - curiosity-driven...",
    "Hook 4 - bold statement...",
    "Hook 5 - question-based...",
    "Hook 6 - pattern interrupt..."
  ],
  "scriptOptions": [
    {
      "id": "script1",
      "content": "COMPLETE BEST VIRAL SCRIPT - Full ${targetWordCount} word script with hook, setup, content, and payoff...",
      "wordCount": ${targetWordCount},
      "readTime": ${duration},
      "approach": "Best viral approach - maximum engagement potential with proven hook-to-payoff structure"
    },
    {
      "id": "script2",
      "content": "COMPLETE ALTERNATIVE SCRIPT 2 - Full ${targetWordCount} word story-driven narrative...",
      "wordCount": ${targetWordCount},
      "readTime": ${duration},
      "approach": "Story-driven narrative approach with emotional connection"
    },
    {
      "id": "script3",
      "content": "COMPLETE ALTERNATIVE SCRIPT 3 - Full ${targetWordCount} word educational deep-dive...",
      "wordCount": ${targetWordCount},
      "readTime": ${duration},
      "approach": "Educational approach with clear explanations and value delivery"
    },
    {
      "id": "script4",
      "content": "COMPLETE ALTERNATIVE SCRIPT 4 - Full ${targetWordCount} word conversational version...",
      "wordCount": ${targetWordCount},
      "readTime": ${duration},
      "approach": "Conversational and casual tone for relatability"
    },
    {
      "id": "script5",
      "content": "COMPLETE ALTERNATIVE SCRIPT 5 - Full ${targetWordCount} word bold angle...",
      "wordCount": ${targetWordCount},
      "readTime": ${duration},
      "approach": "Bold and provocative angle to stand out"
    },
    {
      "id": "script6",
      "content": "COMPLETE ALTERNATIVE SCRIPT 6 - Full ${targetWordCount} word mystery reveal...",
      "wordCount": ${targetWordCount},
      "readTime": ${duration},
      "approach": "Mystery and curiosity-based reveal structure"
    }
  ]
}

IMPORTANT: Each script must be COMPLETE and READY TO USE - ${targetWordCount} words exactly.`
          },
          {
            role: "user",
            content: `Original Script to Analyze and Rewrite:

${transcript}

User Configuration:
- Target Duration: ${duration} seconds (${targetWordCount} words)
- Video Type: ${videoType}
- Tone: ${videoTone}
${contentInstructions ? `- Special Instructions: ${contentInstructions}` : ""}

${hooksContent ? `\n${hooksContent}` : ""}
${guideContent ? `\n${guideContent}` : ""}

Generate 6 perfectly tailored hooks from the 600+ database that match this script's topic, and 6 COMPLETE viral scripts (${targetWordCount} words each) optimized for ${videoTone} tone and ${videoType} content type.

Remember: Script #1 must be the ABSOLUTE BEST viral script possible. Scripts #2-6 should be strong alternatives with different approaches.`
          }
        ],
        temperature: 0.9,
        max_tokens: 6000,
      });

      const responseText = completion.choices[0]?.message?.content;
      if (!responseText) {
        throw new Error("No response from OpenAI");
      }

      console.log("✅ OpenAI response received");
      
      // Parse the JSON response
      let parsedResponse;
      try {
        // Extract JSON from markdown code blocks if present
        const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/) || responseText.match(/```\n([\s\S]*?)\n```/);
        const jsonText = jsonMatch ? jsonMatch[1] : responseText;
        parsedResponse = JSON.parse(jsonText);
      } catch (parseError) {
        console.error("❌ Failed to parse OpenAI response:", parseError);
        console.log("Raw response:", responseText);
        throw new Error("Failed to parse AI response");
      }

      console.log("✅ Response parsed successfully");
      console.log("📊 Generated:", {
        hookCount: parsedResponse.hookOptions?.length || 0,
        scriptCount: parsedResponse.scriptOptions?.length || 0,
        script1WordCount: parsedResponse.scriptOptions?.[0]?.wordCount || 0
      });

      // Validate that we got complete scripts
      if (!parsedResponse.scriptOptions || parsedResponse.scriptOptions.length < 6) {
        throw new Error("Incomplete script generation - expected 6 complete scripts");
      }

      // Return the hooks and complete scripts
      return res.status(200).json({
        success: true,
        hookOptions: parsedResponse.hookOptions || [],
        scriptOptions: parsedResponse.scriptOptions || [],
        generatedScript: parsedResponse.scriptOptions?.[0]?.content || transcript,
        scenes: [], // Will be generated later when user selects final script
        metadata: {
          targetWordCount,
          duration,
          videoType,
          videoTone,
          isLongForm,
          originalDuration: isLongForm ? originalDuration : duration,
          compressionRatio: isLongForm ? Math.round(((originalDuration - targetDuration) / originalDuration) * 100) : 0
        }
      });
    } catch (error) {
      console.error("❌ Script generation failed:", error);
      return res.status(500).json({
        error: "Failed to generate script",
        details: error instanceof Error ? error.message : "Unknown error",
      });
    }
  } catch (error) {
    console.error("❌ Script generation failed:", error);
    return res.status(500).json({
      error: "Failed to generate script",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}