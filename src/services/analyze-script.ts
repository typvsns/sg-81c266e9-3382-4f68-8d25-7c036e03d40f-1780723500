export async function analyzeScriptFromVideoUrl(params: {
    url: string;
    platform?: string;
    style?: string;
    videoType?: string;
    tone?: string;
    duration?: string;
    instructions?: string;
}) {
    const res = await fetch("/api/analyze-script", {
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