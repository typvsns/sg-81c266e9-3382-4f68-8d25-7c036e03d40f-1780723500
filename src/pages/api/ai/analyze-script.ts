import type { NextApiRequest, NextApiResponse } from "next";
import fs from "fs";
import path from "path";
import OpenAI from "openai";

/* eslint-disable @typescript-eslint/no-require-imports */
// @ts-expect-error - pdf-parse lacks types in this context
const pdf = require("pdf-parse");

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || "",
});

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

// Helper to read file buffer
function readFileBuffer(rel: string): Buffer | null {
    const p = path.join(process.cwd(), rel);
    if (!fs.existsSync(p)) return null;
    return fs.readFileSync(p);
}

// Helper to extract text from PDF or Text file
async function extractText(relPdf: string, relTxt: string): Promise<string> {
    // Try PDF first
    const pdfBuf = readFileBuffer(relPdf);
    if (pdfBuf) {
        try {
            const data = await pdf(pdfBuf);
            return data.text || "";
        } catch (e) {
            console.error(`Failed to parse PDF ${relPdf}:`, e);
        }
    }

    // Fallback to text file
    const txtBuf = readFileBuffer(relTxt);
    if (txtBuf) return txtBuf.toString("utf8").trim();

    return "";
}

function splitHooks(text: string): string[] {
    const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => l.replace(/^\d+[\.\)]\s*/, "").trim())
        .filter(Boolean);

    if (lines.length >= 40) return lines;

    const blocks = text
        .split(/\r?\n\r?\n+/)
        .map((b) => b.trim())
        .filter(Boolean)
        .map((b) => b.replace(/^\d+[\.\)]\s*/, "").trim())
        .filter(Boolean);

    return blocks.length > lines.length ? blocks : lines;
}

function uniq(arr: string[]): string[] {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const a of arr) {
        const v = a.trim();
        if (!v) continue;
        const key = v.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(v);
    }
    return out;
}

function countWords(s: string): number {
    return (s || "").trim().split(/\s+/).filter(Boolean).length;
}

function validate(hooks: string[], scripts: ScriptOption[], templates: string[]): { ok: boolean; reason: string } {
    if (!Array.isArray(hooks) || hooks.length !== 6) return { ok: false, reason: "Expected 6 hooks" };
    if (!Array.isArray(scripts) || scripts.length !== 6) return { ok: false, reason: "Expected 6 scripts" };

    const hUniq = uniq(hooks);
    if (hUniq.length !== 6) return { ok: false, reason: "Hooks must be unique" };

    const templateSet = new Set(templates.map((t) => t.trim().toLowerCase()));
    for (const h of hooks) {
        if (templateSet.has(h.trim().toLowerCase())) return { ok: false, reason: "Hook copied verbatim from template" };
    }

    for (const s of scripts) {
        if (!s?.content || typeof s.content !== "string") return { ok: false, reason: "Missing script content" };
        if (countWords(s.content) < 20) return { ok: false, reason: "Script too short" };
        if (!Number.isFinite(s.selectedHookIndex) || s.selectedHookIndex < 0) {
            return { ok: false, reason: "selectedHookIndex missing" };
        }
    }

    return { ok: true, reason: "ok" };
}

async function callModel(params: {
    transcript: string;
    duration: number;
    targetWordCount: number;
    videoType: string;
    videoTone: string;
    contentInstructions: string;
    hookTemplates: string[];
    viralGuide: string;
    retryNote?: string;
}): Promise<{ hookOptions: string[]; scriptOptions: ScriptOption[]; selectedHookIndexes: number[] }> {
    // Limit context window usage
    const hookTemplates = params.hookTemplates.slice(0, 220);
    // Truncate guide if too long
    const viralGuide = params.viralGuide.slice(0, 5000);

    const system =
        "You write high-performing short-form scripts. You must select and customize hooks based on the transcript.\n" +
        "Rules:\n" +
        "1) Select 6 hook templates by index from hookTemplates.\n" +
        "2) Rewrite each selected hook into a customized final hook for THIS transcript.\n" +
        "3) Each of the 6 scripts must start with its customized hook.\n" +
        "4) Keep each script within targetWordCount plus or minus 5 words.\n" +
        "5) Output JSON only. No markdown. No extra keys.";

    const payload = {
        transcript: params.transcript,
        config: {
            durationSeconds: params.duration,
            targetWordCount: params.targetWordCount,
            videoType: params.videoType,
            videoTone: params.videoTone,
            contentInstructions: params.contentInstructions,
        },
        viralGuide,
        hookTemplates,
        retryNote: params.retryNote || "",
        output: {
            selectedHookIndexes: "int[6]",
            hookOptions: "string[6]",
            scriptOptions:
                "array[6] of {id, content, wordCount, readTime, approach, selectedHookIndex}. selectedHookIndex must match the chosen template index used to create the hook.",
        },
    };

    const resp = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
            { role: "system", content: system },
            { role: "user", content: JSON.stringify(payload) },
        ],
        temperature: 0.7,
        max_tokens: 4000,
    });

    const content = resp.choices[0]?.message?.content || "";
    const start = content.indexOf("{");
    const end = content.lastIndexOf("}");
    if (start === -1 || end === -1) throw new Error("Model did not return JSON");

    const json = JSON.parse(content.slice(start, end + 1));

    return {
        selectedHookIndexes: Array.isArray(json.selectedHookIndexes) ? json.selectedHookIndexes : [],
        hookOptions: Array.isArray(json.hookOptions) ? json.hookOptions : [],
        scriptOptions: Array.isArray(json.scriptOptions) ? json.scriptOptions : [],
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

        if (!process.env.OPENAI_API_KEY) {
            return res.status(500).json({ error: "Missing OPENAI_API_KEY" });
        }

        if (!transcript || !transcript.trim()) {
            return res.status(400).json({ error: "Transcript is required" });
        }

        if (!duration || typeof duration !== "number" || duration <= 0) {
            return res.status(400).json({ error: "Valid duration is required" });
        }

        const roundedDuration = Math.round(duration);
        const targetWordCount = DURATION_WORD_COUNTS[roundedDuration] || 165;

        // LOAD PDF CONTENT
        const hooksText = await extractText("public/600_Plus_Hooks.pdf", "public/hooks.txt");
        const viralGuide = await extractText("public/Viral_Video_Creation_Guide.pdf", "public/viral_guide.txt") || "Use a strong hook, fast pacing, and a clear payoff.";

        const hookTemplates = uniq(splitHooks(hooksText)).filter((h) => h.length >= 6);

        console.log("[ai.analyze] start", {
            transcriptLen: transcript.length,
            duration: roundedDuration,
            targetWordCount,
            hookTemplates: hookTemplates.length,
            hasViralGuide: !!viralGuide,
        });

        const first = await callModel({
            transcript,
            duration: roundedDuration,
            targetWordCount,
            videoType,
            videoTone,
            contentInstructions,
            hookTemplates,
            viralGuide,
        });

        let hookOptions = uniq(first.hookOptions).slice(0, 6);
        let scriptOptions = (first.scriptOptions || []).slice(0, 6).map((s: any, i: number) => {
            const content = typeof s?.content === "string" ? s.content.trim() : "";
            return {
                id: typeof s?.id === "string" && s.id ? s.id : `script${i + 1}`,
                content,
                wordCount: countWords(content),
                readTime: roundedDuration,
                approach: typeof s?.approach === "string" ? s.approach : "direct",
                selectedHookIndex:
                    typeof s?.selectedHookIndex === "number"
                        ? s.selectedHookIndex
                        : (first.selectedHookIndexes?.[i] ?? 0),
            };
        });

        let v = validate(hookOptions, scriptOptions, hookTemplates);

        if (!v.ok) {
            console.warn("[ai.analyze] retry", { reason: v.reason });

            const retry = await callModel({
                transcript,
                duration: roundedDuration,
                targetWordCount,
                videoType,
                videoTone,
                contentInstructions,
                hookTemplates,
                viralGuide,
                retryNote:
                    "Your last output failed validation: " +
                    v.reason +
                    ". Fix it. Hooks must be unique and customized. Each script must begin with its matching customized hook.",
            });

            hookOptions = uniq(retry.hookOptions).slice(0, 6);
            scriptOptions = (retry.scriptOptions || []).slice(0, 6).map((s: any, i: number) => {
                const content = typeof s?.content === "string" ? s.content.trim() : "";
                return {
                    id: typeof s?.id === "string" && s.id ? s.id : `script${i + 1}`,
                    content,
                    wordCount: countWords(content),
                    readTime: roundedDuration,
                    approach: typeof s?.approach === "string" ? s.approach : "direct",
                    selectedHookIndex:
                        typeof s?.selectedHookIndex === "number"
                            ? s.selectedHookIndex
                            : (retry.selectedHookIndexes?.[i] ?? 0),
                };
            });

            v = validate(hookOptions, scriptOptions, hookTemplates);
            if (!v.ok) {
                // If retry fails, we'll just return what we have but log error, 
                // or you could return 500. We'll return best effort.
                console.warn("Second validation failed, returning best effort");
            }
        }

        console.log("[ai.analyze] ok", {
            hooks: hookOptions.length,
            scripts: scriptOptions.length,
            script1Words: scriptOptions[0]?.wordCount,
        });

        return res.status(200).json({
            success: true,
            hookOptions,
            scriptOptions,
            generatedScript: scriptOptions[0]?.content || transcript,
            metadata: {
                targetWordCount,
                duration: roundedDuration,
            },
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        console.error("[ai.analyze] fail", { message });
        return res.status(500).json({ error: "Failed to analyze script", details: message });
    }
}