// src/components/VideoUrlInput.tsx
import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
    Upload,
    Link as LinkIcon,
    Loader2,
    CheckCircle2,
    AlertTriangle,
    Youtube,
    Instagram,
    Music2,
    Clapperboard,
} from "lucide-react";
import VideoUpload from "@/components/VideoUpload";

type Props = {
    onAnalysisComplete: (result: any) => void;
};

type Mode = "url" | "upload";

type Platform = "youtube" | "instagram" | "tiktok" | "shorts";

type Aspect = "9:16" | "16:9" | "1:1";

type Tone = "friendly" | "interesting" | "formal" | "educational" | "funny" | "inspirational" | "scary";

type VideoType =
    | "history"
    | "art"
    | "science"
    | "fun-facts"
    | "motivational"
    | "how-to"
    | "travel"
    | "life-hacks"
    | "fitness"
    | "fantasy"
    | "cooking";

type ImageStyle =
    | "cinematic"
    | "minimal"
    | "vibrant"
    | "documentary"
    | "animated"
    | "artistic"
    | "anime"
    | "scary"
    | "watercolor"
    | "pixel-art"
    | "tattoo-flash"
    | "classic-movie";

const IMAGE_STYLE_LABELS: Record<ImageStyle, { title: string; subtitle: string }> = {
    cinematic: { title: "Cinematic", subtitle: "Movie-quality visuals with dramatic lighting and composition" },
    minimal: { title: "Minimal", subtitle: "Clean, modern aesthetic with elegant simplicity" },
    vibrant: { title: "Vibrant", subtitle: "Bold, energetic colors that pop and grab attention" },
    documentary: { title: "Documentary", subtitle: "Authentic, realistic style like professional photography" },
    animated: { title: "Animated", subtitle: "3D rendered look with Pixar-quality animation style" },
    artistic: { title: "Artistic", subtitle: "Creative, expressive visuals with unique artistic flair" },
    anime: { title: "Anime", subtitle: "Japanese animation style with bold lines and vibrant colors" },
    scary: { title: "Scary", subtitle: "Dark, horror-inspired visuals with dramatic shadows" },
    watercolor: { title: "Watercolor", subtitle: "Soft, painted watercolor artistic look" },
    "pixel-art": { title: "Pixel Art", subtitle: "Retro 8-bit / 16-bit video game style" },
    "tattoo-flash": { title: "Tattoo Flash", subtitle: "Bold traditional tattoo art with thick outlines" },
    "classic-movie": { title: "Classic Movie", subtitle: "Vintage cinema aesthetic with film grain" },
};

export function VideoUrlInput({ onAnalysisComplete }: Props) {
    const { toast } = useToast();

    const [platform, setPlatform] = useState < Platform > ("youtube");
    const [mode, setMode] = useState < Mode > ("url");

    const [videoUrl, setVideoUrl] = useState("");
    const [uploadedVideoUrl, setUploadedVideoUrl] = useState < string | null > (null);

    const [aspectRatio, setAspectRatio] = useState < Aspect > ("9:16");
    const [imageStyle, setImageStyle] = useState < ImageStyle > ("cinematic");
    const [videoType, setVideoType] = useState < VideoType > ("fun-facts");
    const [tone, setTone] = useState < Tone > ("friendly");
    const [duration, setDuration] = useState < number > (60);
    const [instructions, setInstructions] = useState < string > ("");

    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState < "idle" | "ready" | "error" > ("idle");
    const [errorMsg, setErrorMsg] = useState < string | null > (null);

    const effectiveUrl = useMemo(() => {
        if (mode === "upload") return uploadedVideoUrl || "";
        return videoUrl || "";
    }, [mode, uploadedVideoUrl, videoUrl]);

    const canAnalyze = useMemo(() => !!effectiveUrl && !loading, [effectiveUrl, loading]);

    const platformLabel = useMemo(() => {
        if (platform === "youtube") return "YouTube";
        if (platform === "instagram") return "Instagram";
        if (platform === "tiktok") return "TikTok";
        return "YouTube Shorts";
    }, [platform]);

    const analyze = async () => {
        setLoading(true);
        setErrorMsg(null);
        setStatus("idle");

        try {
            // 1) Fetch video metadata / transcript
            const fetchRes = await fetch("/api/fetch-video", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    url: effectiveUrl,
                    platform: platformLabel,
                }),
            });

            if (!fetchRes.ok) {
                const err = await fetchRes.json().catch(() => null);
                throw new Error(err?.error || `Fetch failed (${fetchRes.status})`);
            }

            const fetchData = await fetchRes.json();

            // 2) Analyze transcript and generate hooks/scripts
            const analyzeRes = await fetch("/api/analyze-script", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    transcript: fetchData.transcript,
                    projectId: fetchData.projectId,
                    duration,
                    videoType,
                    videoTone: tone,
                    contentInstructions: instructions,
                }),
            });

            if (!analyzeRes.ok) {
                const err = await analyzeRes.json().catch(() => null);
                throw new Error(err?.error || `Analyze failed (${analyzeRes.status})`);
            }

            const analyzeData = await analyzeRes.json();

            const result = {
                ...analyzeData,
                ...fetchData,
                imageStyle,
                videoType,
                videoTone: tone,
                aspectRatio,
                targetDuration: duration,
                contentInstructions: instructions,
            };

            setStatus("ready");
            onAnalysisComplete(result);

            toast({ title: "Analysis complete", description: "Script generated successfully." });
        } catch (e: any) {
            const msg = e?.message || "Something went wrong";
            setStatus("error");
            setErrorMsg(msg);
            toast({ title: "Error", description: msg, variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md p-6 md:p-8">
            <div className="space-y-8">
                <div className="space-y-3">
                    <div className="text-sm text-white/70">Select Platform</div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <button
                            type="button"
                            onClick={() => setPlatform("youtube")}
                            className={`rounded-xl border px-4 py-4 text-left transition ${platform === "youtube" ? "border-cyan-400/70 bg-cyan-400/10" : "border-white/10 bg-white/5"
                                }`}
                        >
                            <div className="flex items-center gap-2 text-white">
                                <Youtube className="h-5 w-5" />
                                <div className="font-medium">YouTube</div>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => setPlatform("instagram")}
                            className={`rounded-xl border px-4 py-4 text-left transition ${platform === "instagram" ? "border-cyan-400/70 bg-cyan-400/10" : "border-white/10 bg-white/5"
                                }`}
                        >
                            <div className="flex items-center gap-2 text-white">
                                <Instagram className="h-5 w-5" />
                                <div className="font-medium">Instagram</div>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => setPlatform("tiktok")}
                            className={`rounded-xl border px-4 py-4 text-left transition ${platform === "tiktok" ? "border-cyan-400/70 bg-cyan-400/10" : "border-white/10 bg-white/5"
                                }`}
                        >
                            <div className="flex items-center gap-2 text-white">
                                <Music2 className="h-5 w-5" />
                                <div className="font-medium">TikTok</div>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => setPlatform("shorts")}
                            className={`rounded-xl border px-4 py-4 text-left transition ${platform === "shorts" ? "border-cyan-400/70 bg-cyan-400/10" : "border-white/10 bg-white/5"
                                }`}
                        >
                            <div className="flex items-center gap-2 text-white">
                                <Clapperboard className="h-5 w-5" />
                                <div className="font-medium">YouTube Shorts</div>
                            </div>
                        </button>
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="text-sm text-white/70">Video URL</div>
                    <Input
                        value={videoUrl}
                        onChange={(e) => {
                            setVideoUrl(e.target.value);
                            setStatus("idle");
                            setErrorMsg(null);
                        }}
                        placeholder="Paste your youtube video URL here..."
                        className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                    />
                    <div className="text-xs text-white/50">
                        Videos longer than 5 minutes will be automatically summarized to fit within the 5-minute maximum output
                        length.
                    </div>

                    <div className="mt-3">
                        <VideoUpload
                            bucket="videos"
                            folder="uploads"
                            onUploaded={(args) => {
                                setUploadedVideoUrl(args.publicUrl);
                                setMode("upload");
                                setStatus("ready");
                                setErrorMsg(null);
                                toast({ title: "Upload complete", description: "Video uploaded and ready to analyze." });
                            }}
                            label="Choose File"
                        />

                        {uploadedVideoUrl ? <div className="mt-2 text-xs text-white/60 break-all">{uploadedVideoUrl}</div> : null}
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="text-sm text-white/70">Video Dimensions</div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <button
                            type="button"
                            onClick={() => setAspectRatio("9:16")}
                            className={`rounded-xl border px-4 py-4 text-left transition ${aspectRatio === "9:16" ? "border-cyan-400/70 bg-cyan-400/10" : "border-white/10 bg-white/5"
                                }`}
                        >
                            <div className="text-white font-medium">Vertical (9:16)</div>
                            <div className="text-xs text-white/60">TikTok, Reels</div>
                        </button>

                        <button
                            type="button"
                            onClick={() => setAspectRatio("16:9")}
                            className={`rounded-xl border px-4 py-4 text-left transition ${aspectRatio === "16:9" ? "border-cyan-400/70 bg-cyan-400/10" : "border-white/10 bg-white/5"
                                }`}
                        >
                            <div className="text-white font-medium">Horizontal (16:9)</div>
                            <div className="text-xs text-white/60">YouTube</div>
                        </button>

                        <button
                            type="button"
                            onClick={() => setAspectRatio("1:1")}
                            className={`rounded-xl border px-4 py-4 text-left transition ${aspectRatio === "1:1" ? "border-cyan-400/70 bg-cyan-400/10" : "border-white/10 bg-white/5"
                                }`}
                        >
                            <div className="text-white font-medium">Square (1:1)</div>
                            <div className="text-xs text-white/60">Instagram</div>
                        </button>
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="text-sm text-white/70">Visual Aesthetic for Generated Scenes</div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {(Object.keys(IMAGE_STYLE_LABELS) as ImageStyle[]).map((key) => {
                            const selected = imageStyle === key;
                            const meta = IMAGE_STYLE_LABELS[key];

                            return (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setImageStyle(key)}
                                    className={`rounded-xl border p-4 text-left transition ${selected ? "border-cyan-400/70 bg-cyan-400/10" : "border-white/10 bg-white/5"
                                        }`}
                                >
                                    <div className="text-white font-medium">{meta.title}</div>
                                    <div className="mt-1 text-xs text-white/60 leading-snug">{meta.subtitle}</div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="text-sm text-white/70">Video Type</div>

                    <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                        {(
                            [
                                ["history", "History"],
                                ["art", "Art"],
                                ["science", "Science"],
                                ["fun-facts", "Fun Facts"],
                                ["motivational", "Motivational"],
                                ["how-to", "How To"],
                                ["travel", "Travel"],
                                ["life-hacks", "Life Hacks"],
                                ["fitness", "Fitness"],
                                ["fantasy", "Fantasy"],
                                ["cooking", "Cooking"],
                            ] as Array<[VideoType, string]>
                        ).map(([val, label]) => {
                            const selected = videoType === val;
                            return (
                                <button
                                    key={val}
                                    type="button"
                                    onClick={() => setVideoType(val)}
                                    className={`rounded-xl border px-3 py-3 text-sm text-left transition ${selected ? "border-cyan-400/70 bg-cyan-400/10 text-white" : "border-white/10 bg-white/5 text-white/80"
                                        }`}
                                >
                                    {label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="text-sm text-white/70">Video Content Instructions</div>
                    <Textarea
                        value={instructions}
                        onChange={(e) => setInstructions(e.target.value)}
                        placeholder="Describe what this video is about or what you'd like to change. Try to explain in detail the content of the video."
                        className="min-h-[120px] bg-white/5 border-white/10 text-white placeholder:text-white/40"
                    />
                    <div className="text-xs text-white/50">{instructions.length}/2000</div>
                </div>

                <div className="space-y-3">
                    <div className="text-sm text-white/70">Tone and Duration</div>

                    <div className="space-y-3">
                        <div className="text-xs text-white/60">Select the tone of your new video</div>
                        <div className="grid grid-cols-3 md:grid-cols-7 gap-3">
                            {(
                                [
                                    ["friendly", "Friendly"],
                                    ["interesting", "Interesting"],
                                    ["formal", "Formal"],
                                    ["educational", "Educational"],
                                    ["funny", "Funny"],
                                    ["inspirational", "Inspirational"],
                                    ["scary", "Scary"],
                                ] as Array<[Tone, string]>
                            ).map(([val, label]) => {
                                const selected = tone === val;
                                return (
                                    <button
                                        key={val}
                                        type="button"
                                        onClick={() => setTone(val)}
                                        className={`rounded-xl border px-3 py-3 text-sm text-left transition ${selected ? "border-cyan-400/70 bg-cyan-400/10 text-white" : "border-white/10 bg-white/5 text-white/80"
                                            }`}
                                    >
                                        {label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="text-xs text-white/60">Target duration</div>
                        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                            {[
                                [30, "30 seconds"],
                                [45, "45 seconds"],
                                [60, "1 min"],
                                [90, "1.5 mins"],
                                [180, "3 mins"],
                                [300, "5 mins (max)"],
                            ].map(([val, label]) => {
                                const selected = duration === val;
                                return (
                                    <button
                                        key={val}
                                        type="button"
                                        onClick={() => setDuration(val as number)}
                                        className={`rounded-xl border px-3 py-3 text-sm text-left transition ${selected ? "border-cyan-400/70 bg-cyan-400/10 text-white" : "border-white/10 bg-white/5 text-white/80"
                                            }`}
                                    >
                                        {label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="pt-2">
                    <Button
                        type="button"
                        disabled={!canAnalyze}
                        onClick={analyze}
                        className="w-full gap-2 bg-blue-600 hover:bg-blue-700 text-white"
                    >
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                        Analyze Video and Generate Script
                    </Button>

                    <div className="mt-3 flex items-center gap-3">
                        {status === "ready" && !errorMsg ? (
                            <div className="flex items-center gap-2 text-sm text-emerald-400">
                                <CheckCircle2 className="h-4 w-4" />
                                Ready
                            </div>
                        ) : null}

                        {status === "error" && errorMsg ? (
                            <div className="flex items-center gap-2 text-sm text-red-400">
                                <AlertTriangle className="h-4 w-4" />
                                {errorMsg}
                            </div>
                        ) : null}

                        <div className="ml-auto text-xs text-white/40">
                            Mode: {mode === "upload" ? "Upload" : "URL"} {effectiveUrl ? "(source set)" : ""}
                        </div>
                    </div>

                    <div className="mt-2 text-xs text-white/40">
                        Allow attribute will take precedence over allowfullscreen. You can ignore that warning.
                    </div>
                </div>

                <div className="hidden">
                    {/* Buttons below keep icons referenced so tree-shaking does not break builds in some setups */}
                    <LinkIcon className="h-4 w-4" />
                    <Upload className="h-4 w-4" />
                </div>
            </div>
        </div>
    );
}