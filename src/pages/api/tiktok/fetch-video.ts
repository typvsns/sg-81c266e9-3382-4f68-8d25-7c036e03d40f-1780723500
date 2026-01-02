// src/pages/api/tiktok/fetch-video.ts
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    const isDev = process.env.NODE_ENV === "development";
    
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    const { url } = req.body;

    if (!url || typeof url !== "string") {
        return res.status(400).json({ 
            error: "Invalid request. URL is required.",
            code: "INVALID_REQUEST" 
        });
    }

    const tiktokPattern = /tiktok\.com\/@[\w.-]+\/video\/\d+|vm\.tiktok\.com\/[\w]+|vt\.tiktok\.com\/[\w]+/i;
    if (!tiktokPattern.test(url)) {
        return res.status(400).json({ 
            error: "Invalid TikTok URL format",
            code: "INVALID_URL" 
        });
    }

    try {
        console.log("🎬 Fetching TikTok video:", url);
        
        // Fix: Import ab-downloader dynamically to handle CommonJS
        const { ttdl } = await import("ab-downloader");
        
        const result = await ttdl(url);
        
        // COMPREHENSIVE LOGGING
        console.log("📦 Full ab-downloader response:", JSON.stringify(result, null, 2));
        
        // Safe access to properties
        const videoUrls = result?.video;
        
        if (!videoUrls || (Array.isArray(videoUrls) && videoUrls.length === 0)) {
            console.error("❌ No video URLs in response");
            return res.status(404).json({ 
                error: "No video found in TikTok response",
                code: "NO_VIDEO_FOUND",
                details: isDev ? result : undefined
            });
        }

        // Normalize to array
        const videosToTest = Array.isArray(videoUrls) ? videoUrls : [videoUrls];

        // Try each video URL until we find one that works
        let workingVideoUrl = null;
        let lastError = null;

        for (let i = 0; i < videosToTest.length; i++) {
            const testUrl = videosToTest[i];
            console.log(`🔍 Testing video URL ${i + 1}/${videosToTest.length}:`, testUrl);

            try {
                // Use a short timeout for the HEAD request to avoid hanging
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 5000);

                const headResponse = await fetch(testUrl, { 
                    method: "HEAD",
                    headers: {
                        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                        "Referer": "https://www.tiktok.com/"
                    },
                    signal: controller.signal
                });
                
                clearTimeout(timeoutId);

                const contentType = headResponse.headers.get("content-type");
                const contentLength = headResponse.headers.get("content-length");
                
                console.log(`   Status: ${headResponse.status}`);
                console.log(`   Content-Type: ${contentType}`);

                if (headResponse.ok && (contentType?.includes("video") || contentType?.includes("octet-stream"))) {
                    console.log(`✅ Found working video URL at index ${i}`);
                    workingVideoUrl = testUrl;
                    break;
                } else if (contentType?.includes("text/html")) {
                    console.log(`   ⚠️ URL returns HTML, not video (likely redirect/blocked)`);
                    lastError = "URL redirects to webpage";
                } else {
                    console.log(`   ⚠️ Unexpected content type: ${contentType}`);
                    lastError = `Invalid content type: ${contentType}`;
                }
            } catch (error: any) {
                console.log(`   ❌ URL test failed:`, error.message);
                lastError = error.message;
            }
        }

        if (!workingVideoUrl) {
            console.error("❌ None of the video URLs work!");
            return res.status(403).json({ 
                error: "All video URLs are blocked or invalid",
                code: "TIKTOK_BLOCKED",
                details: isDev ? {
                    urls_tested: videosToTest,
                    last_error: lastError
                } : undefined
            });
        }

        const response = {
            videoUrl: workingVideoUrl,
            title: result.title || result.title_audio || "TikTok Video",
            thumbnail: result.thumbnail,
            author: result.developer,
            description: result.title_audio
        };

        console.log("✅ Returning successful response:", response);
        return res.status(200).json(response);

    } catch (error: any) {
        console.error("❌ TikTok fetch error:", error);
        
        const message = error.message || "Unknown error occurred";
        const isProd = process.env.NODE_ENV === "production";

        if (message.includes("rate limit")) {
            return res.status(429).json({ 
                error: "TikTok API rate limited. Please try again later.",
                code: "RATE_LIMITED",
                retryAfter: 3600
            });
        }

        if (message.includes("forbidden") || message.includes("403")) {
            return res.status(403).json({ 
                error: "TikTok video access denied. The video may be private or region-locked.",
                code: "TIKTOK_BLOCKED"
            });
        }

        return res.status(500).json({ 
            error: "Failed to fetch TikTok video",
            code: "TIKTOK_FETCH_FAILED",
            details: isDev ? message : undefined,
        });
    }
}