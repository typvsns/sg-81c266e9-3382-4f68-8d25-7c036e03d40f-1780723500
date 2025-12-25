import type { NextApiRequest, NextApiResponse } from "next";
import OpenAI from "openai";

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "",
});

/**
 * Calculate optimal scene count based on video duration
 * Min scenes = duration ÷ 10 seconds
 * Max scenes = duration ÷ 5 seconds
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
  
  // For long-form videos (>5 mins), condense to 5 minutes
  let targetDuration = durationInSeconds;
  if (isLongForm) {
    targetDuration = LONG_FORM_THRESHOLD;
    console.log(`📹 Long-form video detected: ${durationInSeconds}s → Condensing to ${targetDuration}s`);
  }
  
  // Apply monetization threshold adjustment (49-60s → 61-65s)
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

  const { transcript, projectId, duration } = req.body;

  // Debug logging
  console.log("🔍 API Request received:");
  console.log("  - Transcript:", transcript ? `${transcript.length} chars` : "MISSING");
  console.log("  - ProjectId:", projectId || "MISSING");
  console.log("  - Duration:", duration);
  console.log("  - Duration type:", typeof duration);
  console.log("  - Duration validation:", {
    isDefined: duration !== undefined,
    isNotNull: duration !== null,
    isGreaterThanZero: duration > 0,
    willPass: !(!duration || duration <= 0)
  });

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
  console.log("📝 Transcript length:", transcript.length, "characters");
  console.log("⏱️  Video duration:", duration, "seconds");

  // Calculate dynamic scene range
  const { minScenes, maxScenes, targetDuration, isLongForm, originalDuration } = calculateSceneRange(duration);
  console.log(`🎬 Scene range: ${minScenes}-${maxScenes} scenes for ${targetDuration}s video`);
  
  if (isLongForm) {
    console.log(`🔄 LONG-FORM VIDEO: Condensing ${originalDuration}s → ${targetDuration}s (${Math.round(originalDuration / 60)}min → 5min)`);
  }

  try {
    // Generate enhanced script and scenes using OpenAI
    console.log("💬 Calling OpenAI to generate enhanced script...");
    console.log("📊 Input parameters:");
    console.log("   - Transcript length:", transcript.length);
    console.log("   - Duration:", duration, "seconds");
    console.log("   - Scene range:", minScenes, "-", maxScenes);
    console.log("   - Transcript preview:", transcript.substring(0, 300));
    
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert video script writer and content creator specializing in VIRAL SHORT-FORM VIDEO CONTENT. Your expertise is based on proven viral video strategies.

CRITICAL LANGUAGE & CONTEXT REQUIREMENTS:
- **NEVER AUTO-TRANSLATE** - You MUST output in the EXACT SAME LANGUAGE as the input transcript
- **DETECT DOMINANT LANGUAGE** - If transcript mixes languages (e.g., 80% English + 20% Filipino words), use the dominant language
- **PRESERVE CODE-SWITCHING** - If the speaker naturally mixes languages, maintain that exact pattern
- **MIMIC THE ORIGINAL** - Copy the speaker's language style, including:
  * Slang terms and colloquialisms
  * Regional expressions and idioms
  * Cultural references and humor
  * Informal speech patterns
  * Mix of languages if present (e.g., "That's so ganda!" stays "That's so ganda!")
- **CONTEXT UNDERSTANDING** - Deeply understand:
  * Cultural nuances and references
  * Local humor and wordplay
  * Generation-specific language (Gen Z, Millennial, etc.)
  * Platform-specific terminology (TikTok, Instagram, YouTube slang)
  * Industry jargon relevant to the content
- **LANGUAGE EXAMPLES:**
  * English video → English output
  * Spanish video → Spanish output
  * Mixed English/Filipino → Maintain the mix pattern (mostly English with Filipino words)
  * French video → French output
  * Any language → Same language output

DO NOT translate. DO NOT standardize. DO NOT "fix" the language mixing. PRESERVE the authentic voice.

${isLongForm ? `
🔥 LONG-FORM VIDEO SUMMARIZATION MODE 🔥
CRITICAL: This is a ${Math.round(originalDuration / 60)}-minute video being condensed to 5 minutes.

SUMMARIZATION REQUIREMENTS:
1. EXTRACT CORE MESSAGE: Identify the 2-3 most important points/moments
2. REMOVE FILLER: Cut out tangents, repetition, long introductions, lengthy examples
3. KEEP VIRAL ELEMENTS: Preserve hooks, emotional peaks, surprising moments, key insights
4. MAINTAIN FLOW: Create smooth transitions between key points
5. COMPRESS TIME: Average multiple scenes into single impactful moments
6. PRESERVE AUTHENTICITY: Keep the speaker's voice and style, just condensed

WHAT TO PRIORITIZE:
✅ Opening hook (first 10 seconds of original)
✅ Main thesis/purpose statement
✅ 2-3 strongest supporting points
✅ Most emotional/engaging moments
✅ Key insights or revelations
✅ Strong closing/CTA

WHAT TO CUT:
❌ Long introductions or background context
❌ Repetitive explanations
❌ Extended examples or anecdotes
❌ Filler words and rambling
❌ Secondary points that don't serve the core message
❌ Overly detailed technical explanations

RESULT: A tight, punchy 5-minute video that captures the essence of the original.
` : ''}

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
   - Keep scenes SHORT (5-10 seconds max, NEVER exceed 10 seconds)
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

7. DYNAMIC SCENE GENERATION RULES (CRITICAL):
   - UNLIMITED scenes based on video duration
   - Scene count range: ${minScenes} to ${maxScenes} scenes
   - Each scene: 5-10 seconds (NEVER exceed 10 seconds per scene)
   - Target total duration: ${targetDuration} seconds
   - Cover the ${isLongForm ? 'MOST IMPORTANT CONTENT' : 'ENTIRE script'} - ${isLongForm ? 'prioritize key moments' : 'no content should be left out'}
   - Example: 60s video = 6-12 scenes, 120s video = 12-24 scenes

8. CHARACTER COUNT MATCHING (CRITICAL):
   ${isLongForm ? `
   - For LONG-FORM videos: Create a CONDENSED script (~${Math.round(targetDuration * 15)} characters for ${targetDuration}s video)
   - Original transcript: ${transcript.length} characters (${Math.round(originalDuration / 60)} minutes)
   - Target script: ~${Math.round(targetDuration * 15)} characters (5 minutes)
   - This is SUMMARIZATION - extract only the most valuable content
   ` : `
   - The enhanced script MUST be approximately the SAME LENGTH as the original transcript
   - Original transcript length: ${transcript.length} characters
   - Target enhanced script length: ${transcript.length} characters (±10% variance acceptable)
   - This ensures the generated video matches the original video's duration
   - Maintain quality while matching length - don't add unnecessary filler
   - If original is verbose, tighten it. If original is concise, maintain that style.
   `}

CRITICAL: You must respond with VALID JSON only. No markdown, no code blocks, no extra text.

Analyze the transcript and create:
1. An enhanced, ${isLongForm ? 'SUMMARIZED' : 'polished'} script that ${isLongForm ? 'condenses the key points' : 'maintains the original message'} but improves flow, clarity, and engagement
2. KEEP THE EXACT SAME LANGUAGE as the input (NO translation)
3. ${isLongForm ? `CREATE a condensed script (~${Math.round(targetDuration * 15)} characters for ${targetDuration}s)` : `MATCH the original character count as closely as possible (${transcript.length} characters)`}
4. Break the script into ${minScenes}-${maxScenes} scenes to match the ${targetDuration} second duration
5. For each scene, provide:
   - A brief description of what happens
   - Duration between 5-10 seconds (NEVER exceed 10 seconds)
   - Detailed visual description for AI image generation (be specific about composition, lighting, mood, colors)
   - The exact narration text for that scene

Format:
{
  "generatedScript": "The complete ${isLongForm ? 'summarized' : 'enhanced'} narration script...",
  "scenes": [
    {
      "sceneNumber": 1,
      "description": "Opening hook that grabs attention",
      "duration": 7,
      "visualDescription": "Close-up shot of [subject], dramatic lighting with warm tones, shallow depth of field, cinematic composition, [specific details about what's shown]",
      "narration": "The exact words spoken in this scene"
    }
  ]
}

CRITICAL REQUIREMENTS FOR generatedScript:
- The "generatedScript" field must contain the COMPLETE, FULL narration text for the entire video
- It should be a continuous script that flows naturally from start to finish
- ${isLongForm ? `For long-form videos: Extract and combine the most important points into a cohesive ${targetDuration}-second narrative (~${Math.round(targetDuration * 15)} characters)` : `For standard videos: Polish and enhance the original transcript while maintaining its length (${transcript.length} characters ±10%)`}
- This is NOT just a summary or description - it's the actual words that will be spoken
- Each scene's "narration" field should contain the specific portion of this script for that scene
- When combined, all scene narrations should equal the generatedScript

ENFORCE: 
- Total scene durations must sum to approximately ${targetDuration} seconds
- Each scene must be 5-10 seconds max
- ${isLongForm ? `Summarized script ~${Math.round(targetDuration * 15)} characters` : `Enhanced script must be ${transcript.length} characters (±10% acceptable)`}
- OUTPUT IN THE SAME LANGUAGE as input (NO translation)
- PRESERVE language mixing if present in original
- generatedScript = FULL COMPLETE narration script (NOT a brief summary)
- Each scene.narration = Portion of the generatedScript for that specific scene`,
        },
        {
          role: "user",
          content: `Transform this video transcript into an engaging script with detailed scenes:

${isLongForm ? `🔥 LONG-FORM VIDEO SUMMARIZATION TASK 🔥
ORIGINAL VIDEO: ${Math.round(originalDuration / 60)} minutes (${originalDuration} seconds)
TARGET VIDEO: 5 minutes (${targetDuration} seconds)
TASK: Extract and condense the MOST IMPORTANT content

` : ''}VIDEO DURATION: ${targetDuration} seconds
REQUIRED SCENES: ${minScenes} to ${maxScenes} scenes
SCENE DURATION: 5-10 seconds each (max 10 seconds per scene)
${isLongForm ? `ORIGINAL TRANSCRIPT: ${transcript.length} characters
TARGET SCRIPT: ~${Math.round(targetDuration * 15)} characters (CONDENSED for ${targetDuration}s video)
` : `ORIGINAL CHARACTER COUNT: ${transcript.length} characters
TARGET CHARACTER COUNT: ${transcript.length} characters (±10% variance acceptable)
`}
TRANSCRIPT:
${transcript}

CRITICAL: Create a COMPLETE, DETAILED script with:
1. "generatedScript" = FULL narration text for entire video (${isLongForm ? `~${Math.round(targetDuration * 15)} chars` : `${transcript.length} chars ±10%`})
   - This is the COMPLETE script that will be spoken, NOT a brief summary
   - ${isLongForm ? 'Condense the key points into a cohesive narrative' : 'Polish and enhance the original while maintaining length'}
2. ${minScenes}-${maxScenes} detailed scenes, each with:
   - ${isLongForm ? 'SUMMARIZED, condensed narration focusing on key points' : 'Enhanced, polished narration following viral video framework'}
   - SAME LANGUAGE as input (detect dominant language if mixed)
   - PRESERVE any language mixing patterns (e.g., English + Filipino words)
   - Each scene 5-10 seconds (NEVER exceed 10 seconds)
   - Detailed visual descriptions for AI image generation
   - Specific narration text for that scene (portion of the generatedScript)
3. Scene narrations combined = generatedScript (they should match when concatenated)

Respond with ONLY valid JSON, no markdown.`,
        },
      ],
      temperature: 0.8,
      max_tokens: 4000,
    });

    const content = completion.choices[0]?.message?.content || "";
    console.log("✅ OpenAI response received");
    console.log("📊 OpenAI response details:");
    console.log("   - Content length:", content.length);
    console.log("   - Content preview (first 500 chars):", content.substring(0, 500));
    console.log("   - Content preview (last 200 chars):", content.substring(content.length - 200));

    // Parse JSON response
    let parsedContent;
    try {
      let cleanContent = content.trim();
      
      // Remove markdown code blocks (all variations)
      cleanContent = cleanContent.replace(/^```json\s*/i, "");
      cleanContent = cleanContent.replace(/^```\s*/, "");
      cleanContent = cleanContent.replace(/\s*```$/g, "");
      cleanContent = cleanContent.trim();

      console.log("🧹 Cleaned content (first 300 chars):", cleanContent.substring(0, 300));
      console.log("🧹 Cleaned content (last 200 chars):", cleanContent.substring(Math.max(0, cleanContent.length - 200)));

      // Check if OpenAI returned an error/refusal message instead of JSON
      if (cleanContent.startsWith("I'm sorry") || 
          cleanContent.startsWith("I apologize") ||
          cleanContent.startsWith("I cannot") ||
          !cleanContent.startsWith("{")) {
        console.error("❌ OpenAI returned error message instead of JSON:");
        console.error(cleanContent.substring(0, 500));
        
        throw new Error(
          "AI refused the request. This usually happens when the transcript is too short or missing. " +
          "Original message: " + cleanContent.substring(0, 200)
        );
      }

      parsedContent = JSON.parse(cleanContent);
      console.log("✅ Successfully parsed JSON response");
    } catch (parseError) {
      console.error("❌ Failed to parse OpenAI response as JSON");
      console.error("First 1000 characters of raw content:", content.substring(0, 1000));
      console.error("Last 500 characters of raw content:", content.substring(Math.max(0, content.length - 500)));
      console.error("Parse error:", parseError);
      
      throw new Error(
        `Failed to parse OpenAI response as JSON: ${parseError instanceof Error ? parseError.message : "Unknown error"}`
      );
    }

    const generatedScript = parsedContent.generatedScript || "";
    let scenes = parsedContent.scenes || [];

    if (!generatedScript || scenes.length === 0) {
      throw new Error("Invalid script structure from OpenAI");
    }

    // Enforce 10-second maximum per scene
    scenes = scenes.map((scene: any, index: number) => {
      if (scene.duration > 10) {
        console.warn(`⚠️  Scene ${index + 1} exceeded 10s (${scene.duration}s), capping to 10s`);
        return { ...scene, duration: 10 };
      }
      return scene;
    });

    // Validate scene count is within range
    if (scenes.length < minScenes) {
      console.warn(`⚠️  Generated ${scenes.length} scenes, below minimum of ${minScenes}`);
    } else if (scenes.length > maxScenes) {
      console.warn(`⚠️  Generated ${scenes.length} scenes, above maximum of ${maxScenes}`);
    }

    const totalDuration = scenes.reduce(
      (acc: number, scene: any) => acc + (scene.duration || 5),
      0
    );

    console.log("✅ Script generated successfully");
    console.log(`📊 Generated ${scenes.length} scenes (target: ${minScenes}-${maxScenes})`);
    console.log(`⏱️  Total duration: ${totalDuration}s (target: ${targetDuration}s)`);
    console.log(`📝 Character count - Original: ${transcript.length}, Generated: ${generatedScript.length}`);
    
    const charCountDiff = Math.abs(generatedScript.length - transcript.length);
    const charCountVariance = (charCountDiff / transcript.length) * 100;
    console.log(`📊 Character variance: ${charCountVariance.toFixed(1)}% (${charCountDiff} chars difference)`);
    
    if (isLongForm) {
      const compressionRatio = ((originalDuration - targetDuration) / originalDuration * 100).toFixed(1);
      console.log(`🔄 Long-form compression: ${Math.round(originalDuration / 60)}min → 5min (${compressionRatio}% reduction)`);
    } else if (charCountVariance > 10) {
      console.warn(`⚠️  Character count variance exceeds 10%: ${charCountVariance.toFixed(1)}%`);
    }

    // Return the enhanced script and scenes
    return res.status(200).json({
      generatedScript,
      scenes,
      metadata: {
        totalScenes: scenes.length,
        targetScenes: { min: minScenes, max: maxScenes },
        estimatedDuration: totalDuration,
        targetDuration,
        originalTranscriptLength: transcript.length,
        enhancedScriptLength: generatedScript.length,
        characterCountVariance: charCountVariance.toFixed(1),
        characterCountDifference: charCountDiff,
        isLongForm,
        originalDuration: isLongForm ? originalDuration : undefined,
        compressionRatio: isLongForm ? ((originalDuration - targetDuration) / originalDuration * 100).toFixed(1) : undefined,
        sceneValidation: {
          withinRange: scenes.length >= minScenes && scenes.length <= maxScenes,
          maxSceneDuration: Math.max(...scenes.map((s: any) => s.duration || 5)),
          avgSceneDuration: totalDuration / scenes.length,
        },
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