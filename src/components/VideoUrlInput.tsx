import React, { useMemo, useState } from "react";
import VideoUpload from "./VideoUpload";
import {
    aspectOptions,
    durationOptions,
    platformOptions,
    styleOptions,
    toneOptions,
    videoTypeOptions,
    AspectValue,
    DurationValue,
    PlatformValue,
    StyleValue,
    ToneValue,
    VideoTypeValue,
} from "./constants";

type Props = {
    defaultBucket?: string;
    defaultFolder?: string;
    onSubmit?: (payload: any) => void;
};

function Pill({
    active,
    label,
    sub,
    onClick,
}: {
    active: boolean;
    label: string;
    sub?: string;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={[
                "text-left rounded-lg px-4 py-3 border transition-colors",
                active ? "border-cyan-400 bg-white/10" : "border-white/10 bg-white/5 hover:bg-white/10",
            ].join(" ")}
        >
            <div className="text-sm text-white">{label}</div>
            {sub ? <div className="text-xs text-white/50 mt-1">{sub}</div> : null}
        </button>
    );
}

export default function VideoUrlInput({
    defaultBucket = "videos",
    defaultFolder = "uploads",
    onSubmit,
}: Props) {
    const [platform, setPlatform] = useState < PlatformValue > ("youtube");
    const [videoUrl, setVideoUrl] = useState("");
    const [aspect, setAspect] = useState < AspectValue > ("9:16");
    const [style, setStyle] = useState < StyleValue > ("cinematic");
    const [videoType, setVideoType] = useState < VideoTypeValue > ("fun_facts");
    const [instructions, setInstructions] = useState("");
    const [tone, setTone] = useState < ToneValue > ("friendly");
    const [duration, setDuration] = useState < DurationValue > (60);

    const [uploaded, setUploaded] = useState < { bucket: string; path: string; publicUrl?: string } | null > (
        null
    );

    const envMissing = useMemo(() => {
        // Client side check only. If missing, you still see the page.
        // Upload will show a clear error when it tries to build the client.
        return !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    }, []);

    function submit() {
        const payload = {
            platform,
            videoUrl: videoUrl.trim() || null,
            uploadedVideo: uploaded,
            aspect,
            style,
            videoType,
            instructions: instructions.trim(),
            tone,
            durationSeconds: duration,
        };

        onSubmit?.(payload);

        // If you already have an API endpoint for analysis, wire it here.
        // Keep this component UI-only by default.
        alert("Payload ready. Wire this to your analyze endpoint.");
    }

    return (
        <div className="w-full max-w-5xl mx-auto">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="text-white text-lg font-semibold">Analyze a video</div>

                {envMissing ? (
                    <div className="mt-3 rounded-lg border border-yellow-400/30 bg-yellow-500/10 p-3 text-xs text-yellow-100">
                        Supabase env vars are missing. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
                        Upload will fail until you add them.
                    </div>
                ) : null}

                <div className="mt-6">
                    <div className="text-sm text-white/80 mb-2">Select Platform</div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {platformOptions.map((p) => (
                            <Pill
                                key={p.value}
                                active={platform === p.value}
                                label={p.label}
                                onClick={() => setPlatform(p.value)}
                            />
                        ))}
                    </div>
                </div>

                <div className="mt-6">
                    <div className="text-sm text-white/80 mb-2">Video URL</div>
                    <input
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="Paste your youtube video URL here..."
                        className="w-full rounded-md bg-black/20 border border-white/10 px-3 py-2 text-sm text-white placeholder:text-white/30"
                    />
                    <div className="mt-2 text-xs text-white/40">
                        Videos longer than 5 minutes will be automatically summarized to fit within the 5-minute maximum output length.
                    </div>
                </div>

                <div className="mt-4">
                    <VideoUpload
                        bucket={defaultBucket}
                        folder={defaultFolder}
                        onUploaded={(r) => setUploaded(r)}
                    />
                    {uploaded?.publicUrl ? (
                        <div className="mt-2 text-xs text-white/50">
                            Uploaded: {uploaded.path}
                        </div>
                    ) : uploaded ? (
                        <div className="mt-2 text-xs text-white/50">
                            Uploaded: {uploaded.path} (bucket may be private, no public URL)
                        </div>
                    ) : null}
                </div>

                <div className="mt-8">
                    <div className="text-sm text-white/80 mb-2">Video Dimensions</div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {aspectOptions.map((a) => (
                            <Pill
                                key={a.value}
                                active={aspect === a.value}
                                label={a.label}
                                sub={a.hint}
                                onClick={() => setAspect(a.value)}
                            />
                        ))}
                    </div>
                </div>

                <div className="mt-8">
                    <div className="text-sm text-white/80 mb-2">Visual Aesthetic for Generated Scenes</div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {styleOptions.map((s) => (
                            <Pill
                                key={s.value}
                                active={style === s.value}
                                label={s.label}
                                sub={s.hint}
                                onClick={() => setStyle(s.value)}
                            />
                        ))}
                    </div>
                </div>

                <div className="mt-8">
                    <div className="text-sm text-white/80 mb-2">Video Type</div>
                    <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                        {videoTypeOptions.map((t) => (
                            <Pill
                                key={t.value}
                                active={videoType === t.value}
                                label={t.label}
                                onClick={() => setVideoType(t.value)}
                            />
                        ))}
                    </div>
                </div>

                <div className="mt-8">
                    <div className="text-sm text-white/80 mb-2">Video Content Instructions</div>
                    <textarea
                        value={instructions}
                        onChange={(e) => setInstructions(e.target.value)}
                        placeholder="Describe what this video is about or what you'd like to change. Try to explain in detail the content of the video."
                        rows={4}
                        maxLength={2000}
                        className="w-full rounded-md bg-black/20 border border-white/10 px-3 py-2 text-sm text-white placeholder:text-white/30"
                    />
                    <div className="mt-2 text-xs text-white/40">
                        {instructions.length}/2000
                    </div>
                </div>

                <div className="mt-8">
                    <div className="text-sm text-white/80 mb-2">Tone</div>
                    <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
                        {toneOptions.map((t) => (
                            <Pill
                                key={t.value}
                                active={tone === t.value}
                                label={t.label}
                                onClick={() => setTone(t.value)}
                            />
                        ))}
                    </div>
                </div>

                <div className="mt-6">
                    <div className="text-sm text-white/80 mb-2">Target Duration</div>
                    <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                        {durationOptions.map((d) => (
                            <Pill
                                key={d.value}
                                active={duration === d.value}
                                label={d.label}
                                onClick={() => setDuration(d.value)}
                            />
                        ))}
                    </div>
                </div>

                <div className="mt-8">
                    <button
                        type="button"
                        onClick={submit}
                        className="w-full py-3 rounded-md bg-indigo-600 text-white text-sm hover:bg-indigo-500"
                    >
                        Analyze Video &amp; Generate Script
                    </button>
                </div>
            </div>
        </div>
    );
}