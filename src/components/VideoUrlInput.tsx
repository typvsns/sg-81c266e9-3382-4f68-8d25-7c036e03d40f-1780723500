import React, { useMemo, useState } from "react";
import type { VideoAnalysisResult, StyleOptions } from "@/types";
import { VideoUpload } from "./VideoUpload";

type Props = {
    onAnalysisComplete: (result: VideoAnalysisResult) => void;
};

type Platform = "youtube" | "instagram" | "tiktok" | "shorts";
type Dimension = "9:16" | "16:9" | "1:1";
type Tone = "friendly" | "interesting" | "formal" | "educational" | "funny" | "inspirational" | "scary";
type Duration = "30s" | "45s" | "1m" | "15m" | "3m" | "5m";

const PLATFORM_CARDS: { value: Platform; label: string }[] = [
    { value: "youtube", label: "YouTube" },
    { value: "instagram", label: "Instagram" },
    { value: "tiktok", label: "TikTok" },
    { value: "shorts", label: "YouTube Shorts" },
];

const DIMENSIONS: { value: Dimension; label: string; sub: string }[] = [
    { value: "9:16", label: "Vertical (9:16)", sub: "TikTok, Reels" },
    { value: "16:9", label: "Horizontal (16:9)", sub: "YouTube" },
    { value: "1:1", label: "Square (1:1)", sub: "Instagram" },
];

const STYLE_CARDS: { value: StyleOptions["style"]; label: string; sub: string }[] = [
    { value: "cinematic", label: "Cinematic", sub: "Movie quality visuals" },
    { value: "minimal", label: "Minimal", sub: "Clean, modern" },
    { value: "vibrant", label: "Vibrant", sub: "Bold, energetic" },
    { value: "documentary", label: "Documentary", sub: "Realistic style" },
    { value: "animated", label: "Animated", sub: "3D animation look" },
    { value: "artistic", label: "Artistic", sub: "Expressive visuals" },
    { value: "anime", label: "Anime", sub: "Japanese animation style" },
    { value: "scary", label: "Scary", sub: "Dark mood" },
    { value: "watercolor", label: "Watercolor", sub: "Painted look" },
    { value: "pixel", label: "Pixel Art", sub: "Retro pixel style" },
    { value: "tattoo", label: "Tattoo Flash", sub: "Tattoo outline style" },
    { value: "classic", label: "Classic Movie", sub: "Vintage film look" },
];

const VIDEO_TYPES = ["History", "Art", "Science", "Fun Facts", "Motivational", "How To", "Travel", "Life Hacks", "Fitness", "Fantasy", "Cooking"] as const;

const TONES: { value: Tone; label: string }[] = [
    { value: "friendly", label: "Friendly" },
    { value: "interesting", label: "Interesting" },
    { value: "formal", label: "Formal" },
    { value: "educational", label: "Educational" },
    { value: "funny", label: "Funny" },
    { value: "inspirational", label: "Inspirational" },
    { value: "scary", label: "Scary" },
];

const DURATIONS: { value: Duration; label: string }[] = [
    { value: "30s", label: "30 seconds" },
    { value: "45s", label: "45 seconds" },
    { value: "1m", label: "1 min" },
    { value: "15m", label: "15 mins" },
    { value: "3m", label: "3 mins" },
    { value: "5m", label: "5 mins (max)" },
];

export default function VideoUrlInput({ onAnalysisComplete }: Props) {
    const [platform, setPlatform] = useState < Platform > ("youtube");
    const [videoUrl, setVideoUrl] = useState("");
    const [dimension, setDimension] = useState < Dimension > ("9:16");
    const [style, setStyle] = useState < StyleOptions["style"] > ("cinematic");
    const [videoType, setVideoType] = useState < (typeof VIDEO_TYPES)[number] > ("Fun Facts");
    const [instructions, setInstructions] = useState("");
    const [tone, setTone] = useState < Tone > ("friendly");
    const [duration, setDuration] = useState < Duration > ("1m");

    const [uploaded, setUploaded] = useState < { bucket: string; path: string; publicUrl?: string } | null > (null);

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const charCount = instructions.length;
    const canAnalyze = useMemo(() => {
        return !busy && (!!videoUrl.trim() || !!uploaded);
    }, [busy, videoUrl, uploaded]);

    async function analyze() {
        setError("");
        if (!canAnalyze) return;

        setBusy(true);
        try {
            const payload = {
                platform,
                videoUrl: videoUrl.trim() || null,
                upload: uploaded
                    ? { bucket: uploaded.bucket, path: uploaded.path, publicUrl: uploaded.publicUrl || null }
                    : null,
                dimension,
                style,
                videoType,
                instructions,
                tone,
                duration,
            };

            const res = await fetch("/api/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || `Analyze failed (${res.status}).`);
            }

            const result = (await res.json()) as VideoAnalysisResult;
            onAnalysisComplete(result);
        } catch (e: any) {
            setError(e?.message || "Analyze failed.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="w-full max-w-4xl mx-auto bg-white/5 border border-white/10 rounded-xl p-6">
            <div className="text-white font-semibold mb-4">Select Platform</div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {PLATFORM_CARDS.map((p) => (
                    <button
                        key={p.value}
                        type="button"
                        onClick={() => setPlatform(p.value)}
                        className={[
                            "rounded-lg px-4 py-4 border text-white/90",
                            platform === p.value ? "border-indigo-400 bg-indigo-500/10" : "border-white/10 bg-white/5 hover:bg-white/10",
                        ].join(" ")}
                    >
                        <div className="text-sm font-medium">{p.label}</div>
                    </button>
                ))}
            </div>

            <div className="mt-6">
                <div className="text-white font-semibold mb-2">Video URL</div>
                <input
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="Paste your youtube video URL here..."
                    className="w-full px-4 py-3 rounded-lg bg-black/20 border border-white/10 text-white placeholder:text-white/40"
                />
                <div className="mt-2 text-xs text-white/50">
                    Videos longer than 5 minutes will be automatically summarized to fit within the 5 minute maximum output length.
                </div>
            </div>

            <div className="mt-4">
                <VideoUpload
                    bucket="videos"
                    onUploaded={(info) => {
                        setUploaded(info);
                        setVideoUrl("");
                    }}
                />
            </div>

            <div className="mt-8">
                <div className="text-white font-semibold mb-3">Video Dimensions</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {DIMENSIONS.map((d) => (
                        <button
                            key={d.value}
                            type="button"
                            onClick={() => setDimension(d.value)}
                            className={[
                                "rounded-lg px-4 py-4 border text-left",
                                dimension === d.value ? "border-indigo-400 bg-indigo-500/10" : "border-white/10 bg-white/5 hover:bg-white/10",
                            ].join(" ")}
                        >
                            <div className="text-white text-sm font-medium">{d.label}</div>
                            <div className="text-white/60 text-xs mt-1">{d.sub}</div>
                        </button>
                    ))}
                </div>
            </div>

            <div className="mt-8">
                <div className="text-white font-semibold mb-3">Visual Aesthetic for Generated Scenes</div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {STYLE_CARDS.map((s) => (
                        <button
                            key={s.value}
                            type="button"
                            onClick={() => setStyle(s.value)}
                            className={[
                                "rounded-lg px-4 py-4 border text-left",
                                style === s.value ? "border-indigo-400 bg-indigo-500/10" : "border-white/10 bg-white/5 hover:bg-white/10",
                            ].join(" ")}
                        >
                            <div className="text-white text-sm font-medium">{s.label}</div>
                            <div className="text-white/60 text-xs mt-1">{s.sub}</div>
                        </button>
                    ))}
                </div>
            </div>

            <div className="mt-8">
                <div className="text-white font-semibold mb-3">Video Type</div>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                    {VIDEO_TYPES.map((t) => (
                        <button
                            key={t}
                            type="button"
                            onClick={() => setVideoType(t)}
                            className={[
                                "rounded-lg px-3 py-3 border text-xs text-center",
                                videoType === t ? "border-indigo-400 bg-indigo-500/10 text-white" : "border-white/10 bg-white/5 hover:bg-white/10 text-white/80",
                            ].join(" ")}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mt-8">
                <div className="text-white font-semibold mb-3">Video Content Instructions</div>
                <textarea
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value.slice(0, 2000))}
                    placeholder="Describe what this video is about or what you'd like to change. Try to explain in detail the content of the video."
                    className="w-full min-h-[120px] px-4 py-3 rounded-lg bg-black/20 border border-white/10 text-white placeholder:text-white/40"
                />
                <div className="mt-2 flex items-center justify-between text-xs text-white/50">
                    <div>Subject or description of what the video is about or what you would like to change.</div>
                    <div>{charCount}/2000</div>
                </div>
            </div>

            <div className="mt-8">
                <div className="text-white font-semibold mb-3">Tone & Duration</div>

                <div className="text-white/70 text-sm mb-2">Select the tone of your new video:</div>
                <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
                    {TONES.map((t) => (
                        <button
                            key={t.value}
                            type="button"
                            onClick={() => setTone(t.value)}
                            className={[
                                "rounded-lg px-3 py-3 border text-xs text-center",
                                tone === t.value ? "border-indigo-400 bg-indigo-500/10 text-white" : "border-white/10 bg-white/5 hover:bg-white/10 text-white/80",
                            ].join(" ")}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                <div className="mt-5 text-white/70 text-sm mb-2">Target Duration:</div>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                    {DURATIONS.map((d) => (
                        <button
                            key={d.value}
                            type="button"
                            onClick={() => setDuration(d.value)}
                            className={[
                                "rounded-lg px-3 py-3 border text-xs text-center",
                                duration === d.value ? "border-indigo-400 bg-indigo-500/10 text-white" : "border-white/10 bg-white/5 hover:bg-white/10 text-white/80",
                            ].join(" ")}
                        >
                            {d.label}
                        </button>
                    ))}
                </div>
            </div>

            {!!error && <div className="mt-6 text-sm text-red-300">{error}</div>}

            <button
                type="button"
                disabled={!canAnalyze}
                onClick={analyze}
                className="mt-8 w-full px-4 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50"
            >
                {busy ? "Analyzing..." : "Analyze Video & Generate Script"}
            </button>
        </div>
    );
}