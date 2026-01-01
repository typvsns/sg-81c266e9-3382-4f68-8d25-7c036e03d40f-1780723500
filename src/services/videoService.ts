// src/services/videoService.ts
import type { Scene, VideoAnalysisResult } from "@/types";

async function postJSON<T>(url: string, body: unknown): Promise<T> {
    const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(text || `Request failed: ${res.status}`);
    }

    return (await res.json()) as T;
}

export async function generateVideo(payload: {
    analysis: VideoAnalysisResult;
    scenes: Scene[];
    script: string;
    aspectRatio: string;
    imageStyle?: string;
    videoType?: string;
    tone?: string;
}): Promise<{ videoUrl?: string; scenes?: Scene[]; jobId?: string }> {
    return postJSON("/api/video/generate", payload);
}

export async function regenerateScene(payload: {
    projectId: string;
    sceneId: string;
    script: string;
    imageStyle?: string;
    aspectRatio?: string;
}): Promise<{ scene?: Scene }> {
    return postJSON("/api/video/regenerate-scene", payload);
}

export async function updateSceneScript(payload: {
    projectId: string;
    sceneId: string;
    script: string;
}): Promise<{ ok: boolean }> {
    return postJSON("/api/video/update-scene-script", payload);
}