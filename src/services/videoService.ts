// src/services/videoService.ts
import type { Scene, StyleOptions, VideoAnalysisResult } from "@/types";

type GenerateVideoArgs = {
    analysis: VideoAnalysisResult;
    styleOptions: StyleOptions;
    scriptOverride?: string;
};

type GenerateVideoResponse = {
    scenes: Scene[];
};

async function postJson<T>(url: string, body: unknown): Promise<T> {
    const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });

    if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(txt || `Request failed: ${res.status}`);
    }

    return (await res.json()) as T;
}

export async function generateVideo(args: GenerateVideoArgs): Promise<GenerateVideoResponse> {
    // You can wire this to your real API route later.
    // For now, keep the contract stable so the UI compiles.
    return await postJson < GenerateVideoResponse > ("/api/video/generate", args);
}

export async function regenerateScene(args: {
    analysis: VideoAnalysisResult;
    styleOptions: StyleOptions;
    sceneId: string;
}): Promise<{ scene: Scene }> {
    return await postJson < { scene: Scene } > ("/api/video/regenerate-scene", args);
}

export async function updateSceneScript(args: {
    sceneId: string;
    script: string;
}): Promise<{ ok: true }> {
    return await postJson < { ok: true } > ("/api/video/update-scene-script", args);
}