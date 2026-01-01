export type AnalyzeVideoInput = {
    transcript: string;
    projectId?: string;
    duration?: number;
    videoType?: string;
    videoTone?: string;
    contentInstructions?: string;
};

export type AnalyzeVideoResult = {
    transcript?: string;
    hooks?: string[];
    scenePrompts?: string[];
    suggestedTitle?: string;
    suggestedDescription?: string;
    summary?: string;
    error?: string;
    [key: string]: any;
};

export async function analyzeVideo(input: AnalyzeVideoInput): Promise<AnalyzeVideoResult> {
    const res = await fetch("/api/analyze-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
    });

    let data: any = null;
    try {
        data = await res.json();
    } catch {
        data = null;
    }

    if (!res.ok) {
        return { error: data?.error || `Analyze failed (${res.status})` };
    }

    return data || {};
}

// Alias to match older imports
export const analyzeVideoFromUrl = analyzeVideo;