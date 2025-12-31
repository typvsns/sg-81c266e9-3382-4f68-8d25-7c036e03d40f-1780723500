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
    debug?: any;
};

type ErrorResponse = {
    error: string;
    details?: string;
    debug?: any;
};

function pickVideoUrl(data: any): string | null {
    const video = data?.video || {};
    const candidates: Array<any> = [
        video?.hdplay,
        video?.play,
        video?.playAddr,
        video?.downloadAddr,
        video?.download,
        video?.playUrl,
        video?.play_url,
        video?.url,
        video?.urls,
        video?.bitrateInfo?.[0]?.PlayAddr?.UrlList?.[0],
        video?.bitrateInfo?.[0]?.PlayAddr?.UrlList?.[1],
        video?.bitrateInfo?.[0]?.PlayAddr?.UrlList?.[2],
    ];

    for (const c of candidates) {
        if (typeof c === "string" && c.startsWith("http")) return c;
        if (Array.isArray(c)) {
            const u = c.find((x) => typeof x === "string" && x.startsWith("http"));
            if (u) return u;
        }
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
                details: isProd ? undefined : "Module did not export a function.",
            });
        }

        const data = await Tiktok(url, { parse: true });

        if (!data) {
            return res.status(404).json({ error: "Video not found" });
        }

        const videoUrl = pickVideoUrl(data);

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

        if (!videoUrl) {
            return res.status(500).json({
                error: "Could not extract video URL from TikTok",
                details: isProd ? undefined : "No playable URL fields found in scraper response.",
                debug: isProd
                    ? undefined
                    : {
                        topKeys: Object.keys(data || {}),
                        videoKeys: data?.video ? Object.keys(data.video) : [],
                        video: data?.video || null,
                    },
            });
        }

        return res.status(200).json({
            success: true,
            platform: "tiktok",
            videoUrl,
            title: description || "TikTok Video",
            author,
            thumbnail,
            duration,
            description,
            debug: isProd ? undefined : { videoKeys: data?.video ? Object.keys(data.video) : [] },
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return res.status(500).json({
            error: "Failed to fetch TikTok video",
            details: isProd ? undefined : message,
        });
    }
}