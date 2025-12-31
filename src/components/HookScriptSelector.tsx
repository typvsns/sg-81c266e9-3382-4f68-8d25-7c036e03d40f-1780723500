import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Loader2, PlayCircle, FileText, Sparkles } from "lucide-react";
import type { VideoAnalysisResult } from "@/types";

export type ScriptOption = {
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
    // Standalone usage
    onDone?: (result: AnalyzeResult, selectedHook: string, selectedScript: ScriptOption) => void;
    
    // Integrated usage (from create.tsx)
    analysisResult?: VideoAnalysisResult;
    onComplete?: (selectedHook: string, selectedScript: string) => void;
    onBack?: () => void;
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

export function HookScriptSelector({ defaultDuration = 60, onDone, analysisResult, onComplete, onBack }: Props) {
    const [tiktokUrl, setTiktokUrl] = useState("");
    const [durationOverride, setDurationOverride] = useState<number>(defaultDuration);

    const [loadingStep, setLoadingStep] = useState<"" | "fetch" | "transcribe" | "analyze">("");
    const [error, setError] = useState<string>("");

    const [videoUrl, setVideoUrl] = useState<string>("");
    const [duration, setDuration] = useState<number>(defaultDuration);
    const [transcript, setTranscript] = useState<string>("");

    const [hookOptions, setHookOptions] = useState<string[]>([]);
    const [scriptOptions, setScriptOptions] = useState<ScriptOption[]>([]);

    const [selectedHookIndex, setSelectedHookIndex] = useState<number>(0);
    const [selectedScriptId, setSelectedScriptId] = useState<string>("");

    // Initialize from analysisResult if provided
    useEffect(() => {
        if (analysisResult) {
            setHookOptions(analysisResult.hookOptions || []);
            // Map the script options to ensure they match ScriptOption type
            const mappedScripts: ScriptOption[] = (analysisResult.scriptOptions || []).map((s: any) => ({
                id: s.id,
                content: s.content,
                wordCount: s.wordCount,
                readTime: s.readTime,
                approach: s.approach,
                selectedHookIndex: s.selectedHookIndex
            }));
            setScriptOptions(mappedScripts);
            setTranscript(analysisResult.transcript || "");
            setDuration(analysisResult.duration || defaultDuration);
            setVideoUrl(analysisResult.videoUrl || "");
            
            if (mappedScripts.length > 0) {
                setSelectedScriptId(mappedScripts[0].id);
            }
        }
    }, [analysisResult, defaultDuration]);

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

            const fetched = await postJson<{
                success: true;
                platform: "tiktok";
                videoUrl: string;
                duration: number | null;
                title: string;
                author: string;
                thumbnail: string | null;
                description: string | null;
            }>("/api/tiktok/fetch-video", { url });

            setVideoUrl(fetched.videoUrl);

            const durFromFetch = fetched.duration && fetched.duration > 0 ? fetched.duration : durationOverride;
            setDuration(durFromFetch);

            setLoadingStep("transcribe");

            const transcribed = await postJson<{
                success: true;
                transcript: string;
                duration: number;
            }>("/api/transcribe-audio", {
                videoUrl: fetched.videoUrl,
                duration: durFromFetch,
                platform: "tiktok",
            });

            setTranscript(transcribed.transcript);

            const durFinal = transcribed.duration && transcribed.duration > 0 ? transcribed.duration : durFromFetch;
            setDuration(durFinal);

            setLoadingStep("analyze");

            const analyzed = await postJson<{
                success: true;
                hookOptions: string[];
                scriptOptions: ScriptOption[];
            }>("/api/ai/analyze-script", {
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
        
        // Use the new onComplete callback if available (integrated mode)
        if (onComplete) {
            onComplete(hook, selectedScript.content);
            return;
        }

        // Fallback to onDone (standalone mode)
        const result: AnalyzeResult = {
            hookOptions,
            scriptOptions,
            transcript,
            duration,
            videoUrl,
            platform: "tiktok", // Default for standalone
        };
        onDone?.(result, hook, selectedScript);
    }

    return (
        <div className="flex flex-col gap-6 w-full">
            {/* Header / Back Button */}
            {onBack && (
                <div className="flex items-center gap-2">
                    <Button variant="ghost" onClick={onBack} className="text-white hover:bg-white/10">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Upload
                    </Button>
                </div>
            )}

            {/* Input Section - Only show if analysisResult is NOT provided */}
            {!analysisResult && (
                <div className="flex flex-col gap-4 p-4 bg-white/5 rounded-lg border border-white/10">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white">Paste TikTok URL</label>
                        <input
                            value={tiktokUrl}
                            onChange={(e) => setTiktokUrl(e.target.value)}
                            placeholder="https://www.tiktok.com/@user/video/123..."
                            className="w-full px-3 py-2 bg-black/50 border border-white/20 rounded-md text-white focus:outline-none focus:border-cyan-500 transition-colors"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white">Target duration (seconds)</label>
                        <input
                            type="number"
                            value={durationOverride}
                            onChange={(e) => setDurationOverride(Number(e.target.value))}
                            min={10}
                            max={600}
                            className="w-32 px-3 py-2 bg-black/50 border border-white/20 rounded-md text-white focus:outline-none focus:border-cyan-500 transition-colors"
                        />
                    </div>

                    <Button
                        onClick={handleRun}
                        disabled={!!loadingStep}
                        className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700 text-white"
                    >
                        {loadingStep ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Working: {loadingStep}...
                            </>
                        ) : (
                            "Get hooks and scripts"
                        )}
                    </Button>

                    {error && <div className="text-red-400 text-sm mt-2">{error}</div>}
                </div>
            )}

            {/* Content Display */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Column: Hooks */}
                {hookOptions.length > 0 && (
                    <Card className="bg-white/5 border-white/10">
                        <CardContent className="p-6 space-y-4">
                            <div className="flex items-center gap-2 text-cyan-400 mb-2">
                                <Sparkles className="w-5 h-5" />
                                <h3 className="font-semibold text-lg">Select a Viral Hook</h3>
                            </div>
                            <div className="space-y-3">
                                {hookOptions.map((h, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => setSelectedHookIndex(idx)}
                                        className={`p-4 rounded-lg cursor-pointer transition-all duration-200 border ${
                                            selectedHookIndex === idx
                                                ? "bg-cyan-500/20 border-cyan-500 text-white"
                                                : "bg-black/30 border-white/10 text-white/70 hover:bg-white/10"
                                        }`}
                                    >
                                        <p className="text-sm font-medium leading-relaxed">{h}</p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Right Column: Scripts */}
                {scriptOptions.length > 0 && (
                    <Card className="bg-white/5 border-white/10">
                        <CardContent className="p-6 space-y-4">
                            <div className="flex items-center gap-2 text-purple-400 mb-2">
                                <FileText className="w-5 h-5" />
                                <h3 className="font-semibold text-lg">Select a Script Approach</h3>
                            </div>
                            
                            <select
                                value={selectedScriptId}
                                onChange={(e) => setSelectedScriptId(e.target.value)}
                                className="w-full px-3 py-2 bg-black/50 border border-white/20 rounded-md text-white focus:outline-none focus:border-purple-500 transition-colors mb-4"
                            >
                                {scriptOptions.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.approach || `Script ${s.id}`} ({s.wordCount} words)
                                    </option>
                                ))}
                            </select>

                            {selectedScript && (
                                <div className="p-4 bg-black/30 rounded-lg border border-white/10 min-h-[300px] text-white/90 whitespace-pre-wrap leading-relaxed text-sm">
                                    {selectedScript.content}
                                </div>
                            )}

                            <Button 
                                onClick={handleConfirmSelection} 
                                disabled={!selectedScript || !hookOptions.length}
                                className="w-full bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-white shadow-lg shadow-purple-500/20 mt-4"
                            >
                                Continue with Selected Script
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Transcript Preview (Bottom) */}
            {transcript && (
                <div className="mt-4 p-4 bg-white/5 rounded-lg border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                        <h4 className="text-white/70 font-medium">Original Transcript</h4>
                        <span className="text-xs text-white/40">Duration: {duration}s</span>
                    </div>
                    <p className="text-sm text-white/50 line-clamp-3 hover:line-clamp-none transition-all cursor-pointer">
                        {transcript}
                    </p>
                </div>
            )}
        </div>
    );
}

export default HookScriptSelector;