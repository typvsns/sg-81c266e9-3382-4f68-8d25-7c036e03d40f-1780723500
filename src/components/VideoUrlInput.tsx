// src/components/VideoUrlInput.tsx
import React, { useMemo, useState } from "react";
import Image from "next/image";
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
    Sparkles,
    Film,
    Landmark,
    Palette,
    FlaskConical,
    Lightbulb,
    Dumbbell,
    ClipboardList,
    Plane,
    Zap,
    UtensilsCrossed,
    GraduationCap,
    Laugh,
    Ghost,
    Brain,
} from "lucide-react";

import VideoUpload from "@/components/VideoUpload";
import { analyzeScriptFromVideoUrl } from "@/services/analyze-script";
import { fetchVideoDetails } from "@/services/fetch-video";

type AnalysisResult = {
    transcript?: string;
    summary?: string;
    script?: string;
    title?: string;
    scenes?: any[];
    [key: string]: any;
};

type Props = {
    onAnalysisComplete: (result: AnalysisResult) => void;
    bucket?: string;
};

type Platform = "youtube" | "instagram" | "tiktok" | "youtube_shorts";
type Aspect = "9:16" | "16:9" | "1:1";

const TiktokIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <path
            fill="currentColor"
            d="M34.2 7.7c1.8 3.2 4.6 5.3 8 5.6v7.1c-3.3.1-6.6-1-9.4-3.1v14.3c0 8-6.5 14.5-14.5 14.5S3.8 39.1 3.8 31.1 10.3 16.6 18.3 16.6c.9 0 1.7.1 2.5.2v7.7c-.8-.3-1.6-.5-2.5-.5-3.9 0-7.1 3.2-7.1 7.1s3.2 7.1 7.1 7.1 7.1-3.2 7.1-7.1V1.9h6.8c.2 2.1.6 4 2 5.8Z"
        />
    </svg>
);

const ShortsIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <path
            fill="currentColor"
            d="M19.6 9.4c2.7-1.6 6.1-1.6 8.8 0l7.5 4.4c2.7 1.6 4.4 4.5 4.4 7.6v5.2c0 3.1-1.7 6-4.4 7.6l-7.5 4.4c-2.7 1.6-6.1 1.6-8.8 0l-7.5-4.4c-2.7-1.6-4.4-4.5-4.4-7.6v-5.2c0-3.1 1.7-6 4.4-7.6l7.5-4.4Zm1.7 10.5v13.9l12-6.9-12-7Z"
        />
    </svg>
);

export function VideoUrlInput({ onAnalysisComplete, bucket = "videos" }: Props) {
    const { toast } = useToast();

    const [platform, setPlatform] = useState < Platform > ("youtube");
    const [activeMode, setActiveMode] = useState < "url" | "upload" > ("url");

    const [videoUrl, setVideoUrl] = useState("");
    const [uploadedVideoUrl, setUploadedVideoUrl] = useState < string | null > (null);

    const [aspectRatio, setAspectRatio] = useState < Aspect > ("9:16");
    const [imageStyle, setImageStyle] = useState < string > ("cinematic");
    const [videoType, setVideoType] = useState < string > ("fun_facts");
    const [tone, setTone] = useState < string > ("friendly");
    const [duration, setDuration] = useState < string > ("1min");
    const [instructions, setInstructions] = useState < string > ("");

    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState < "idle" | "ready" | "error" > ("idle");
    const [errorMsg, setErrorMsg] = useState < string | null > (null);

    const effectiveUrl = useMemo(() => {
        if (activeMode === "upload") return uploadedVideoUrl || "";
        return videoUrl || "";
    }, [activeMode, uploadedVideoUrl, videoUrl]);

    const canAnalyze = useMemo(() => {
        return !!effectiveUrl && !loading;
    }, [effectiveUrl, loading]);

    const platformLabel = useMemo(() => {
        if (platform === "youtube") return "YouTube";
        if (platform === "instagram") return "Instagram";
        if (platform === "tiktok") return "TikTok";
        return "YouTube Shorts";
    }, [platform]);

    const styleCards = useMemo(
        () => [
            { key: "cinematic", title: "Cinematic", desc: "Movie quality visuals with dramatic lighting and composition.", img: "/style-cinematic.png" },
            { key: "minimal", title: "Minimal", desc: "Clean, modern aesthetic with elegant simplicity.", img: "/style-minimal.png" },
            { key: "vibrant", title: "Vibrant", desc: "Bold, energetic colors that pop and grab attention.", img: "/style-vibrant.png" },
            { key: "documentary", title: "Documentary", desc: "Authentic, realistic style like professional photography.", img: "/style-documentary.png" },
            { key: "animated", title: "Animated", desc: "3D rendered look with Pixar quality animation style.", img: "/style-animated.png" },
            { key: "artistic", title: "Artistic", desc: "Creative, expressive visuals with unique artistic flair.", img: "/style-artistic.png" },
            { key: "anime", title: "Anime", desc: "Japanese animation style with bold lines and vibrant colors.", img: "/style-anime.png" },
            { key: "scary", title: "Scary", desc: "Dark, horror inspired visuals with dramatic shadows.", img: "/style-scary.png" },
            { key: "watercolor", title: "Watercolor", desc: "Soft, painted watercolor artistic look.", img: "/style-watercolor.png" },
            { key: "pixel_art", title: "Pixel Art", desc: "Retro 8 bit and 16 bit video game style.", img: "/style-pixel-art.png" },
            { key: "tattoo_flash", title: "Tattoo Flash", desc: "Bold traditional tattoo art with thick outlines.", img: "/style-tattoo-flash.png" },
            { key: "classic_movie", title: "Classic Movie", desc: "Vintage cinema aesthetic with film grain.", img: "/style-classic-movie.png" },
        ],
        []
    );

    const videoTypeCards = useMemo(
        () => [
            { key: "history", label: "History", icon: Landmark },
            { key: "art", label: "Art", icon: Palette },
            { key: "science", label: "Science", icon: FlaskConical },
            { key: "fun_facts", label: "Fun Facts", icon: Lightbulb },
            { key: "motivational", label: "Motivational", icon: Dumbbell },
            { key: "how_to", label: "How To", icon: ClipboardList },
            { key: "travel", label: "Travel", icon: Plane },
            { key: "life_hacks", label: "Life Hacks", icon: Zap },
            { key: "fitness", label: "Fitness", icon: Dumbbell },
            { key: "fantasy", label: "Fantasy", icon: Sparkles },
            { key: "cooking", label: "Cooking", icon: UtensilsCrossed },
        ],
        []
    );

    const toneCards = useMemo(
        () => [
            { key: "friendly", label: "Friendly", icon: (p: any) => <span {...p}>🙂</span> },
            { key: "interesting", label: "Interesting", icon: Brain },
            { key: "formal", label: "Formal", icon: Film },
            { key: "educational", label: "Educational", icon: GraduationCap },
            { key: "funny", label: "Funny", icon: Laugh },
            { key: "inspirational", label: "Inspirational", icon: Sparkles },
            { key: "scary", label: "Scary", icon: Ghost },
        ],
        []
    );

    const durationPills = useMemo(
        () => [
            { key: "30s", label: "30 seconds" },
            { key: "45s", label: "45 seconds" },
            { key: "1min", label: "1 min" },
            { key: "1_5min", label: "1.5 mins" },
            { key: "3min", label: "3 mins" },
            { key: "5min", label: "5 mins (max)" },
        ],
        []
    );

    const onUploaded = (args: { publicUrl: string; storagePath: string }) => {
        setUploadedVideoUrl(args.publicUrl);
        setStatus("ready");
        setErrorMsg(null);
        toast({ title: "Upload complete", description: "Video uploaded and ready to analyze." });
    };

    const analyze = async () => {
        setLoading(true);
        setErrorMsg(null);

        try {
            await fetchVideoDetails({ url: effectiveUrl, platform: platformLabel });

            const result = await analyzeScriptFromVideoUrl({
                url: effectiveUrl,
                platform: platformLabel,
                style: imageStyle,
                videoType,
                tone,
                duration,
                instructions,
                aspectRatio,
            });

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
        <div className="w-full">
            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur p-6 md:p-7">
                <div className="space-y-6">
                    <div>
                        <div className="text-sm text-white/80 mb-3">Select Platform</div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            <button
                                type="button"
                                onClick={() => setPlatform("youtube")}
                                className={`rounded-xl border px-4 py-4 text-left transition ${platform === "youtube" ? "border-cyan-400/60 bg-cyan-400/10" : "border-white/10 bg-white/5 hover:bg-white/10"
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
                                className={`rounded-xl border px-4 py-4 text-left transition ${platform === "instagram" ? "border-cyan-400/60 bg-cyan-400/10" : "border-white/10 bg-white/5 hover:bg-white/10"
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
                                className={`rounded-xl border px-4 py-4 text-left transition ${platform === "tiktok" ? "border-cyan-400/60 bg-cyan-400/10" : "border-white/10 bg-white/5 hover:bg-white/10"
                                    }`}
                            >
                                <div className="flex items-center gap-2 text-white">
                                    <TiktokIcon className="h-5 w-5" />
                                    <div className="font-medium">TikTok</div>
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => setPlatform("youtube_shorts")}
                                className={`rounded-xl border px-4 py-4 text-left transition ${platform === "youtube_shorts" ? "border-cyan-400/60 bg-cyan-400/10" : "border-white/10 bg-white/5 hover:bg-white/10"
                                    }`}
                            >
                                <div className="flex items-center gap-2 text-white">
                                    <ShortsIcon className="h-5 w-5" />
                                    <div className="font-medium">YouTube Shorts</div>
                                </div>
                            </button>
                        </div>
                    </div>

                    <div>
                        <div className="text-sm text-white/80 mb-2">Video URL</div>
                        <Input
                            value={videoUrl}
                            onChange={(e) => {
                                setVideoUrl(e.target.value);
                                setStatus("idle");
                                setErrorMsg(null);
                                setActiveMode("url");
                            }}
                            placeholder="Paste your video URL here..."
                            className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                        />
                        <div className="mt-2 text-xs text-white/50">
                            Videos longer than 5 minutes will be automatically summarized to fit within the 5 minute maximum output length.
                        </div>

                        <div className="mt-4 flex flex-col gap-3">
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-white/80">Or upload a video file</div>
                                <div className="flex items-center gap-2 text-xs text-white/50">
                                    <span className={`inline-flex items-center gap-1 ${activeMode === "url" ? "text-white/70" : "text-white/40"}`}>
                                        <LinkIcon className="h-3.5 w-3.5" /> Mode: URL
                                    </span>
                                    <span className="text-white/30">|</span>
                                    <span className={`inline-flex items-center gap-1 ${activeMode === "upload" ? "text-white/70" : "text-white/40"}`}>
                                        <Upload className="h-3.5 w-3.5" /> Mode: Upload
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-col md:flex-row items-start md:items-center gap-3">
                                <VideoUpload
                                    bucket={bucket}
                                    folder="uploads"
                                    onUploaded={(args) => {
                                        setActiveMode("upload");
                                        onUploaded(args);
                                    }}
                                    label="Choose File"
                                />

                                {uploadedVideoUrl ? (
                                    <div className="text-xs text-white/60 break-all">{uploadedVideoUrl}</div>
                                ) : (
                                    <div className="text-xs text-white/40">No file chosen</div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div>
                        <div className="text-sm text-white/80 mb-3">Video Dimensions</div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <button
                                type="button"
                                onClick={() => setAspectRatio("9:16")}
                                className={`rounded-xl border px-4 py-4 text-left transition ${aspectRatio === "9:16" ? "border-cyan-400/60 bg-cyan-400/10" : "border-white/10 bg-white/5 hover:bg-white/10"
                                    }`}
                            >
                                <div className="text-white font-medium">Vertical (9:16)</div>
                                <div className="text-xs text-white/50 mt-1">TikTok, Reels</div>
                            </button>

                            <button
                                type="button"
                                onClick={() => setAspectRatio("16:9")}
                                className={`rounded-xl border px-4 py-4 text-left transition ${aspectRatio === "16:9" ? "border-cyan-400/60 bg-cyan-400/10" : "border-white/10 bg-white/5 hover:bg-white/10"
                                    }`}
                            >
                                <div className="text-white font-medium">Horizontal (16:9)</div>
                                <div className="text-xs text-white/50 mt-1">YouTube</div>
                            </button>

                            <button
                                type="button"
                                onClick={() => setAspectRatio("1:1")}
                                className={`rounded-xl border px-4 py-4 text-left transition ${aspectRatio === "1:1" ? "border-cyan-400/60 bg-cyan-400/10" : "border-white/10 bg-white/5 hover:bg-white/10"
                                    }`}
                            >
                                <div className="text-white font-medium">Square (1:1)</div>
                                <div className="text-xs text-white/50 mt-1">Instagram</div>
                            </button>
                        </div>
                    </div>

                    <div>
                        <div className="text-sm text-white/80 mb-3">Visual Aesthetic for Generated Scenes</div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {styleCards.map((s) => {
                                const selected = imageStyle === s.key;
                                return (
                                    <button
                                        key={s.key}
                                        type="button"
                                        onClick={() => setImageStyle(s.key)}
                                        className={`overflow-hidden rounded-xl border text-left transition ${selected ? "border-cyan-400/60 bg-cyan-400/10" : "border-white/10 bg-white/5 hover:bg-white/10"
                                            }`}
                                    >
                                        <div className="relative h-24 w-full">
                                            <Image
                                                src={s.img}
                                                alt={s.title}
                                                fill
                                                sizes="(min-width: 768px) 25vw, 50vw"
                                                className="object-cover"
                                                priority={s.key === "cinematic"}
                                            />
                                            {selected ? (
                                                <div className="absolute top-2 left-2 inline-flex items-center justify-center rounded-full bg-cyan-400/80 text-black h-6 w-6">
                                                    <CheckCircle2 className="h-4 w-4" />
                                                </div>
                                            ) : null}
                                        </div>
                                        <div className="p-3">
                                            <div className="text-white font-medium">{s.title}</div>
                                            <div className="mt-1 text-xs text-white/55 leading-snug">{s.desc}</div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <div className="text-sm text-white/80 mb-3">Video Type</div>
                        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                            {videoTypeCards.map((t) => {
                                const Icon = t.icon;
                                const selected = videoType === t.key;
                                return (
                                    <button
                                        key={t.key}
                                        type="button"
                                        onClick={() => setVideoType(t.key)}
                                        className={`rounded-xl border px-3 py-3 text-center transition ${selected ? "border-cyan-400/60 bg-cyan-400/10" : "border-white/10 bg-white/5 hover:bg-white/10"
                                            }`}
                                    >
                                        <div className="flex flex-col items-center gap-2">
                                            <Icon className="h-5 w-5 text-white" />
                                            <div className="text-xs text-white/80">{t.label}</div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <div className="text-sm text-white/80 mb-2">Video Content Instructions</div>
                        <Textarea
                            value={instructions}
                            onChange={(e) => setInstructions(e.target.value)}
                            placeholder="Describe what this video is about or what you'd like to change. Try to explain in detail the content of the video."
                            className="min-h-[120px] bg-white/5 border-white/10 text-white placeholder:text-white/40"
                            maxLength={2000}
                        />
                        <div className="mt-1 text-xs text-white/50">{instructions.length}/2000</div>
                    </div>

                    <div>
                        <div className="text-sm text-white/80 mb-3">Tone and Duration</div>

                        <div className="grid grid-cols-2 md:grid-cols-7 gap-3 mb-4">
                            {toneCards.map((t) => {
                                const selected = tone === t.key;
                                const IconAny: any = t.icon;
                                return (
                                    <button
                                        key={t.key}
                                        type="button"
                                        onClick={() => setTone(t.key)}
                                        className={`rounded-xl border px-3 py-3 text-center transition ${selected ? "border-cyan-400/60 bg-cyan-400/10" : "border-white/10 bg-white/5 hover:bg-white/10"
                                            }`}
                                    >
                                        <div className="flex flex-col items-center gap-2">
                                            {typeof IconAny === "function" && t.key === "friendly" ? (
                                                <span className="text-lg">🙂</span>
                                            ) : (
                                                <IconAny className="h-5 w-5 text-white" />
                                            )}
                                            <div className="text-xs text-white/80">{t.label}</div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="text-sm text-white/70 mb-2">Target duration</div>
                        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                            {durationPills.map((d) => {
                                const selected = duration === d.key;
                                return (
                                    <button
                                        key={d.key}
                                        type="button"
                                        onClick={() => setDuration(d.key)}
                                        className={`rounded-xl border px-3 py-3 text-center text-sm transition ${selected ? "border-cyan-400/60 bg-cyan-400/10 text-white" : "border-white/10 bg-white/5 hover:bg-white/10 text-white/80"
                                            }`}
                                    >
                                        {d.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="pt-2">
                        <Button type="button" disabled={!canAnalyze} onClick={analyze} className="w-full gap-2">
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                            Analyze Video and Generate Script
                        </Button>

                        <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center gap-3">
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
                            </div>

                            <div className="text-xs text-white/40">
                                Mode: {activeMode === "url" ? "URL" : "Upload"}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default VideoUrlInput;