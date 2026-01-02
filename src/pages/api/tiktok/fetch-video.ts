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
    code?: "TIKTOK_RATE_LIMITED" | "TIKTOK_BLOCKED" | "TIKTOK_FETCH_FAILED" | "RAPIDAPI_KEY_MISSING";
    retryAfterSeconds?: number;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse<Ok | Err>) {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ error: "Method not allowed" });
    }

    const isProd = process.env.NODE_ENV === "production";
    const rapidApiKey = process.env.RAPIDAPI_KEY || process.env.RAPID_API_KEY;

    if (!rapidApiKey) {
        return res.status(500).json({
            error: "RapidAPI key not configured",
            code: "RAPIDAPI_KEY_MISSING",
            details: isProd ? undefined : "RAPIDAPI_KEY or RAPID_API_KEY environment variable is required",
        });
    }

    try {
        const { url } = req.body as { url?: string };
        if (!url || typeof url !== "string") {
            return res.status(400).json({ error: "Video URL is required" });
        }

        console.log("[TikTok] Fetching video via RapidAPI:", url);

        // Use RapidAPI TikTok Scraper
        const response = await fetch("https://tiktok-video-no-watermark2.p.rapidapi.com/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-RapidAPI-Key": rapidApiKey,
                "X-RapidAPI-Host": "tiktok-video-no-watermark2.p.rapidapi.com",
            },
            body: JSON.stringify({ url }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("[TikTok] RapidAPI error:", response.status, errorText);

            if (response.status === 429) {
                return res.status(429).json({
                    error: "TikTok API rate limited. Please try again later.",
                    code: "TIKTOK_RATE_LIMITED",
                    retryAfterSeconds: 3600,
                    details: isProd ? undefined : errorText,
                });
            }

            if (response.status === 403) {
                return res.status(403).json({
                    error: "TikTok API access denied. Please check your API key.",
                    code: "TIKTOK_BLOCKED",
                    details: isProd ? undefined : errorText,
                });
            }

            return res.status(500).json({
                error: "Failed to fetch TikTok video",
                code: "TIKTOK_FETCH_FAILED",
                details: isProd ? undefined : `RapidAPI error: ${errorText}`,
            });
        }

        const data = await response.json();

        // Log the full response structure in development for debugging
        if (!isProd) {
            console.log("[TikTok] RapidAPI response:", JSON.stringify(data, null, 2));
        }

        // Extract video URL from RapidAPI response
        // RapidAPI TikTok scraper typically returns: data.play or data.download or data.data.play
        const videoUrl =
            data?.data?.play ||
            data?.data?.download ||
            data?.data?.hdplay ||
            data?.play ||
            data?.download ||
            data?.hdplay ||
            data?.data?.video?.playAddr ||
            data?.video?.playAddr ||
            null;

        if (!videoUrl || typeof videoUrl !== "string") {
            const availableFields = Object.keys(data?.data || data || {});
            console.error("[TikTok] No video URL found. Available fields:", availableFields);
            
            return res.status(500).json({
                error: "Could not extract video URL from TikTok",
                code: "TIKTOK_FETCH_FAILED",
                details: isProd 
                    ? "Unable to find playable video URL. Video may be private or region-restricted." 
                    : `API returned data but no playable URL. Available fields: ${availableFields.join(", ")}`,
            });
        }

        // Extract metadata from RapidAPI response
        const metadata = data?.data || data || {};
        const title = metadata?.title || metadata?.desc || metadata?.description || "TikTok Video";
        const author = metadata?.author?.nickname || metadata?.author?.uniqueId || metadata?.author || "Unknown";
        const thumbnail = metadata?.cover || metadata?.origin_cover || metadata?.dynamic_cover || null;
        
        // Parse duration if available
        let duration: number | null = null;
        if (typeof metadata?.duration === "number" && Number.isFinite(metadata.duration)) {
            duration = Math.round(metadata.duration);
        }

        const description = metadata?.description || metadata?.desc || metadata?.title || null;

        console.log("[TikTok] Successfully extracted video URL via RapidAPI:", videoUrl);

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
        console.error("[TikTok] Error:", message);

        return res.status(500).json({
            error: "Failed to fetch TikTok video",
            code: "TIKTOK_FETCH_FAILED",
            details: isProd ? undefined : message,
        });
    }
}