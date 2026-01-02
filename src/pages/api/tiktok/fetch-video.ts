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
        if (!url || typeof url !== "string") {
            return res.status(400).json({ error: "Video URL is required" });
        }

        // Dynamic import to handle ESM/CJS interop
        const mod = await import("tiktok-downloader");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const tikdown = (mod.default || mod) as any;

        if (typeof tikdown !== "function") {
            return res.status(500).json({
                error: "TikTok downloader module load failed",
                code: "TIKTOK_FETCH_FAILED",
                details: isProd ? undefined : "Module did not export a function.",
            });
        }

        // Call the tiktok-downloader function
        const data: any = await tikdown(url);

        // Log the full response structure in development for debugging
        if (!isProd) {
            console.log("[TikTok] Full downloader response:", JSON.stringify(data, null, 2));
        }

        // Extract video URL from response (tiktok-downloader structure)
        const videoUrl =
            data?.video?.noWatermark ||
            data?.video?.watermark ||
            data?.video?.download ||
            data?.video?.play ||
            data?.download ||
            data?.videoUrl ||
            data?.url ||
            null;

        if (!videoUrl || typeof videoUrl !== "string") {
            const availableFields = data?.video ? Object.keys(data.video) : Object.keys(data || {});
            console.error("[TikTok] No video URL found. Available fields:", availableFields);
            
            return res.status(500).json({
                error: "Could not extract video URL from TikTok",
                code: "TIKTOK_FETCH_FAILED",
                details: isProd 
                    ? "Unable to find playable video URL. Video may be private or region-restricted." 
                    : `Downloader returned data but no playable URL. Available fields: ${availableFields.join(", ")}`,
            });
        }

        // Extract metadata
        const title = data?.title || data?.desc || data?.description || "TikTok Video";
        const author = data?.author?.nickname || data?.author?.username || data?.author || "Unknown";
        const thumbnail = data?.cover || data?.thumbnail || data?.image || null;
        
        // Parse duration if available
        let duration: number | null = null;
        if (typeof data?.duration === "number" && Number.isFinite(data.duration)) {
            duration = Math.round(data.duration);
        } else if (typeof data?.video?.duration === "number" && Number.isFinite(data.video.duration)) {
            duration = Math.round(data.video.duration);
        }

        const description = data?.description || data?.desc || data?.title || null;

        console.log("[TikTok] Successfully extracted video URL:", videoUrl);

        return res.status(200).json({
            success: true,
            platform: "tiktok",
            videoUrl,
            title,
            author,
            thumbnail,
            duration,
            description,
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        const status = extractStatusCode(message);

        console.error("[TikTok] Error:", message);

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