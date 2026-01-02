// src/components/VideoUrlInput.tsx
import React, { useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Upload, Link as LinkIcon, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";

import VideoUpload from "@/components/VideoUpload";
import { analyzeScriptFromVideoUrl } from "@/services/analyze-script";

// --- Custom Colorful Icons ---

const YouTubeIcon = ({ size = 24, color = "#FF0000" }: { size?: number; color?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} xmlns="http://www.w3.org/2000/svg">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
);

const InstagramIcon = ({ size = 24 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="instaGrad" x1="2" y1="21" x2="22" y2="3" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#f09433" />
                <stop offset="0.25" stopColor="#e6683c" />
                <stop offset="0.5" stopColor="#dc2743" />
                <stop offset="0.75" stopColor="#cc2366" />
                <stop offset="1" stopColor="#bc1888" />
            </linearGradient>
        </defs>
        <path
            d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0z"
            fill="url(#instaGrad)"
        />
        <path d="M12 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8z" fill="url(#instaGrad)" />
        <path d="M18.406 4.155a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" fill="url(#instaGrad)" />
    </svg>
);

const TikTokIcon = ({ size = 24 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="#000000" xmlns="http://www.w3.org/2000/svg">
        <path
            d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"
            fill="#FFFFFF"
        />
    </svg>
);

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
    platform?: string;
    setPlatform?: (v: string) => void;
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

type PlatformOption = { id: string; label: string; icon: React.ReactNode };
type AspectOption = { id: string; label: string; sub: string };
type VisualOption = { id: string; label: string; sub: string; previewUrl: string };
type ChipOption = { id: string; label: string; icon: string };

const PLATFORM_OPTIONS: PlatformOption[] = [
    { id: "youtube", label: "YouTube", icon: <YouTubeIcon size={28} /> },
    { id: "instagram", label: "Instagram", icon: <InstagramIcon size={28} /> },
    { id: "tiktok", label: "TikTok", icon: <TikTokIcon size={28} /> },
    { id: "youtube_shorts", label: "YouTube Shorts", icon: <YouTubeIcon size={28} /> },
];

const ASPECT_OPTIONS: AspectOption[] = [
    { id: "9:16", label: "Vertical (9:16)", sub: "TikTok, Reels" },
    { id: "16:9", label: "Horizontal (16:9)", sub: "YouTube" },
    { id: "1:1", label: "Square (1:1)", sub: "Instagram" },
];

const VISUAL_OPTIONS: VisualOption[] = [
    { id: "cinematic", label: "Cinematic", sub: "Movie quality visuals with dramatic lighting", previewUrl: "/style-cinematic.png?auto=format&fit=crop&w=800&q=70" },
    { id: "minimal", label: "Minimal", sub: "Clean, modern aesthetic with simplicity", previewUrl: "/style-minimal.png?auto=format&fit=crop&w=800&q=70" },
    { id: "vibrant", label: "Vibrant", sub: "Bold, energetic colors that pop", previewUrl: "/style-vibrant.png?auto=format&fit=crop&w=800&q=70" },
    { id: "documentary", label: "Documentary", sub: "Authentic, realistic style like photography", previewUrl: "/style-documentary.png?auto=format&fit=crop&w=800&q=70" },
    { id: "animated", label: "Animated", sub: "3D rendered look with animation feel", previewUrl: "/style-animated.png?auto=format&fit=crop&w=800&q=70" },
    { id: "artistic", label: "Artistic", sub: "Creative, expressive visuals with flair", previewUrl: "/style-artistic.png?auto=format&fit=crop&w=800&q=70" },
    { id: "anime", label: "Anime", sub: "Bold lines and vibrant animation style", previewUrl: "/style-anime.png?auto=format&fit=crop&w=800&q=70" },
    { id: "scary", label: "Scary", sub: "Dark, horror inspired visuals with shadows", previewUrl: "/style-scary.png?auto=format&fit=crop&w=800&q=70" },
    { id: "watercolor", label: "Watercolor", sub: "Soft, painted watercolor look", previewUrl: "/style-watercolor.png?auto=format&fit=crop&w=800&q=70" },
    { id: "pixel", label: "Pixel Art", sub: "Retro 8 bit style video game look", previewUrl: "/style-pixel-art.png?auto=format&fit=crop&w=800&q=70" },
    { id: "tattoo", label: "Tattoo Flash", sub: "Bold traditional tattoo art with outlines", previewUrl: "/style-tattoo-flash.png?auto=format&fit=crop&w=800&q=70" },
    { id: "classic", label: "Classic Movie", sub: "Vintage cinema aesthetic with film grain", previewUrl: "/style-classic-movie.png?auto=format&fit=crop&w=800&q=70" },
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
    const setPlatform = props.setPlatform ?? setLocalPlatform;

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

    const bucket = props.bucket || "general";

    const parseDuration = (d: string): number => {
        if (d.includes("30")) return 30;
        if (d.includes("45")) return 45;
        if (d.includes("1.5")) return 90;
        if (d.includes("1 min")) return 60;
        if (d.includes("3 mins")) return 180;
        if (d.includes("5 mins")) return 300;
        return 60;
    };

    const effectiveUrl = useMemo(() => {
        if (activeMode === "upload") return uploadedVideoUrl || "";
        return videoUrl || "";
    }, [activeMode, uploadedVideoUrl, videoUrl]);

    const canAnalyze = useMemo(() => {
        return !!effectiveUrl && !loading;
    }, [effectiveUrl, loading]);

    const detectPlatform = (url: string) => {
        const lower = url.toLowerCase();
        if (lower.includes("youtube.com/shorts")) return "youtube_shorts";
        if (lower.includes("youtube.com") || lower.includes("youtu.be")) return "youtube";
        if (lower.includes("instagram.com")) return "instagram";
        if (lower.includes("tiktok.com")) return "tiktok";
        return null;
    };

    const onUploaded = (args: { publicUrl: string; storagePath: string; originalName: string }) => {
        setUploadedVideoUrl(args.publicUrl);
        setStatus("ready");
        setErrorMsg(null);

        toast({
            title: "Upload complete",
            description: "Video uploaded and ready to analyze.",
        });
    };

    const onCleared = () => {
        setUploadedVideoUrl(null);
        setStatus("idle");
        setErrorMsg(null);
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
                duration: parseDuration(duration),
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
            
            // Parse error for better user guidance
            let toastTitle = "Error";
            let toastDescription = msg;
            
            if (msg.includes("rate limited") || msg.includes("429")) {
                toastTitle = "Rate Limited";
                toastDescription = "TikTok has temporarily blocked requests. Please use the Upload option or try again later.";
            } else if (msg.includes("Download blocked") || msg.includes("Received HTML")) {
                toastTitle = "Download Blocked";
                toastDescription = "The video cannot be downloaded directly. Please use the Upload option instead.";
            } else if (msg.includes("private") || msg.includes("age-restricted")) {
                toastTitle = "Video Unavailable";
                toastDescription = "This video may be private or restricted. Try uploading it directly.";
            }
            
            toast({ 
                title: toastTitle, 
                description: toastDescription, 
                variant: "destructive" 
            });
        } finally {
            setLoading(false);
        }
    };

    const switchToUpload = () => {
        setActiveMode("upload");
        setErrorMsg(null);
        setStatus("idle");
    };

    const Chip = ({ option, selected, onClick }: { option: ChipOption; selected: boolean; onClick: () => void }) => {
        return (
            <button
                type="button"
                onClick={onClick}
                className={[
                    "flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm transition",
                    selected ? "border-cyan-400/70 bg-cyan-500/10 shadow-[0_0_0_1px_rgba(34,211,238,0.25)]" : "border-white/10 bg-white/5 hover:bg-white/10",
                ].join(" ")}
            >
                <Icon icon={option.icon} width={18} height={18} />
                <span className="text-white/90">{option.label}</span>
            </button>
        );
    };

    const VisualCard = ({ option, selected, onClick }: { option: VisualOption; selected: boolean; onClick: () => void }) => {
        return (
            <button
                type="button"
                onClick={onClick}
                className={[
                    "relative overflow-hidden rounded-xl border aspect-square text-left transition",
                    selected ? "border-cyan-400/70 shadow-[0_0_0_1px_rgba(34,211,238,0.25)]" : "border-white/10 hover:border-white/20",
                ].join(" ")}
            >
                <img src={option.previewUrl} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-black/20" />
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-3">
                    <div className="flex items-center justify-between gap-2">
                        <div className="text-white font-semibold">{option.label}</div>
                        {selected ? <div className="rounded-full bg-cyan-400/20 px-2 py-1 text-xs text-cyan-200">Selected</div> : null}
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
                                            selected ? "border-cyan-400/70 bg-cyan-500/10 shadow-[0_0_0_1px_rgba(34,211,238,0.25)]" : "border-white/10 bg-white/5 hover:bg-white/10",
                                        ].join(" ")}
                                    >
                                        {p.icon}
                                        <span className="text-white/90">{p.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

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
                                            const val = e.target.value;
                                            setVideoUrl(val);
                                            setStatus("idle");
                                            setErrorMsg(null);

                                            const detected = detectPlatform(val);
                                            if (detected) {
                                                setPlatform(detected);
                                            }
                                        }}
                                        placeholder="Paste your video URL here..."
                                    />
                                    <div className="text-xs text-white/60">
                                        Videos longer than 5 minutes will be automatically summarized to fit within the 5 minute maximum output length.
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <VideoUpload bucket={bucket} folder="uploads" onUploaded={onUploaded} onCleared={onCleared} label="Choose File" />
                                </div>
                            )}
                        </div>
                    </div>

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
                                            selected ? "border-cyan-400/70 bg-cyan-500/10 shadow-[0_0_0_1px_rgba(34,211,238,0.25)]" : "border-white/10 bg-white/5 hover:bg-white/10",
                                        ].join(" ")}
                                    >
                                        <div className="text-white/90 font-medium">{a.label}</div>
                                        <div className="text-xs text-white/60 mt-1">{a.sub}</div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <div className="text-sm text-white/80 mb-3">Visual Aesthetic for Generated Scenes</div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {VISUAL_OPTIONS.map((v) => (
                                <VisualCard key={v.id} option={v} selected={style === v.id} onClick={() => setStyle(v.id)} />
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="text-sm text-white/80 mb-3">Video Type</div>
                        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                            {VIDEO_TYPE_OPTIONS.map((o) => (
                                <Chip key={o.id} option={o} selected={videoType === o.id} onClick={() => setVideoType(o.id)} />
                            ))}
                        </div>
                    </div>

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

                    <div>
                        <div className="text-sm text-white/80 mb-3">Tone and Duration</div>

                        <div className="text-xs text-white/60 mb-2">Select the tone of your new video</div>
                        <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
                            {TONE_OPTIONS.map((o) => (
                                <Chip key={o.id} option={o} selected={tone === o.id} onClick={() => setTone(o.id)} />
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
                                            selected ? "border-cyan-400/70 bg-cyan-500/10 shadow-[0_0_0_1px_rgba(34,211,238,0.25)]" : "border-white/10 bg-white/5 hover:bg-white/10",
                                        ].join(" ")}
                                    >
                                        <span className="text-white/90">{d.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="pt-2">
                        <div className="flex items-center gap-3">
                            <Button type="button" disabled={!canAnalyze} onClick={analyze} className="w-full gap-2">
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
                                <div className="flex-1 space-y-2">
                                    <div className="flex items-start gap-2 text-sm text-red-400">
                                        <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                                        <div className="flex-1">
                                            <div className="font-medium">
                                                {errorMsg.includes("rate limited") || errorMsg.includes("429") 
                                                    ? "Rate Limited" 
                                                    : errorMsg.includes("Download blocked") || errorMsg.includes("Received HTML")
                                                    ? "Download Blocked"
                                                    : "Error"}
                                            </div>
                                            <div className="text-xs text-red-300/80 mt-1">
                                                {errorMsg}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {activeMode === "url" && (
                                        <Button 
                                            type="button" 
                                            variant="outline" 
                                            size="sm" 
                                            onClick={switchToUpload}
                                            className="w-full gap-2 border-cyan-400/30 bg-cyan-500/10 hover:bg-cyan-500/20"
                                        >
                                            <Upload className="h-4 w-4" />
                                            Switch to Upload Instead
                                        </Button>
                                    )}
                                </div>
                            ) : null}

                            {!errorMsg && (
                                <div className="ml-auto text-xs text-white/50">Mode: {activeMode === "url" ? "URL" : "Upload"}</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default VideoUrlInput;
