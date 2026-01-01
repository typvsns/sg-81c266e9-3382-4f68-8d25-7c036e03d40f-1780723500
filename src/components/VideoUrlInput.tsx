// src/components/VideoUrlInput.tsx
import React, { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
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
} from "lucide-react";

import VideoUpload from "@/components/VideoUpload";
import { analyzeScriptFromVideoUrl } from "@/services/analyze-script";

type AnalysisResult = {
    transcript?: string;
    summary?: string;
    script?: string;
    title?: string;
    scenes?: any[];
    imageStyle?: string;
    videoType?: string;
    videoTone?: string;
    aspectRatio?: string;
    targetDuration?: string;
    contentInstructions?: string;
    projectId?: string;
    originalScript?: string;
    [key: string]: any;
};

type Props = {
    onAnalysisComplete: (result: AnalysisResult) => void;

    // Optional controlled props (if you ever want Create.tsx to control these)
    platform?: string;
    videoUrl?: string;
    setVideoUrl?: (v: string) => void;

    uploadedVideoUrl?: string | null;
    setUploadedVideoUrl?: (v: string | null) => void;

    style?: string;
    setStyle?: (v: string) => void;

    videoType?: string;
    setVideoType?: (v: string) => void;

    tone?: string;
    setTone?: (v: string) => void;

    duration?: string;
    setDuration?: (v: string) => void;

    instructions?: string;
    setInstructions?: (v: string) => void;

    aspectRatio?: string;
    setAspectRatio?: (v: string) => void;

    bucket?: string;
};

type PlatformOption = {
    id: string;
    label: string;
    icon: string;
};

type AspectOption = {
    id: string;
    label: string;
    sub: string;
};

type VisualOption = {
    id: string;
    label: string;
    sub: string;
    previewUrl: string;
};

type ChipOption = {
    id: string;
    label: string;
    icon: string;
};

const PLATFORM_OPTIONS: PlatformOption[] = [
    { id: "youtube", label: "YouTube", icon: "twemoji:play-button" },
    { id: "instagram", label: "Instagram", icon: "twemoji:camera" },
    { id: "tiktok", label: "TikTok", icon: "twemoji:musical-note" },
    { id: "youtube_shorts", label: "YouTube Shorts", icon: "twemoji:movie-camera" },
];

const ASPECT_OPTIONS: AspectOption[] = [
    { id: "9:16", label: "Vertical (9:16)", sub: "TikTok, Reels" },
    { id: "16:9", label: "Horizontal (16:9)", sub: "YouTube" },
    { id: "1:1", label: "Square (1:1)", sub: "Instagram" },
];

const VISUAL_AESTHETICS = [
  {
    id: "cinematic",
    label: "Cinematic",
    description: "Movie quality visuals with dramatic lighting and composition",
    image: "/style-cinematic.png",
  },
  {
    id: "minimal",
    label: "Minimal",
    description: "Clean modern aesthetic with elegant simplicity",
    image: "/style-minimal.png",
  },
  {
    id: "vibrant",
    label: "Vibrant",
    description: "Bold energetic colors that pop and grab attention",
    image: "/style-vibrant.png",
  },
  {
    id: "documentary",
    label: "Documentary",
    description: "Authentic realistic style like professional photography",
    image: "/style-documentary.png",
  },
  {
    id: "animated",
    label: "Animated",
    description: "3D rendered look with Pixar quality animation style",
    image: "/style-animated.png",
  },
  {
    id: "artistic",
    label: "Artistic",
    description: "Creative expressive visuals with unique artistic flair",
    image: "/style-artistic.png",
  },
  {
    id: "anime",
    label: "Anime",
    description: "Japanese animation style with bold lines and vibrant colors",
    image: "/style-anime.png",
  },
  {
    id: "scary",
    label: "Scary",
    description: "Dark horror inspired visuals with dramatic shadows",
    image: "/style-scary.png",
  },
  {
    id: "watercolor",
    label: "Watercolor",
    description: "Soft painted watercolor artistic look",
    image: "/style-watercolor.png",
  },
  {
    id: "pixel-art",
    label: "Pixel Art",
    description: "Retro 8 bit 16 bit video game style",
    image: "/style-pixel-art.png",
  },
  {
    id: "tattoo-flash",
    label: "Tattoo Flash",
    description: "Bold traditional tattoo art with thick outlines",
    image: "/style-tattoo-flash.png",
  },
  {
    id: "classic-movie",
    label: "Classic Movie",
    description: "Vintage cinema aesthetic with film grain",
    image: "/style-classic-movie.png",
  },
];

const VIDEO_TYPE_OPTIONS: ChipOption[] = [
    { id: "history", label: "History", icon: "twemoji:classical-building" },
    { id: "art", label: "Art", icon: "twemoji:artist-palette" },
    { id: "science", label: "Science", icon: "twemoji:test-tube" },
    { id: "fun_facts", label: "Fun Facts", icon: "twemoji:light-bulb" },
    { id: "motivational", label: "Motivational", icon: "twemoji:flexed-biceps" },
    { id: "how_to", label: "How To", icon: "twemoji:clipboard" },
    { id: "travel", label: "Travel", icon: "twemoji:airplane" },
    { id: "life_hacks", label: "Life Hacks", icon: "twemoji:zap" },
    { id: "fitness", label: "Fitness", icon: "twemoji:person-lifting-weights" },
    { id: "fantasy", label: "Fantasy", icon: "twemoji:crystal-ball" },
    { id: "cooking", label: "Cooking", icon: "twemoji:shallow-pan-of-food" },
];

const TONE_OPTIONS: ChipOption[] = [
    { id: "friendly", label: "Friendly", icon: "twemoji:slightly-smiling-face" },
    { id: "interesting", label: "Interesting", icon: "twemoji:thinking-face" },
    { id: "formal", label: "Formal", icon: "twemoji:necktie" },
    { id: "educational", label: "Educational", icon: "twemoji:graduation-cap" },
    { id: "funny", label: "Funny", icon: "twemoji:face-with-tears-of-joy" },
    { id: "inspirational", label: "Inspirational", icon: "twemoji:sparkles" },
    { id: "scary", label: "Scary", icon: "twemoji:face-screaming-in-fear" },
];

const DURATION_OPTIONS = [
    { id: "30", label: "30 seconds", value: "30 seconds" },
    { id: "45", label: "45 seconds", value: "45 seconds" },
    { id: "60", label: "1 min", value: "1 min" },
    { id: "90", label: "1.5 mins", value: "1.5 mins" },
    { id: "180", label: "3 mins", value: "3 mins" },
    { id: "300", label: "5 mins (max)", value: "5 mins (max)" },
];

export function VideoUrlInput(props: Props) {
    const { toast } = useToast();

    // Internal state (used when not controlled from parent)
    const [localPlatform, setLocalPlatform] = useState < string > (props.platform || "youtube");
    const [localVideoUrl, setLocalVideoUrl] = useState < string > (props.videoUrl || "");
    const [localUploadedUrl, setLocalUploadedUrl] = useState < string | null > (props.uploadedVideoUrl || null);

    const [activeMode, setActiveMode] = useState < "url" | "upload" > ("url");

    const [localAspect, setLocalAspect] = useState < string > (props.aspectRatio || "9:16");
    const [localStyle, setLocalStyle] = useState < string > (props.style || "cinematic");
    const [localVideoType, setLocalVideoType] = useState < string > (props.videoType || "fun_facts");
    const [localTone, setLocalTone] = useState < string > (props.tone || "friendly");
    const [localDuration, setLocalDuration] = useState < string > (props.duration || "1 min");
    const [localInstructions, setLocalInstructions] = useState < string > (props.instructions || "");

    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState < "idle" | "ready" | "error" > ("idle");
    const [errorMsg, setErrorMsg] = useState < string | null > (null);

    const platform = props.platform ?? localPlatform;
    const setPlatform = (v: string) => {
        setLocalPlatform(v);
    };

    const videoUrl = props.videoUrl ?? localVideoUrl;
    const setVideoUrl = props.setVideoUrl ?? setLocalVideoUrl;

    const uploadedVideoUrl = props.uploadedVideoUrl ?? localUploadedUrl;
    const setUploadedVideoUrl = props.setUploadedVideoUrl ?? setLocalUploadedUrl;

    const aspectRatio = props.aspectRatio ?? localAspect;
    const setAspectRatio = props.setAspectRatio ?? setLocalAspect;

    const style = props.style ?? localStyle;
    const setStyle = props.setStyle ?? setLocalStyle;

    const videoType = props.videoType ?? localVideoType;
    const setVideoType = props.setVideoType ?? setLocalVideoType;

    const tone = props.tone ?? localTone;
    const setTone = props.setTone ?? setLocalTone;

    const duration = props.duration ?? localDuration;
    const setDuration = props.setDuration ?? setLocalDuration;

    const instructions = props.instructions ?? localInstructions;
    const setInstructions = props.setInstructions ?? setLocalInstructions;

    const bucket = props.bucket || "videos";

    const effectiveUrl = useMemo(() => {
        if (activeMode === "upload") return uploadedVideoUrl || "";
        return videoUrl || "";
    }, [activeMode, uploadedVideoUrl, videoUrl]);

    const canAnalyze = useMemo(() => {
        return !!effectiveUrl && !loading;
    }, [effectiveUrl, loading]);

    const onUploaded = (args: { publicUrl: string; storagePath: string }) => {
        setUploadedVideoUrl(args.publicUrl);
        setStatus("ready");
        setErrorMsg(null);
        toast({
            title: "Upload complete",
            description: "Video uploaded and ready to analyze.",
        });
    };

    const analyze = async () => {
        setLoading(true);
        setErrorMsg(null);

        try {

            const result = await analyzeScriptFromVideoUrl({
                url: effectiveUrl,
                platform,
                style,
                videoType,
                tone,
                duration,
                instructions,
                aspectRatio,
            });

            setStatus("ready");
            props.onAnalysisComplete(result);

            toast({
                title: "Analysis complete",
                description: "Script generated successfully.",
            });
        } catch (e: any) {
            const msg = e?.message || "Something went wrong";
            setStatus("error");
            setErrorMsg(msg);
            toast({ title: "Error", description: msg, variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    const Chip = ({
        option,
        selected,
        onClick,
    }: {
        option: ChipOption;
        selected: boolean;
        onClick: () => void;
    }) => {
        return (
            <button
                type="button"
                onClick={onClick}
                className={[
                    "flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm transition",
                    selected
                        ? "border-cyan-400/70 bg-cyan-500/10 shadow-[0_0_0_1px_rgba(34,211,238,0.25)]"
                        : "border-white/10 bg-white/5 hover:bg-white/10",
                ].join(" ")}
            >
                <Icon icon={option.icon} width={18} height={18} />
                <span className="text-white/90">{option.label}</span>
            </button>
        );
    };

    const VisualCard = ({
        option,
        selected,
        onClick,
    }: {
        option: VisualOption;
        selected: boolean;
        onClick: () => void;
    }) => {
        return (
            <button
                type="button"
                onClick={onClick}
                className={[
                    "relative overflow-hidden rounded-xl border aspect-square text-left transition",
                    selected
                        ? "border-cyan-400/70 shadow-[0_0_0_1px_rgba(34,211,238,0.25)]"
                        : "border-white/10 hover:border-white/20",
                ].join(" ")}
            >
                <img
                    src={option.previewUrl}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                    loading="lazy"
                />

                <div className="absolute inset-0 bg-black/20" />

                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 p-3">
                    <div className="flex items-center justify-between gap-2">
                        <div className="text-white font-semibold">{option.label}</div>
                        {selected ? (
                            <div className="rounded-full bg-cyan-400/20 px-2 py-1 text-xs text-cyan-200">
                                Selected
                            </div>
                        ) : null}
                    </div>
                    <div className="mt-1 text-xs text-white/80">{option.sub}</div>
                </div>
            </button>
        );
    };

    return (
        <div className="w-full">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                <div className="space-y-8">
                    {/* Platform */}
                    <div>
                        <div className="text-sm text-white/80 mb-3">Select Platform</div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {PLATFORM_OPTIONS.map((p) => {
                                const selected = platform === p.id;
                                return (
                                    <button
                                        key={p.id}
                                        type="button"
                                        onClick={() => setPlatform(p.id)}
                                        className={[
                                            "flex items-center justify-center gap-2 rounded-xl border px-4 py-4 transition",
                                            selected
                                                ? "border-cyan-400/70 bg-cyan-500/10 shadow-[0_0_0_1px_rgba(34,211,238,0.25)]"
                                                : "border-white/10 bg-white/5 hover:bg-white/10",
                                        ].join(" ")}
                                    >
                                        <Icon icon={p.icon} width={20} height={20} />
                                        <span className="text-white/90">{p.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* URL or Upload */}
                    <div>
                        <div className="text-sm text-white/80 mb-3">Video URL</div>

                        <div className="flex w-full overflow-hidden rounded-lg border border-white/10 bg-white/5">
                            <button
                                type="button"
                                className={[
                                    "flex flex-1 items-center justify-center gap-2 px-3 py-2 text-sm transition",
                                    activeMode === "url" ? "bg-white/10" : "hover:bg-white/10",
                                ].join(" ")}
                                onClick={() => setActiveMode("url")}
                            >
                                <LinkIcon className="h-4 w-4" />
                                Paste URL
                            </button>
                            <button
                                type="button"
                                className={[
                                    "flex flex-1 items-center justify-center gap-2 px-3 py-2 text-sm transition",
                                    activeMode === "upload" ? "bg-white/10" : "hover:bg-white/10",
                                ].join(" ")}
                                onClick={() => setActiveMode("upload")}
                            >
                                <Upload className="h-4 w-4" />
                                Upload
                            </button>
                        </div>

                        <div className="mt-4">
                            {activeMode === "url" ? (
                                <div className="space-y-2">
                                    <Input
                                        value={videoUrl}
                                        onChange={(e) => {
                                            setVideoUrl(e.target.value);
                                            setStatus("idle");
                                            setErrorMsg(null);
                                        }}
                                        placeholder="Paste your video URL here..."
                                    />
                                    <div className="text-xs text-white/60">
                                        Videos longer than 5 minutes will be automatically summarized to fit within the 5 minute maximum output length.
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <VideoUpload
                                        bucket={bucket}
                                        folder="uploads"
                                        onUploaded={onUploaded}
                                        label="Choose File"
                                    />
                                    {uploadedVideoUrl ? (
                                        <div className="text-xs text-white/60 break-all">{uploadedVideoUrl}</div>
                                    ) : null}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Video Dimensions */}
                    <div>
                        <div className="text-sm text-white/80 mb-3">Video Dimensions</div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {ASPECT_OPTIONS.map((a) => {
                                const selected = aspectRatio === a.id;
                                return (
                                    <button
                                        key={a.id}
                                        type="button"
                                        onClick={() => setAspectRatio(a.id)}
                                        className={[
                                            "rounded-xl border p-4 text-left transition",
                                            selected
                                                ? "border-cyan-400/70 bg-cyan-500/10 shadow-[0_0_0_1px_rgba(34,211,238,0.25)]"
                                                : "border-white/10 bg-white/5 hover:bg-white/10",
                                        ].join(" ")}
                                    >
                                        <div className="text-white/90 font-medium">{a.label}</div>
                                        <div className="text-xs text-white/60 mt-1">{a.sub}</div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Visual Aesthetic */}
                    <div>
                        <div className="text-sm text-white/80 mb-3">Visual Aesthetic for Generated Scenes</div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {VISUAL_OPTIONS.map((v) => (
                                <VisualCard
                                    key={v.id}
                                    option={v}
                                    selected={style === v.id}
                                    onClick={() => setStyle(v.id)}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Video Type */}
                    <div>
                        <div className="text-sm text-white/80 mb-3">Video Type</div>
                        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                            {VIDEO_TYPE_OPTIONS.map((o) => (
                                <Chip
                                    key={o.id}
                                    option={o}
                                    selected={videoType === o.id}
                                    onClick={() => setVideoType(o.id)}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Instructions */}
                    <div>
                        <div className="text-sm text-white/80 mb-3">Video Content Instructions</div>
                        <Textarea
                            value={instructions}
                            onChange={(e) => setInstructions(e.target.value)}
                            placeholder="Describe what this video is about or what you'd like to change. Try to explain in detail the content of the video."
                            className="min-h-[120px]"
                            maxLength={2000}
                        />
                        <div className="mt-2 flex items-center justify-between text-xs text-white/50">
                            <span>Subject or description of what the video is about or what you would like to change.</span>
                            <span>{instructions.length}/2000</span>
                        </div>
                    </div>

                    {/* Tone and Duration */}
                    <div>
                        <div className="text-sm text-white/80 mb-3">Tone and Duration</div>

                        <div className="text-xs text-white/60 mb-2">Select the tone of your new video</div>
                        <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
                            {TONE_OPTIONS.map((o) => (
                                <Chip
                                    key={o.id}
                                    option={o}
                                    selected={tone === o.id}
                                    onClick={() => setTone(o.id)}
                                />
                            ))}
                        </div>

                        <div className="mt-6 text-xs text-white/60 mb-2">Target duration</div>
                        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                            {DURATION_OPTIONS.map((d) => {
                                const selected = duration === d.value;
                                return (
                                    <button
                                        key={d.id}
                                        type="button"
                                        onClick={() => setDuration(d.value)}
                                        className={[
                                            "rounded-xl border px-3 py-3 text-sm transition",
                                            selected
                                                ? "border-cyan-400/70 bg-cyan-500/10 shadow-[0_0_0_1px_rgba(34,211,238,0.25)]"
                                                : "border-white/10 bg-white/5 hover:bg-white/10",
                                        ].join(" ")}
                                    >
                                        <span className="text-white/90">{d.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Analyze */}
                    <div className="pt-2">
                        <div className="flex items-center gap-3">
                            <Button
                                type="button"
                                disabled={!canAnalyze}
                                onClick={analyze}
                                className="w-full gap-2"
                            >
                                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                                Analyze Video and Generate Script
                            </Button>
                        </div>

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

                            <div className="ml-auto text-xs text-white/50">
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