export async function analyzeScriptFromVideoUrl(params: {
    url: string;
    platform?: string;
    style?: string;
    videoType?: string;
    tone?: string;
    duration?: string;
    instructions?: string;
    aspectRatio?: string;
}) {
    // UPDATED: Pointing to the correct API route
    const res = await fetch("/api/ai/analyze-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(text || `Analyze failed (${res.status})`);
    }

    return res.json();
}
