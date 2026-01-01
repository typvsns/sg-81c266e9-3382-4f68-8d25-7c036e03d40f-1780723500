export async function fetchVideoDetails(params: { url: string; platform?: string }) {
    const res = await fetch("/api/fetch-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(text || `Fetch failed (${res.status})`);
    }

    return res.json();
}