export async function analyzeScriptFromVideoUrl(params: {
    url: string;
    platform?: string;
    style?: string;
    videoType?: string;
    tone?: string;
    duration?: number;
    instructions?: string;
    aspectRatio?: string;
}) {
    let transcript: string | undefined;
    let detectedDuration: number | undefined;

    // Step 1: Try platform-specific fetch first (may include transcript)
    try {
        if (params.platform === "youtube" || params.platform === "youtube_shorts") {
            const fetchRes = await fetch("/api/youtube/fetch-video", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: params.url }),
            });

            if (fetchRes.ok) {
                const data = await fetchRes.json();
                transcript = data.transcript;
                detectedDuration = data.durationSeconds;
                
                if (transcript) {
                    console.log("✅ YouTube transcript fetched successfully, skipping audio extraction");
                }
            }
        } else if (params.platform === "instagram") {
            const fetchRes = await fetch("/api/instagram/fetch-video", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: params.url }),
            });

            if (fetchRes.ok) {
                const data = await fetchRes.json();
                detectedDuration = data.duration;
            }
        } else if (params.platform === "tiktok") {
            const fetchRes = await fetch("/api/tiktok/fetch-video", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: params.url }),
            });

            if (fetchRes.ok) {
                const data = await fetchRes.json();
                detectedDuration = data.duration;
            }
        }
    } catch (error) {
        console.warn("Platform-specific fetch failed, will try audio extraction:", error);
    }

    // Step 2: If no transcript yet, fall back to audio extraction
    if (!transcript) {
        console.log("⚠️ No transcript available, falling back to audio extraction...");
        
        const transcribeRes = await fetch("/api/transcribe-audio", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                videoUrl: params.url,
                platform: params.platform,
                duration: detectedDuration || params.duration
            }),
        });

        if (!transcribeRes.ok) {
            const text = await transcribeRes.text().catch(() => "");
            throw new Error(text || `Transcription failed (${transcribeRes.status})`);
        }

        const transcribeData = await transcribeRes.json();
        
        if (!transcribeData.success || !transcribeData.transcript) {
            throw new Error(transcribeData.error || "Failed to retrieve transcript from video.");
        }

        transcript = transcribeData.transcript;
        detectedDuration = transcribeData.duration;
    }

    // Step 3: Analyze the transcript with AI
    const analyzeRes = await fetch("/api/ai/analyze-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            transcript,
            duration: detectedDuration || params.duration || 60,
            videoType: params.videoType,
            videoTone: params.tone,
            contentInstructions: params.instructions,
        }),
    });

    if (!analyzeRes.ok) {
        const text = await analyzeRes.text().catch(() => "");
        throw new Error(text || `Analysis failed (${analyzeRes.status})`);
    }

    return analyzeRes.json();
}