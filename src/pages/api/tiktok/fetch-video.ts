// src/pages/api/tiktok/fetch-video.ts
import type { NextApiRequest, NextApiResponse } from "next";

type Ok = {
    success: true;
    platform: "tiktok";
    videoUrl: string;
    title: string;
    author: string;
    thumbnail: string | null;
    duration: number | null;
    description: string | null;
};

type Err = {
    error: string;
    details?: string;
    code?: "TIKTOK_RATE_LIMITED" | "TIKTOK_BLOCKED" | "TIKTOK_FETCH_FAILED";
    retryAfterSeconds?: number;
};

function getTikTokScraper(): any {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require("@xct007/tiktok-scraper");
    return mod?.default || mod;
}

function extractStatusCode(msg: string): number | null {
    const m = msg.match(/status code (\d{3})/i);
    if (!m) return null;
    const n = Number(m[1]);
    return Number.isFinite(n) ? n : null;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse<Ok | Err>) {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ error: "Method not allowed" });
    }

    const isProd = process.env.NODE_ENV === "production";

    try {
        const { url } = req.body as { url?: string };
        if (!url || typeof url !== "string") return res.status(400).json({ error: "Video URL is required" });

        const Tiktok = getTikTokScraper();
        if (typeof Tiktok !== "function") {
            return res.status(500).json({
                error: "TikTok scraper module load failed",
                code: "TIKTOK_FETCH_FAILED",
                details: isProd ? undefined : "Module did not export a function.",
            });
        }

        const data = await Tiktok(url, { parse: true });

        const videoUrl =
            data?.video?.hdplay ||
            data?.video?.play ||
            data?.video?.playAddr ||
            data?.video?.downloadAddr ||
            null;

        if (!videoUrl || typeof videoUrl !== "string") {
            return res.status(500).json({
                error: "Could not extract video URL from TikTok",
                code: "TIKTOK_FETCH_FAILED",
                details: isProd ? undefined : "Scraper returned data but no playable mp4 URL fields.",
            });
        }

        const description = typeof data?.desc === "string" ? data.desc : null;

        const author =
            data?.author?.nickname ||
            data?.author?.unique_id ||
            data?.author?.uniqueId ||
            "Unknown";

        const thumbnail =
            (typeof data?.video?.cover === "string" && data.video.cover) ||
            (typeof data?.video?.dynamicCover === "string" && data.video.dynamicCover) ||
            null;

        const duration =
            typeof data?.video?.duration === "number" && Number.isFinite(data.video.duration)
                ? Math.round(data.video.duration)
                : null;

        return res.status(200).json({
            success: true,
            platform: "tiktok",
            videoUrl,
            title: description || "TikTok Video",
            author,
            thumbnail,
            duration,
            description,
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        const status = extractStatusCode(message);

        if (status === 429) {
            return res.status(429).json({
                error: "TikTok rate limited this server IP. Use upload or try later.",
                code: "TIKTOK_RATE_LIMITED",
                retryAfterSeconds: 3600,
                details: isProd ? undefined : message,
            });
        }

        if (status === 403) {
            return res.status(403).json({
                error: "TikTok blocked this server IP. Use upload or a proxy API.",
                code: "TIKTOK_BLOCKED",
                details: isProd ? undefined : message,
            });
        }

        return res.status(500).json({
            error: "Failed to fetch TikTok video",
            code: "TIKTOK_FETCH_FAILED",
            details: isProd ? undefined : message,
        });
    }
}