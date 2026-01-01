import type { VideoAnalysisResult } from "@/types";

type ProgressCb = (pct: number) => void;

async function postJSON<T>(url: string, body: any): Promise<T> {
    const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });

    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Request failed (${res.status}).`);
    }

    return (await res.json()) as T;
}

export async function generateVideo(
    analysis: VideoAnalysisResult,
    onProgress?: ProgressCb
): Promise<{ url: string }> {
    onProgress?.(5);

    const result = await postJSON < { url: string } > ("/api/generate-video", { analysis });

    onProgress?.(100);
    return result;
}

export async function regenerateScene(
    analysis: VideoAnalysisResult,
    sceneIndex: number
): Promise<VideoAnalysisResult> {
    return postJSON < VideoAnalysisResult > ("/api/regenerate-scene", { analysis, sceneIndex });
}

export async function updateSceneScript(
    analysis: VideoAnalysisResult,
    sceneIndex: number,
    script: string
): Promise<VideoAnalysisResult> {
    return postJSON < VideoAnalysisResult > ("/api/update-scene-script", {
        analysis,
        sceneIndex,
        script,
    });
}