// src/pages/api/tiktok/fetch-video.ts
import type { NextApiRequest, NextApiResponse } from "next";

type FetchVideoResponse = {
    success: true;
    platform: "tiktok";
    videoUrl: string;
    title: string;
    author: string;
    thumbnail: string | null;
    duration: number | null;
    description: string | null;
};

type ErrorResponse = {
    error: string;
    details?: string;
};

function pickVideoUrl(data: any): string | null {
    const candidates: Array<string | undefined> = [
        data?.video?.hdplay,
        data?.video?.play,
        data?.video?.playAddr,
        data?.video?.downloadAddr,
    ];
    for (const c of candidates) {
        if (typeof c === "string" && c.startsWith("http")) return c;
    }
    return null;
}

function getTikTokScraper(): any {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require("@xct007/tiktok-scraper");
    return mod?.default || mod;
}

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse<FetchVideoResponse | ErrorResponse>
) {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ error: "Method not allowed" });
    }

    const isProd = process.env.NODE_ENV === "production";

    try {
        const { url } = req.body as { url?: string };

        if (!url || typeof url !== "string") {
            return res.status(400).json({ error: "Video URL is required" });
        }

        const Tiktok = getTikTokScraper();
        if (typeof Tiktok !== "function") {
            return res.status(500).json({
                error: "TikTok scraper module load failed",
                details: isProd ? undefined : "Module did not export a function. Import shape mismatch.",
            });
        }

        const data = await Tiktok(url, { parse: true });

        if (!data) {
            return res.status(404).json({ error: "Video not found" });
        }

        const videoUrl = pickVideoUrl(data);
        if (!videoUrl) {
            return res.status(500).json({
                error: "Could not extract video URL from TikTok",
                details: isProd ? undefined : "Scraper returned data but no playable URL fields.",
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
        return res.status(500).json({
            error: "Failed to fetch TikTok video",
            details: isProd ? undefined : message,
        });
    }
}