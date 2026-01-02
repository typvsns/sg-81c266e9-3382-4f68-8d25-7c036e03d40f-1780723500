import type { NextApiRequest, NextApiResponse } from "next";
import fs from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";
import { spawn } from "child_process";
import OpenAI from "openai";
import * as ytdl from "@distube/ytdl-core";

// Initialize OpenAI
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || "",
});

// Configure API body parser limit for larger payloads if necessary, 
// though we usually send just a URL here.
export const config = {
    api: {
        bodyParser: {
            sizeLimit: "1mb",
        },
    },
};

type SuccessResponse = {
    success: true;
    transcript: string;
    duration: number;
};

type ErrorResponse = {
    error: string;
    details?: string;
};

function isProbablyHtml(buf: Buffer): boolean {
    const head = buf.slice(0, 300).toString("utf8").toLowerCase();
    return head.includes("<!doctype") || head.includes("<html") || head.includes("<head");
}

function safeNumber(n: any, fallback: number): number {
    return typeof n === "number" && Number.isFinite(n) ? n : fallback;
}

function makeJobDir(): string {
    const id = crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString("hex");
    const dir = path.join(os.tmpdir(), "jobs", id);
    fs.mkdirSync(dir, { recursive: true });
    return dir;
}

/**
 * Downloads media from a URL to a local file.
 * Handles YouTube URLs specifically using ytdl-core.
 * Fallbacks to standard fetch for direct files.
 */
async function downloadMedia(url: string, outPath: string): Promise<{ bytes: number; contentType: string | null; isYouTube: boolean }> {
    // 1. Check if it's a YouTube URL
    if (ytdl.validateURL(url)) {
        console.log("[download] Detected YouTube URL");
        return new Promise((resolve, reject) => {
            // Add cookies and better options to bypass bot detection
            const agent = ytdl.createAgent([
                {
                    jar: ytdl.createCookieJar(),
                    localAddress: undefined,
                }
            ]);

            const stream = ytdl.default(url, {
                quality: "lowestaudio",
                filter: "audioonly",
                requestOptions: {
                    headers: {
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                        "Accept-Language": "en-US,en;q=0.9",
                        "Accept": "*/*",
                    },
                },
                agent,
            });

            const fileStream = fs.createWriteStream(outPath);
            
            let bytes = 0;
            stream.on("data", (chunk) => {
                bytes += chunk.length;
            });

            stream.pipe(fileStream);

            fileStream.on("finish", () => {
                console.log(`[download] YouTube download complete: ${bytes} bytes`);
                resolve({ bytes, contentType: "audio/webm", isYouTube: true });
            });

            stream.on("error", (err) => {
                console.error("[download] YouTube stream error:", err.message);
                reject(new Error(`YouTube download failed: ${err.message}`));
            });

            fileStream.on("error", (err) => {
                console.error("[download] File write error:", err.message);
                reject(new Error(`File write failed: ${err.message}`));
            });
        });
    }

    // 2. Standard Fetch for other URLs (Direct MP4, Instagram, TikTok, etc.)
    console.log("[download] Starting standard fetch for:", url);
    const headers: Record<string, string> = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "*/*",
        "Accept-Language": "en-US,en;q=0.9",
        "Referer": "https://www.tiktok.com/",
    };

    const resp = await fetch(url, { method: "GET", headers, redirect: "follow" });
    const contentType = resp.headers.get("content-type");

    if (!resp.ok) {
        throw new Error(`Video download failed HTTP ${resp.status} - ${resp.statusText}`);
    }

    const arr = new Uint8Array(await resp.arrayBuffer());
    const buf = Buffer.from(arr);

    // Basic check for HTML/blockers
    if (contentType && contentType.includes("text/html")) {
        throw new Error("Download blocked: Received HTML instead of video. The video may be private, region-restricted, or require authentication.");
    }
    if (isProbablyHtml(buf)) {
        throw new Error("Download blocked: Content appears to be HTML. The video may be private, region-restricted, or require authentication.");
    }

    console.log(`[download] Standard fetch complete: ${buf.length} bytes, content-type: ${contentType}`);
    fs.writeFileSync(outPath, buf);
    return { bytes: buf.length, contentType, isYouTube: false };
}

/**
 * Converts input media (mp4/webm/etc) to WAV format suitable for Whisper.
 * Resamples to 16kHz mono.
 */
function runFfmpegToWav(inputPath: string, outputWav: string): Promise<void> {
    return new Promise((resolve, reject) => {
        const ffmpegPath = process.env.FFMPEG_PATH || "ffmpeg";

        const args = [
            "-y",
            "-i",
            inputPath,
            "-vn",
            "-ac", "1",
            "-ar", "16000",
            "-f", "wav",
            outputWav,
        ];

        const p = spawn(ffmpegPath, args, { stdio: ["ignore", "pipe", "pipe"] });

        let stderr = "";
        p.stderr.on("data", (d) => {
            stderr += d.toString();
        });

        p.on("error", (e) => {
            console.error("[ffmpeg] Process error:", e.message);
            reject(e);
        });
        
        p.on("close", (code) => {
            if (code === 0) {
                console.log("[ffmpeg] Conversion successful");
                return resolve();
            }
            console.error("[ffmpeg] Failed with code", code, "stderr:", stderr.slice(0, 500));
            reject(new Error(`ffmpeg failed code ${code}. ${stderr.slice(0, 500)}`));
        });
    });
}

async function getAudioDurationSeconds(wavPath: string): Promise<number | null> {
    const ffprobePath = process.env.FFPROBE_PATH || "ffprobe";
    return await new Promise((resolve) => {
        const args = [
            "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            wavPath,
        ];
        const p = spawn(ffprobePath, args, { stdio: ["ignore", "pipe", "ignore"] });
        let out = "";
        p.stdout.on("data", (d) => (out += d.toString()));
        p.on("close", () => {
            const v = Number(out.trim());
            if (Number.isFinite(v) && v > 0) resolve(Math.round(v));
            else resolve(null);
        });
        p.on("error", () => resolve(null));
    });
}

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse<SuccessResponse | ErrorResponse>
) {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ error: "Method not allowed" });
    }

    const jobDir = makeJobDir();
    const inputPath = path.join(jobDir, "input_media");
    const wavPath = path.join(jobDir, "audio.wav");

    try {
        const { videoUrl, duration } = req.body as { videoUrl?: string; duration?: number; platform?: string };

        if (!videoUrl || typeof videoUrl !== "string" || !videoUrl.startsWith("http")) {
            return res.status(400).json({ error: "Valid videoUrl is required" });
        }

        if (!process.env.OPENAI_API_KEY) {
            console.error("Missing OPENAI_API_KEY");
            return res.status(500).json({ error: "Server configuration error: Missing API Key" });
        }

        console.log("[transcribe] start", { videoUrl });

        // 1. Download Media
        const dlResult = await downloadMedia(videoUrl, inputPath);
        
        const inputStat = fs.statSync(inputPath);
        if (inputStat.size < 1000) {
            throw new Error(`Downloaded file is too small (${inputStat.size} bytes). Likely invalid or blocked.`);
        }
        console.log("[transcribe] download complete", { bytes: dlResult.bytes, isYouTube: dlResult.isYouTube });

        // 2. Convert to WAV
        console.log("[transcribe] ffmpeg converting to wav...");
        await runFfmpegToWav(inputPath, wavPath);
        
        const wavStat = fs.statSync(wavPath);
        console.log("[transcribe] ffmpeg complete", { wavBytes: wavStat.size });

        // 3. Get Duration
        const detectedDuration = await getAudioDurationSeconds(wavPath);
        const finalDuration = detectedDuration ?? safeNumber(duration, 60);

        // 4. Transcribe with OpenAI Whisper
        console.log("[transcribe] sending to OpenAI Whisper...");
        const audioStream = fs.createReadStream(wavPath);

        const tr = await openai.audio.transcriptions.create({
            file: audioStream as any,
            model: "whisper-1",
            response_format: "text",
        });

        const transcriptText = typeof tr === "string" ? tr : (tr as any).text;

        if (!transcriptText || transcriptText.trim().length < 5) {
            throw new Error("Transcription returned empty text. Audio may be silent or unclear.");
        }

        console.log("[transcribe] success", { transcriptLength: transcriptText.length });

        // Cleanup
        fs.rm(jobDir, { recursive: true, force: true }, () => {});

        return res.status(200).json({
            success: true,
            transcript: transcriptText,
            duration: finalDuration,
        });

    } catch (err) {
        fs.rm(jobDir, { recursive: true, force: true }, () => {});

        const message = err instanceof Error ? err.message : "Unknown error";
        console.error("[transcribe] fatal error:", message);
        
        // Provide helpful error messages
        let userMessage = "Failed to transcribe audio";
        let details = message;
        
        if (message.includes("HTML")) {
            userMessage = "Video download blocked. The video may be private, age-restricted, or region-locked.";
            details = "Try using a different video or upload the file directly.";
        } else if (message.includes("YouTube")) {
            userMessage = "YouTube video could not be downloaded. Try a different video or upload the file.";
        } else if (message.includes("too small")) {
            userMessage = "Downloaded video is invalid or empty. The video may be private or restricted.";
        }
        
        return res.status(500).json({ 
            error: userMessage, 
            details: process.env.NODE_ENV === "production" ? details : message 
        });
    }
}