export async function analyzeScriptFromVideoUrl(params: {
    url: string;
    platform?: string;
    style?: string;
    videoType?: string;
    tone?: string;
    duration?: number; // changed to number to match API
    instructions?: string;
    aspectRatio?: string;
}) {
    // 1. First, call the Transcription API to get the text from the video
    // This is the "Video Analysis Workflow" Step 1-3
    const transcribeRes = await fetch("/api/transcribe-audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            videoUrl: params.url,
            platform: params.platform,
            duration: params.duration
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

    const { transcript, duration: detectedDuration } = transcribeData;

    // 2. Now call the AI Analysis API with the transcript
    // This is "Video Analysis Workflow" Step 4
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
