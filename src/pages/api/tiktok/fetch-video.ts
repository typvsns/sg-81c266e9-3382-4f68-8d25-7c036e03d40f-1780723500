import type { NextApiRequest, NextApiResponse } from "next";
import Tiktok from "@xct007/tiktok-scraper";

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
    message?: string;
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

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse<FetchVideoResponse | ErrorResponse>
) {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ error: "Method not allowed" });
    }

    try {
        const { url } = req.body as { url?: string };

        if (!url || typeof url !== "string") {
            return res.status(400).json({ error: "Video URL is required" });
        }

        console.log("[tiktok.fetch] start", { url });

        const data = (await Tiktok(url, { parse: true })) as any;

        if (!data) {
            return res.status(404).json({
                error: "Video not found",
                message: "The TikTok video could not be found. It may be private or deleted.",
            });
        }

        const videoUrl = pickVideoUrl(data);
        if (!videoUrl) {
            console.error("[tiktok.fetch] missing_video_url", {
                hasVideo: !!data?.video,
                keys: data?.video ? Object.keys(data.video) : [],
            });
            return res.status(500).json({
                error: "Could not extract video URL from TikTok",
                message: "TikTok scraper did not return a playable URL for this post.",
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

        console.log("[tiktok.fetch] ok", {
            videoUrlLen: videoUrl.length,
            duration,
            hasDesc: !!description,
        });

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
        const message = err instanceof Error ? err.message : "Unknown error";
        console.error("[tiktok.fetch] fail", { message });
        return res.status(500).json({
            error: "Failed to fetch TikTok video",
            message,
        });
    }
}