// src/services/fetch-video.ts
export async function fetchVideoDetails({
    url,
    platform,
}: {
    url: string;
    platform: string;
}) {
    // Optional placeholder: you can wire this to a real endpoint later.
    // For now, just basic validation so the UI flow stays the same.
    if (!url) throw new Error("Missing video URL");
    if (!/^https?:\/\//i.test(url)) throw new Error("URL must start with http or https");
    return { ok: true, url, platform };
}