import type { NextApiRequest, NextApiResponse } from "next";
import fs from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";
import { spawn } from "child_process";
import OpenAI from "openai";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || "",
});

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

async function downloadToFile(url: string, outPath: string): Promise<{ bytes: number; contentType: string | null }> {
    const headers: Record<string, string> = {
        "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
        Accept: "*/*",
    };

    const resp = await fetch(url, { method: "GET", headers, redirect: "follow" });
    const contentType = resp.headers.get("content-type");

    if (!resp.ok) {
        throw new Error(`Video download failed HTTP ${resp.status}`);
    }

    const arr = new Uint8Array(await resp.arrayBuffer());
    const buf = Buffer.from(arr);

    if (contentType && contentType.includes("text/html")) {
        throw new Error("TikTok blocked the download, got HTML instead of video");
    }
    if (isProbablyHtml(buf)) {
        throw new Error("TikTok blocked the download, got HTML instead of video");
    }

    fs.writeFileSync(outPath, buf);
    return { bytes: buf.length, contentType };
}

function runFfmpegToWav(inputMp4: string, outputWav: string): Promise<void> {
    return new Promise((resolve, reject) => {
        const ffmpegPath = process.env.FFMPEG_PATH || "ffmpeg";

        const args = [
            "-y",
            "-i",
            inputMp4,
            "-vn",
            "-ac",
            "1",
            "-ar",
            "16000",
            "-f",
            "wav",
            outputWav,
        ];

        const p = spawn(ffmpegPath, args, { stdio: ["ignore", "pipe", "pipe"] });

        let stderr = "";
        p.stderr.on("data", (d) => {
            stderr += d.toString();
        });

        p.on("error", (e) => reject(e));
        p.on("close", (code) => {
            if (code === 0) return resolve();
            reject(new Error(`ffmpeg failed code ${code}. ${stderr.slice(0, 1200)}`));
        });
    });
}

async function getAudioDurationSeconds(wavPath: string): Promise<number | null> {
    // Lightweight best-effort. If you do not have ffprobe, return null.
    // You can also skip this and use the UI duration.
    const ffprobePath = process.env.FFPROBE_PATH || "ffprobe";
    return await new Promise((resolve) => {
        const args = [
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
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

    try {
        const { videoUrl, duration } = req.body as { videoUrl?: string; duration?: number; platform?: string };

        if (!videoUrl || typeof videoUrl !== "string" || !videoUrl.startsWith("http")) {
            return res.status(400).json({ error: "Valid videoUrl is required" });
        }

        if (!process.env.OPENAI_API_KEY) {
            return res.status(500).json({ error: "Missing OPENAI_API_KEY" });
        }

        const jobDir = makeJobDir();
        const mp4Path = path.join(jobDir, "video.mp4");
        const wavPath = path.join(jobDir, "audio.wav");

        console.log("[transcribe] download start", { videoUrlLen: videoUrl.length });

        const dl = await downloadToFile(videoUrl, mp4Path);

        const mp4Stat = fs.statSync(mp4Path);
        if (mp4Stat.size < 200_000) {
            throw new Error(`Downloaded video is too small (${mp4Stat.size} bytes). Likely blocked or invalid URL.`);
        }

        console.log("[transcribe] download ok", { bytes: dl.bytes, contentType: dl.contentType });

        console.log("[transcribe] ffmpeg start");
        await runFfmpegToWav(mp4Path, wavPath);

        const wavStat = fs.statSync(wavPath);
        if (wavStat.size < 20_000) {
            throw new Error(`Extracted audio is too small (${wavStat.size} bytes). ffmpeg may have failed silently.`);
        }

        console.log("[transcribe] ffmpeg ok", { bytes: wavStat.size });

        const detectedDuration = await getAudioDurationSeconds(wavPath);
        const finalDuration = detectedDuration ?? safeNumber(duration, 60);

        console.log("[transcribe] openai whisper start", { finalDuration });

        const audioStream = fs.createReadStream(wavPath);

        const tr = await openai.audio.transcriptions.create({
            file: audioStream as any,
            model: "gpt-4o-mini-transcribe",
            // If your OpenAI account does not have this model, change to "whisper-1".
        });

        const transcript = (tr as any)?.text ? String((tr as any).text) : "";

        if (transcript.trim().length < 50) {
            throw new Error("Transcription returned too little text. Audio may be silent or blocked.");
        }

        console.log("[transcribe] openai whisper ok", { chars: transcript.length });

        return res.status(200).json({
            success: true,
            transcript,
            duration: finalDuration,
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        console.error("[transcribe] fail", { message });
        return res.status(500).json({ error: "Failed to transcribe audio", details: message });
    }
}