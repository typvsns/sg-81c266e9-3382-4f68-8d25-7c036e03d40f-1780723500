import React, { useEffect, useMemo, useState } from "react";

type ScriptOption = {
    id: string;
    content: string;
    wordCount: number;
    readTime: number;
    approach: string;
    selectedHookIndex?: number;
};

type AnalyzeResult = {
    hookOptions: string[];
    scriptOptions: ScriptOption[];
    transcript?: string;
    duration?: number | null;
    videoUrl?: string;
    platform?: string;
};

type Props = {
    defaultDuration?: number;
    onDone?: (result: AnalyzeResult, selectedHook: string, selectedScript: ScriptOption) => void;
};

async function postJson<T>(url: string, body: any): Promise<T> {
    const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });

    if (!r.ok) {
        let msg = `HTTP ${r.status}`;
        try {
            const j = await r.json();
            msg = j?.error || j?.message || j?.details || msg;
        } catch { }
        throw new Error(msg);
    }

    return (await r.json()) as T;
}

export default function HookScriptSelector({ defaultDuration = 60, onDone }: Props) {
    const [tiktokUrl, setTiktokUrl] = useState("");
    const [durationOverride, setDurationOverride] = useState < number > (defaultDuration);

    const [loadingStep, setLoadingStep] = useState < "" | "fetch" | "transcribe" | "analyze" > ("");
    const [error, setError] = useState < string > ("");

    const [videoUrl, setVideoUrl] = useState < string > ("");
    const [duration, setDuration] = useState < number > (defaultDuration);
    const [transcript, setTranscript] = useState < string > ("");

    const [hookOptions, setHookOptions] = useState < string[] > ([]);
    const [scriptOptions, setScriptOptions] = useState < ScriptOption[] > ([]);

    const [selectedHookIndex, setSelectedHookIndex] = useState < number > (0);
    const [selectedScriptId, setSelectedScriptId] = useState < string > ("");

    const selectedScript = useMemo(() => {
        return scriptOptions.find((s) => s.id === selectedScriptId) || scriptOptions[0] || null;
    }, [scriptOptions, selectedScriptId]);

    useEffect(() => {
        if (scriptOptions.length && !selectedScriptId) setSelectedScriptId(scriptOptions[0].id);
    }, [scriptOptions, selectedScriptId]);

    async function handleRun() {
        setError("");
        setHookOptions([]);
        setScriptOptions([]);
        setTranscript("");
        setVideoUrl("");
        setSelectedHookIndex(0);
        setSelectedScriptId("");

        try {
            const url = tiktokUrl.trim();
            if (!url) throw new Error("Paste a TikTok URL");
            if (!durationOverride || durationOverride <= 0) throw new Error("Set a valid duration");

            setLoadingStep("fetch");

            const fetched = await postJson < {
                success: true;
                platform: "tiktok";
                videoUrl: string;
                duration: number | null;
                title: string;
                author: string;
                thumbnail: string | null;
                description: string | null;
            } > ("/api/tiktok/fetch-video", { url });

            setVideoUrl(fetched.videoUrl);

            const durFromFetch = fetched.duration && fetched.duration > 0 ? fetched.duration : durationOverride;
            setDuration(durFromFetch);

            setLoadingStep("transcribe");

            const transcribed = await postJson < {
                success: true;
                transcript: string;
                duration: number;
            } > ("/api/transcribe-audio", {
                videoUrl: fetched.videoUrl,
                duration: durFromFetch,
                platform: "tiktok",
            });

            setTranscript(transcribed.transcript);

            const durFinal = transcribed.duration && transcribed.duration > 0 ? transcribed.duration : durFromFetch;
            setDuration(durFinal);

            setLoadingStep("analyze");

            const analyzed = await postJson < {
                success: true;
                hookOptions: string[];
                scriptOptions: ScriptOption[];
            } > ("/api/ai/analyze-script", {
                transcript: transcribed.transcript,
                duration: durFinal,
                videoType: "fun-facts",
                videoTone: "friendly",
                contentInstructions: "",
            });

            setHookOptions(analyzed.hookOptions || []);
            setScriptOptions(analyzed.scriptOptions || []);
            setSelectedHookIndex(0);
            setSelectedScriptId(analyzed.scriptOptions?.[0]?.id || "");

            setLoadingStep("");
        } catch (e) {
            setLoadingStep("");
            setError(e instanceof Error ? e.message : "Unknown error");
        }
    }

    function handleConfirmSelection() {
        if (!hookOptions.length || !selectedScript) return;
        const hook = hookOptions[selectedHookIndex] || hookOptions[0];
        const result: AnalyzeResult = {
            hookOptions,
            scriptOptions,
            transcript,
            duration,
            videoUrl,
            platform: "tiktok",
        };
        onDone?.(result, hook, selectedScript);
    }

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div>
                    <div>Paste TikTok URL</div>
                    <input
                        value={tiktokUrl}
                        onChange={(e) => setTiktokUrl(e.target.value)}
                        placeholder="https://www.tiktok.com/@user/video/123..."
                        style={{ width: "100%", padding: 10 }}
                    />
                </div>

                <div>
                    <div>Target duration seconds</div>
                    <input
                        type="number"
                        value={durationOverride}
                        onChange={(e) => setDurationOverride(Number(e.target.value))}
                        min={10}
                        max={600}
                        style={{ width: 160, padding: 10 }}
                    />
                </div>

                <button
                    onClick={handleRun}
                    disabled={!!loadingStep}
                    style={{ padding: 12, cursor: loadingStep ? "not-allowed" : "pointer" }}
                >
                    {loadingStep ? `Working ${loadingStep}` : "Get hooks and scripts"}
                </button>

                {error ? <div style={{ color: "crimson" }}>{error}</div> : null}
            </div>

            {transcript ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <div>Transcript preview</div>
                    <textarea
                        value={transcript.slice(0, 1200)}
                        readOnly
                        style={{ width: "100%", minHeight: 120, padding: 10 }}
                    />
                    <div>Duration detected: {duration}s</div>
                </div>
            ) : null}

            {hookOptions.length ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <div>Select a hook</div>
                    <select
                        value={selectedHookIndex}
                        onChange={(e) => setSelectedHookIndex(Number(e.target.value))}
                        style={{ padding: 10 }}
                    >
                        {hookOptions.map((h, idx) => (
                            <option key={idx} value={idx}>
                                {h.length > 90 ? h.slice(0, 90) + "..." : h}
                            </option>
                        ))}
                    </select>
                </div>
            ) : null}

            {scriptOptions.length ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <div>Select a script</div>
                    <select
                        value={selectedScriptId}
                        onChange={(e) => setSelectedScriptId(e.target.value)}
                        style={{ padding: 10 }}
                    >
                        {scriptOptions.map((s) => (
                            <option key={s.id} value={s.id}>
                                {s.id}, {s.wordCount} words
                            </option>
                        ))}
                    </select>

                    {selectedScript ? (
                        <textarea
                            value={selectedScript.content}
                            readOnly
                            style={{ width: "100%", minHeight: 220, padding: 10 }}
                        />
                    ) : null}

                    <button
                        onClick={handleConfirmSelection}
                        disabled={!selectedScript || !hookOptions.length}
                        style={{ padding: 12, cursor: "pointer" }}
                    >
                        Use this hook and script
                    </button>
                </div>
            ) : null}
        </div>
    );
}