import type { VideoAnalysis, Platform, VideoType, VideoTone } from "@/types";

interface AnalyzeVideoParams {
    projectId: string;
    url: string;
    platform: Platform;
    targetDuration?: number;
    videoType?: VideoType;
    videoTone?: VideoTone;
    contentInstructions?: string;
}

async function readErrorBody(res: Response): Promise<{ error?: string; details?: string; code?: string } | null> {
    const text = await res.text();
    if (!text) return null;
    try {
        return JSON.parse(text);
    } catch {
        return { error: text };
    }
}

export async function analyzeVideo({
    projectId,
    url,
    platform,
    targetDuration,
    videoType,
    videoTone,
    contentInstructions,
}: AnalyzeVideoParams): Promise<VideoAnalysis> {
    try {
        console.log(`🎬 Starting video analysis for ${platform}:`, url);

        let videoDuration = 0;

        console.log(`📡 Fetching video from ${platform}...`);
        const fetchResponse = await fetch(`/api/${platform}/fetch-video`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url }),
        });

        if (!fetchResponse.ok) {
            const body = await readErrorBody(fetchResponse);

            // TikTok rate limit. This is the real root cause in Softgen.
            if (fetchResponse.status === 429 || body?.code === "TIKTOK_RATE_LIMITED") {
                throw new Error(
                    "TikTok blocked this server (rate limit 429). Upload the video file instead, or try again later."
                );
            }

            // TikTok hard block.
            if (fetchResponse.status === 403 || body?.code === "TIKTOK_BLOCKED") {
                throw new Error(
                    "TikTok blocked this server (403). Upload the video file instead, or use a third party TikTok download API."
                );
            }

            const msg =
                body?.error ||
                body?.details ||
                `Failed to fetch ${platform} video (HTTP ${fetchResponse.status})`;

            throw new Error(msg);
        }

        // Only parse JSON once
        const videoData = await fetchResponse.json();

        console.log("✅ Video data fetched successfully");
        console.log("📊 Video metadata summary:", {
            title: videoData.title,
            hasVideoUrl: !!videoData.videoUrl,
            hasTranscript: !!videoData.transcript,
            hasDescription: !!videoData.description,
            durationSeconds: videoData.durationSeconds,
        });

        let transcript = "";

        if (videoData.transcript && String(videoData.transcript).trim().length > 0) {
            transcript = String(videoData.transcript);
            console.log("✅ Using platform transcript (no audio extraction needed)");
            console.log("📝 Transcript length:", transcript.length, "characters");
        } else {
            if (!videoData.videoUrl) {
                throw new Error(
                    "No transcript and no downloadable video URL was returned. TikTok may be blocked. Upload the video file instead."
                );
            }

            console.log("📝 Using transcription API for audio...");
            const transcribeResponse = await fetch("/api/transcribe-audio", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ videoUrl: videoData.videoUrl }),
            });

            if (!transcribeResponse.ok) {
                const body = await readErrorBody(transcribeResponse);
                const msg =
                    body?.error ||
                    body?.details ||
                    `Transcription failed (HTTP ${transcribeResponse.status})`;
                throw new Error(msg);
            }

            const transcribeData = await transcribeResponse.json();
            transcript = transcribeData.transcript || "";

            if (transcribeData.duration && transcribeData.duration > 0) {
                videoDuration = transcribeData.duration;
                console.log("✅ Duration from transcription:", videoDuration, "seconds");
            }

            console.log("✅ Transcription successful, length:", transcript.length);
        }

        if (!transcript || transcript.trim().length === 0) {
            throw new Error(
                "Could not extract any text content from the video. Upload the video file, or use a different link."
            );
        }

        console.log("📝 Final transcript length:", transcript.length, "characters");
        console.log("📝 Transcript preview:", transcript.substring(0, 200) + "...");

        if (videoDuration === 0) {
            if (videoData.durationSeconds && !isNaN(videoData.durationSeconds)) {
                videoDuration = Number(videoData.durationSeconds);
                console.log("✅ Using duration from API:", videoDuration, "seconds");
            } else {
                console.log("⚠️ No duration data available, using 60s default");
                videoDuration = 60;
            }
        }

        if (!videoDuration || isNaN(videoDuration) || videoDuration <= 0) {
            throw new Error("Valid duration is required");
        }

        // Use target duration if provided, otherwise use video duration
        const durationForAnalysis = targetDuration || videoDuration;

        console.log("🤖 Generating enhanced script with AI...");
        const scriptResponse = await fetch("/api/ai/analyze-script", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                transcript,
                projectId,
                duration: durationForAnalysis,
                videoType,
                videoTone,
                contentInstructions,
            }),
        });

        if (!scriptResponse.ok) {
            const body = await readErrorBody(scriptResponse);
            const msg =
                body?.error ||
                body?.details ||
                `Failed to generate script (HTTP ${scriptResponse.status})`;
            throw new Error(msg);
        }

        const scriptData = await scriptResponse.json();

        return {
            originalScript: transcript,
            generatedScript: scriptData.generatedScript,
            scenes: scriptData.scenes || [],
            videoMetadata: {
                title: videoData.title,
                description: videoData.description,
                thumbnail: videoData.thumbnail,
            },
            metadata: videoData,
        };
    } catch (error) {
        console.error("❌ Video analysis error:", error);
        throw error;
    }
}