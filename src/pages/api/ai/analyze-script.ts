import type { NextApiRequest, NextApiResponse } from "next";
import OpenAI from "openai";
import fs from "fs";
import path from "path";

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

type ScriptOption = {
  id: string;
  content: string;
  wordCount: number;
  readTime: number;
  approach: string;
  selectedHookIndex: number;
};

type AnalyzeResponse = {
  success: true;
  hookOptions: string[];
  scriptOptions: ScriptOption[];
  generatedScript: string;
  metadata: {
    targetWordCount: number;
    duration: number;
  };
};

type ErrorResponse = {
  error: string;
  details?: string;
};

function readTextFileIfExists(relPath: string): string {
  try {
    const p = path.join(process.cwd(), relPath);
    if (!fs.existsSync(p)) return "";
    const raw = fs.readFileSync(p, "utf8");
    return raw.trim();
  } catch {
    return "";
  }
}

function splitHooks(text: string): string[] {
  // Accept common formats:
  // - one hook per line
  // - numbered list
  // - blank lines between hooks
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.replace(/^\d+[\.\)]\s*/, "").trim())
    .filter(Boolean);

  // If the file is already clean, lines is enough.
  // If it is one big blob, fallback to splitting on blank lines.
  if (lines.length >= 50) return lines;

  const blocks = text
    .split(/\r?\n\r?\n+/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => b.replace(/^\d+[\.\)]\s*/, "").trim())
    .filter(Boolean);

  return blocks.length > lines.length ? blocks : lines;
}

function countWords(s: string): number {
  return (s || "").trim().split(/\s+/).filter(Boolean).length;
}

function unique(arr: string[]): string[] {
  const seen = new Set < string > ();
  const out: string[] = [];
  for (const v of arr) {
    const key = v.trim().toLowerCase();
    if (!key) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(v.trim());
  }
  return out;
}

function validateResult(
  hooks: string[],
  scripts: ScriptOption[],
  hookTemplates: string[]
): { ok: boolean; reason: string } {
  if (!Array.isArray(hooks) || hooks.length !== 6) {
    return { ok: false, reason: "Expected 6 hooks" };
  }
  if (!Array.isArray(scripts) || scripts.length !== 6) {
    return { ok: false, reason: "Expected 6 scripts" };
  }

  const hooksUnique = unique(hooks);
  if (hooksUnique.length !== 6) {
    return { ok: false, reason: "Hooks must be unique" };
  }

  for (const s of scripts) {
    if (!s?.content || typeof s.content !== "string") {
      return { ok: false, reason: "Script content missing" };
    }
    if (!Number.isFinite(s.wordCount) || s.wordCount <= 0) {
      return { ok: false, reason: "Script wordCount missing" };
    }
    if (!Number.isFinite(s.selectedHookIndex) || s.selectedHookIndex < 0) {
      return { ok: false, reason: "selectedHookIndex missing" };
    }
  }

  // Ensure the model is not just echoing hook templates verbatim.
  // If a hook matches a template exactly, reject.
  const templateSet = new Set(hookTemplates.map((h) => h.trim().toLowerCase()));
  for (const h of hooks) {
    if (templateSet.has(h.trim().toLowerCase())) {
      return { ok: false, reason: "Hook must be customized, not copied verbatim" };
    }
  }

  return { ok: true, reason: "ok" };
}

async function generateOnce(params: {
  transcript: string;
  duration: number;
  targetWordCount: number;
  videoType: string;
  videoTone: string;
  contentInstructions: string;
  hookTemplates: string[];
  guideText: string;
  retryNote?: string;
}) {
  const {
    transcript,
    duration,
    targetWordCount,
    videoType,
    videoTone,
    contentInstructions,
    hookTemplates,
    guideText,
    retryNote,
  } = params;

  // Keep the hook list reasonably sized for token cost and stability.
  const hookListForModel = hookTemplates.slice(0, 220);

  const system = `You are an expert short-form viral script writer.
You must SELECT and CUSTOMIZE hooks. Never output hooks copied verbatim from the hook list.

Output must be valid JSON only. No markdown.`;

  const user = {
    transcript,
    config: {
      durationSeconds: duration,
      targetWordCount,
      videoType,
      videoTone,
      contentInstructions,
    },
    viralGuide: guideText || "Use a strong hook, quick setup, clear payoff, direct language.",
    hookTemplates: hookListForModel,
    requirements: {
      pickSixByIndexThenRewrite: true,
      hookCount: 6,
      scriptCount: 6,
      scriptsMustBeReadyToUse: true,
      script1Best: true,
      wordCountTolerance: 5,
      avoidCopyingHooksVerbatim: true,
      eachScriptMustUseItsSelectedHook: true,
    },
    retryNote: retryNote || "",
  };

  const schema = {
    name: "analyze_script_result",
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        selectedHookIndexes: {
          type: "array",
          minItems: 6,
          maxItems: 6,
          items: { type: "integer", minimum: 0 },
        },
        hookOptions: {
          type: "array",
          minItems: 6,
          maxItems: 6,
          items: { type: "string", minLength: 5 },
        },
        scriptOptions: {
          type: "array",
          minItems: 6,
          maxItems: 6,
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              id: { type: "string" },
              content: { type: "string", minLength: 40 },
              wordCount: { type: "integer", minimum: 1 },
              readTime: { type: "integer", minimum: 1 },
              approach: { type: "string" },
              selectedHookIndex: { type: "integer", minimum: 0 },
            },
            required: ["id", "content", "wordCount", "readTime", "approach", "selectedHookIndex"],
          },
        },
      },
      required: ["selectedHookIndexes", "hookOptions", "scriptOptions"],
    },
  } as const;

  // Use structured output so you stop getting parse failures and repeated formats.
  const resp = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: system },
      {
        role: "user",
        content:
          "Analyze the transcript, choose the 6 best hookTemplates by index, then rewrite each chosen hook into a customized final hook. Then write 6 scripts. Each script must start with its customized hook. Keep each script at targetWordCount ± 5 words. Script 1 must be the best.\n\n" +
          JSON.stringify(user),
      },
    ],
    temperature: 0.6,
    max_tokens: 6500,
    response_format: { type: "json_schema", json_schema: schema } as any,
  });

  const content = resp.choices[0]?.message?.content;
  if (!content) throw new Error("No response from OpenAI");

  const parsed = JSON.parse(content);

  return parsed as {
    selectedHookIndexes: number[];
    hookOptions: string[];
    scriptOptions: ScriptOption[];
  };
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<AnalyzeResponse | ErrorResponse>
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const {
      transcript,
      duration,
      videoType = "fun-facts",
      videoTone = "friendly",
      contentInstructions = "",
    } = req.body as {
      transcript?: string;
      duration?: number;
      videoType?: string;
      videoTone?: string;
      contentInstructions?: string;
    };

    if (!transcript || !transcript.trim()) {
      return res.status(400).json({ error: "Transcript is required" });
    }
    if (!duration || typeof duration !== "number" || duration <= 0) {
      return res.status(400).json({ error: "Valid duration is required" });
    }

    const targetWordCount = DURATION_WORD_COUNTS[Math.round(duration)] || 165;

    // IMPORTANT
    // Do not pretend to use PDFs. Use plain text so the model can rank hooks.
    // Put hooks into public/hooks.txt (one per line).
    const hooksText =
      readTextFileIfExists("public/hooks.txt") ||
      readTextFileIfExists("public/600_Plus_Hooks.txt");

    const guideText =
      readTextFileIfExists("public/viral_guide.txt") ||
      readTextFileIfExists("public/Viral_Video_Creation_Guide.txt");

    const hookTemplates = unique(splitHooks(hooksText)).filter((h) => h.length >= 6);

    if (hookTemplates.length < 30) {
      console.warn("[ai.analyze] hookTemplates too small", { count: hookTemplates.length });
    }

    console.log("[ai.analyze] start", {
      transcriptLen: transcript.length,
      duration,
      targetWordCount,
      hookTemplates: hookTemplates.length,
    });

    const first = await generateOnce({
      transcript,
      duration: Math.round(duration),
      targetWordCount,
      videoType,
      videoTone,
      contentInstructions,
      hookTemplates,
      guideText,
    });

    let finalHooks = first.hookOptions || [];
    let finalScripts = first.scriptOptions || [];

    // Compute word counts server-side so you are not trusting the model.
    finalScripts = finalScripts.map((s, idx) => ({
      ...s,
      id: s.id || `script${idx + 1}`,
      readTime: Math.round(duration),
      wordCount: countWords(s.content),
      selectedHookIndex: Number.isFinite(s.selectedHookIndex) ? s.selectedHookIndex : (first.selectedHookIndexes?.[idx] ?? 0),
    }));

    const v1 = validateResult(finalHooks, finalScripts, hookTemplates);

    if (!v1.ok) {
      console.warn("[ai.analyze] retry", { reason: v1.reason });

      const retry = await generateOnce({
        transcript,
        duration: Math.round(duration),
        targetWordCount,
        videoType,
        videoTone,
        contentInstructions,
        hookTemplates,
        guideText,
        retryNote:
          "Your last output failed validation: " +
          v1.reason +
          ". Fix it. Ensure hooks are customized and unique, and scripts begin with the matching customized hook.",
      });

      finalHooks = retry.hookOptions || [];
      finalScripts = (retry.scriptOptions || []).map((s, idx) => ({
        ...s,
        id: s.id || `script${idx + 1}`,
        readTime: Math.round(duration),
        wordCount: countWords(s.content),
        selectedHookIndex: Number.isFinite(s.selectedHookIndex)
          ? s.selectedHookIndex
          : (retry.selectedHookIndexes?.[idx] ?? 0),
      }));

      const v2 = validateResult(finalHooks, finalScripts, hookTemplates);
      if (!v2.ok) {
        return res.status(500).json({
          error: "Failed to generate valid hooks and scripts",
          details: v2.reason,
        });
      }
    }

    console.log("[ai.analyze] ok", {
      hooks: finalHooks.length,
      scripts: finalScripts.length,
      script1Words: finalScripts[0]?.wordCount,
    });

    return res.status(200).json({
      success: true,
      hookOptions: finalHooks,
      scriptOptions: finalScripts,
      generatedScript: finalScripts?.[0]?.content || transcript,
      metadata: {
        targetWordCount,
        duration: Math.round(duration),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[ai.analyze] fail", { message });
    return res.status(500).json({
      error: "Failed to analyze script",
      details: message,
    });
  }
}