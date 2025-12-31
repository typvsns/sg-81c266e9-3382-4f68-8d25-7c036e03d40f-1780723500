import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    Loader2,
    Youtube,
    Instagram,
    Music2,
    Check,
    Video,
    FileText,
    Wand2,
    Film,
    Sparkles,
    Crown,
} from "lucide-react";
import type { VideoAnalysisResult, Platform, ImageStyle, VideoType, VideoTone } from "@/types";
import { analyzeVideo } from "@/services/videoAnalysis";
import { useToast } from "@/hooks/use-toast";
import { v4 as uuidv4 } from "uuid";
import { UpgradePrompt } from "@/components/UpgradePrompt";
import { canGenerateVideo, getUserTier } from "@/services/tokenService";
import type { UserRole } from "@/types";
import { VideoUpload } from "@/components/VideoUpload";

interface VideoUrlInputProps {
    onAnalysisComplete: (data: VideoAnalysisResult) => void;
}

const imageStyles: Array<{
    id: ImageStyle;
    name: string;
    description: string;
    thumbnail: string;
}> = [
        { id: "cinematic", name: "Cinematic", description: "Movie-quality visuals with dramatic lighting and composition", thumbnail: "/style-cinematic.png" },
        { id: "minimal", name: "Minimal", description: "Clean, modern aesthetic with elegant simplicity", thumbnail: "/style-minimal.png" },
        { id: "vibrant", name: "Vibrant", description: "Bold, energetic colors that pop and grab attention", thumbnail: "/style-vibrant.png" },
        { id: "documentary", name: "Documentary", description: "Authentic, realistic style like professional photography", thumbnail: "/style-documentary.png" },
        { id: "animated", name: "Animated", description: "3D rendered look with Pixar-quality animation style", thumbnail: "/style-animated.png" },
        { id: "artistic", name: "Artistic", description: "Creative, expressive visuals with unique artistic flair", thumbnail: "/style-artistic.png" },
        { id: "anime", name: "Anime", description: "Japanese animation style with bold lines and vibrant colors", thumbnail: "/style-anime.png" },
        { id: "scary", name: "Scary", description: "Dark, horror-inspired visuals with dramatic shadows", thumbnail: "/style-scary.png" },
        { id: "watercolor", name: "Watercolor", description: "Soft, painted watercolor artistic look", thumbnail: "/style-watercolor.png" },
        { id: "pixel-art", name: "Pixel Art", description: "Retro 8-bit/16-bit video game style", thumbnail: "/style-pixel-art.png" },
        { id: "tattoo-flash", name: "Tattoo Flash", description: "Bold traditional tattoo art with thick outlines", thumbnail: "/style-tattoo-flash.png" },
        { id: "classic-movie", name: "Classic Movie", description: "Vintage cinema aesthetic with film grain", thumbnail: "/style-classic-movie.png" },
    ];

const videoTypes: Array<{ id: VideoType; label: string; icon: string }> = [
    { id: "history", label: "History", icon: "🏛️" },
    { id: "art", label: "Art", icon: "🎨" },
    { id: "science", label: "Science", icon: "🔬" },
    { id: "fun-facts", label: "Fun Facts", icon: "💡" },
    { id: "motivational", label: "Motivational", icon: "💪" },
    { id: "how-to", label: "How To", icon: "📋" },
    { id: "travel", label: "Travel", icon: "✈️" },
    { id: "life-hacks", label: "Life Hacks", icon: "⚡" },
    { id: "fitness", label: "Fitness", icon: "🏋️" },
    { id: "fantasy", label: "Fantasy", icon: "🐉" },
    { id: "cooking", label: "Cooking", icon: "👨‍🍳" },
];

const videoTones: Array<{ id: VideoTone; label: string; icon: string }> = [
    { id: "friendly", label: "Friendly", icon: "😊" },
    { id: "interesting", label: "Interesting", icon: "🤔" },
    { id: "formal", label: "Formal", icon: "🎩" },
    { id: "educational", label: "Educational", icon: "📚" },
    { id: "funny", label: "Funny", icon: "😂" },
    { id: "inspirational", label: "Inspirational", icon: "✨" },
    { id: "scary", label: "Scary", icon: "😱" },
];

const durationOptions = [
    { label: "30 seconds", value: 30 },
    { label: "45 seconds", value: 45 },
    { label: "1 min", value: 60 },
    { label: "1.5 mins", value: 90 },
    { label: "3 mins", value: 180 },
    { label: "5 mins (max)", value: 300 },
];

const analysisSteps = [
    { id: "fetch", label: "Fetching Video", description: "Downloading video data from platform", icon: Video, color: "from-blue-500 to-cyan-500" },
    { id: "transcribe", label: "Transcribing Audio", description: "Converting speech to text", icon: FileText, color: "from-purple-500 to-pink-500" },
    { id: "analyze", label: "Analyzing Content", description: "AI processing video structure", icon: Wand2, color: "from-orange-500 to-red-500" },
    { id: "hooks", label: "Generating Hook Options", description: "Creating engaging openings", icon: Sparkles, color: "from-green-500 to-emerald-500" },
    { id: "scripts", label: "Generating Script Options", description: "Crafting multiple versions", icon: Film, color: "from-yellow-500 to-amber-500" },
];

export function VideoUrlInput({ onAnalysisComplete }: VideoUrlInputProps) {
    const [url, setUrl] = useState("");
    const [platform, setPlatform] = useState < Platform > ("youtube");
    const [aspectRatio, setAspectRatio] = useState < "16:9" | "9:16" | "1:1" > ("9:16");
    const [imageStyle, setImageStyle] = useState < ImageStyle > ("cinematic");
    const [videoType, setVideoType] = useState < VideoType > ("fun-facts");
    const [videoTone, setVideoTone] = useState < VideoTone > ("friendly");
    const [targetDuration, setTargetDuration] = useState(60);
    const [contentInstructions, setContentInstructions] = useState("");
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
    const [userTier, setUserTier] = useState < UserRole > ("FREE");
    const [canGenerate, setCanGenerate] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        async function checkTier() {
            const tier = await getUserTier();
            setUserTier(tier.role);
            const canGen = await canGenerateVideo();
            setCanGenerate(canGen);
        }
        checkTier();
    }, []);

    const detectPlatform = (u: string): Platform => {
        if (u.includes("youtube.com/shorts") || u.includes("youtu.be/shorts")) return "youtube-shorts";
        if (u.includes("youtube.com") || u.includes("youtu.be")) return "youtube";
        if (u.includes("instagram.com")) return "instagram";
        if (u.includes("tiktok.com")) return "tiktok";
        return platform;
    };

    const handleUrlChange = (value: string) => {
        setUrl(value);
        const detected = detectPlatform(value);
        if (detected !== platform) setPlatform(detected);
    };

    const handleUploadComplete = (result: VideoAnalysisResult) => {
        if (result?.platform) {
            setPlatform(result.platform);
        }
        onAnalysisComplete(result);
    };

    const handleAnalyze = async () => {
        console.log("🔍 handleAnalyze called");
        console.log("📊 Current state:", { url, platform, canGenerate });

        const canGen = await canGenerateVideo();
        console.log("✅ Can generate video:", canGen);

        if (!canGen) {
            console.log("❌ Cannot generate - showing upgrade prompt");
            setShowUpgradePrompt(true);
            return;
        }

        if (!url.trim()) {
            toast({
                title: "URL Required",
                description: "Please enter a video URL to analyze, or upload a file below.",
                variant: "destructive",
            });
            return;
        }

        setIsAnalyzing(true);
        setCurrentStep(0);

        try {
            const progressInterval = setInterval(() => {
                setCurrentStep((prev) => (prev < analysisSteps.length - 1 ? prev + 1 : prev));
            }, 2000);

            const analysis = await analyzeVideo({
                projectId: "temp-project-id",
                url: url.trim(),
                platform,
            });

            clearInterval(progressInterval);
            setCurrentStep(analysisSteps.length - 1);

            const hookOptions = [
                "Did you know that this simple trick can change everything?",
                "What if I told you there's a better way to do this?",
                "This is something nobody talks about...",
                "You won't believe what happens next!",
                "Here's the truth they don't want you to know...",
                "Stop doing this right now - here's why:",
            ];

            const scriptOptions = [
                { id: "opt1", content: analysis.generatedScript || "Script option 1...", wordCount: 150, readTime: 60 },
                { id: "opt2", content: "Alternative version with different approach...", wordCount: 145, readTime: 58 },
                { id: "opt3", content: "Casual and conversational take...", wordCount: 160, readTime: 64 },
                { id: "opt4", content: "Educational and informative version...", wordCount: 155, readTime: 62 },
                { id: "opt5", content: "Story-driven narrative approach...", wordCount: 148, readTime: 59 },
                { id: "opt6", content: "Quick and punchy version...", wordCount: 140, readTime: 56 },
            ];

            const result: VideoAnalysisResult = {
                projectId: uuidv4(),
                platform,
                videoUrl: url.trim(),
                transcript: analysis.originalScript || "",
                originalScript: analysis.originalScript || "",
                duration: Number(analysis.metadata?.duration || 0),
                generatedScript: analysis.generatedScript || "",
                scenes: [],
                aspectRatio,
                imageStyle,
                videoType,
                videoTone,
                tone: videoTone,
                targetDuration,
                contentInstructions,
                hookOptions,
                scriptOptions,
            };

            setTimeout(() => {
                onAnalysisComplete(result);
                toast({
                    title: "Analysis Complete",
                    description: "Video analyzed successfully! Choose your hook and script in the next step.",
                });
            }, 500);
        } catch (error) {
            console.error("Analysis error:", error);
            toast({
                title: "Analysis Failed",
                description: error instanceof Error ? error.message : "Failed to analyze video",
                variant: "destructive",
            });
        } finally {
            setIsAnalyzing(false);
            setCurrentStep(0);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleAnalyze();
    };

    if (isAnalyzing) {
        return (
            <div className="min-h-[600px] flex items-center justify-center p-8">
                <div className="w-full max-w-5xl">
                    <h2 className="text-3xl font-bold text-white text-center mb-12">Analyzing Your Video</h2>

                    <div className="relative">
                        <div className="absolute top-16 left-0 right-0 h-1 bg-white/10">
                            <div
                                className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all duration-500"
                                style={{ width: `${(currentStep / (analysisSteps.length - 1)) * 100}%` }}
                            />
                        </div>

                        <div className="relative grid grid-cols-5 gap-4">
                            {analysisSteps.map((step, index) => {
                                const Icon = step.icon;
                                const isActive = index === currentStep;
                                const isComplete = index < currentStep;

                                return (
                                    <div key={step.id} className="flex flex-col items-center">
                                        <div
                                            className={`relative w-32 h-32 rounded-2xl border-2 flex flex-col items-center justify-center transition-all duration-500 ${isComplete
                                                    ? "border-green-500 bg-gradient-to-br from-green-500/20 to-emerald-500/20"
                                                    : isActive
                                                        ? `border-transparent bg-gradient-to-br ${step.color} shadow-lg shadow-current/50`
                                                        : "border-white/20 bg-white/5"
                                                }`}
                                        >
                                            {isComplete ? (
                                                <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center">
                                                    <Check className="w-8 h-8 text-white" />
                                                </div>
                                            ) : isActive ? (
                                                <>
                                                    <Icon className="w-12 h-12 text-white mb-2 animate-pulse" />
                                                    <Loader2 className="w-6 h-6 text-white animate-spin" />
                                                </>
                                            ) : (
                                                <Icon className="w-12 h-12 text-white/40" />
                                            )}
                                        </div>

                                        <div className="mt-4 text-center">
                                            <h3 className={`font-semibold mb-1 transition-colors ${isActive || isComplete ? "text-white" : "text-white/50"}`}>
                                                {step.label}
                                            </h3>
                                            <p className={`text-sm transition-colors ${isActive ? "text-cyan-200" : "text-white/40"}`}>
                                                {step.description}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mt-12 text-center">
                        <div className="text-5xl font-bold text-white mb-2">
                            {Math.round((currentStep / (analysisSteps.length - 1)) * 100)}%
                        </div>
                        <div className="text-cyan-200">Processing your video...</div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
            <UpgradePrompt open={showUpgradePrompt} onOpenChange={setShowUpgradePrompt} reason="video_limit" currentTier={userTier} />

            {!canGenerate && (
                <Alert className="mb-6 border-yellow-500/50 bg-yellow-500/10">
                    <Crown className="h-4 w-4 text-yellow-500" />
                    <AlertDescription className="text-yellow-200">
                        You've reached your video generation limit for this billing period.{" "}
                        <button onClick={() => setShowUpgradePrompt(true)} className="underline font-semibold hover:text-yellow-100">
                            Upgrade to continue
                        </button>
                    </AlertDescription>
                </Alert>
            )}

            <div className="space-y-8">
                <form onSubmit={handleSubmit} className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
                    <div className="mb-8">
                        <label className="block text-sm font-medium text-white mb-3">Select Platform</label>
                        <div className="grid grid-cols-4 gap-4">
                            {[
                                { id: "youtube", icon: Youtube, label: "YouTube", color: "red" },
                                { id: "instagram", icon: Instagram, label: "Instagram", color: "pink" },
                                { id: "tiktok", icon: Music2, label: "TikTok", color: "cyan" },
                                { id: "youtube-shorts", icon: Youtube, label: "YouTube Shorts", color: "red" },
                            ].map((p) => {
                                const Icon = p.icon;
                                return (
                                    <button
                                        key={p.id}
                                        type="button"
                                        onClick={() => setPlatform(p.id as Platform)}
                                        className={`p-4 rounded-lg border-2 transition-all ${platform === p.id ? "border-cyan-400 bg-cyan-400/20" : "border-white/20 bg-white/5 hover:border-white/40"
                                            }`}
                                    >
                                        <Icon className={`w-8 h-8 mx-auto mb-2 text-${p.color}-400`} />
                                        <span className="text-white font-medium text-sm">{p.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mb-8">
                        <label className="block text-sm font-medium text-white mb-3">Video URL</label>
                        <Input
                            type="url"
                            placeholder={`Paste your ${platform} video URL here...`}
                            value={url}
                            onChange={(e) => handleUrlChange(e.target.value)}
                            className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                        />
                        <p className="text-xs text-cyan-200 mt-2">
                            💡 Videos longer than 5 minutes will be automatically summarized to fit within the 5-minute maximum output length.
                        </p>

                        <div className="mt-4">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="h-px flex-1 bg-white/10" />
                                <div className="text-white/50 text-xs uppercase tracking-wide">Or upload a video</div>
                                <div className="h-px flex-1 bg-white/10" />
                            </div>

                            <VideoUpload onAnalysisComplete={handleUploadComplete} />
                        </div>
                    </div>

                    <div className="mb-8">
                        <label className="block text-sm font-medium text-white mb-3">Video Dimensions</label>
                        <div className="grid grid-cols-3 gap-4">
                            {[
                                { value: "9:16", label: "Vertical (9:16)", desc: "TikTok, Reels" },
                                { value: "16:9", label: "Horizontal (16:9)", desc: "YouTube" },
                                { value: "1:1", label: "Square (1:1)", desc: "Instagram" },
                            ].map((ratio) => (
                                <button
                                    key={ratio.value}
                                    type="button"
                                    onClick={() => setAspectRatio(ratio.value as "16:9" | "9:16" | "1:1")}
                                    className={`p-4 rounded-lg border-2 transition-all text-left ${aspectRatio === ratio.value ? "border-cyan-400 bg-cyan-400/20" : "border-white/20 bg-white/5 hover:border-white/40"
                                        }`}
                                >
                                    <div className="text-white font-medium mb-1">{ratio.label}</div>
                                    <div className="text-cyan-200 text-sm">{ratio.desc}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mb-8">
                        <label className="block text-sm font-medium text-white mb-3">Visual Aesthetic for Generated Scenes</label>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {imageStyles.map((style) => (
                                <button
                                    key={style.id}
                                    type="button"
                                    onClick={() => setImageStyle(style.id)}
                                    className={`relative rounded-lg overflow-hidden border-2 transition-all ${imageStyle === style.id ? "border-cyan-400 ring-2 ring-cyan-400/50" : "border-white/20 hover:border-white/40"
                                        }`}
                                >
                                    <div className="aspect-square relative">
                                        <Image src={style.thumbnail} alt={style.name} fill className="object-cover" sizes="(max-width: 768px) 50vw, 25vw" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

                                        {imageStyle === style.id && (
                                            <div className="absolute top-2 right-2 bg-cyan-400 rounded-full p-1">
                                                <Check className="w-4 h-4 text-white" />
                                            </div>
                                        )}

                                        <div className="absolute bottom-0 left-0 right-0 p-3">
                                            <h3 className="text-white font-bold mb-1 text-sm">{style.name}</h3>
                                            <p className="text-white/80 text-xs leading-tight">{style.description}</p>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mb-8">
                        <label className="block text-sm font-medium text-white mb-3">Video Type</label>
                        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                            {videoTypes.map((type) => (
                                <button
                                    key={type.id}
                                    type="button"
                                    onClick={() => setVideoType(type.id)}
                                    className={`p-3 rounded-lg border-2 transition-all ${videoType === type.id ? "border-cyan-400 bg-cyan-400/20" : "border-white/20 bg-white/5 hover:border-white/40"
                                        }`}
                                >
                                    <div className="text-2xl mb-1">{type.icon}</div>
                                    <div className="text-white text-xs font-medium">{type.label}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mb-8">
                        <label className="block text-sm font-medium text-white mb-3">Video Content Instructions</label>
                        <Textarea
                            placeholder="Describe what this video is about or what you'd like to change. Try to explain in detail the content of the video."
                            value={contentInstructions}
                            onChange={(e) => setContentInstructions(e.target.value.slice(0, 2000))}
                            className="bg-white/10 border-white/20 text-white placeholder:text-white/40 min-h-[100px]"
                        />
                        <div className="flex justify-between mt-2">
                            <p className="text-xs text-white/60">Subject or description of what the video is about or what you would like to change.</p>
                            <p className="text-xs text-white/60">{contentInstructions.length}/2000</p>
                        </div>
                    </div>

                    <div className="mb-8">
                        <label className="block text-sm font-medium text-white mb-3">Tone & Duration</label>

                        <div className="mb-4">
                            <p className="text-sm text-white/80 mb-2">Select the tone of your new video:</p>
                            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
                                {videoTones.map((tone) => (
                                    <button
                                        key={tone.id}
                                        type="button"
                                        onClick={() => setVideoTone(tone.id)}
                                        className={`p-3 rounded-lg border-2 transition-all ${videoTone === tone.id ? "border-cyan-400 bg-cyan-400/20" : "border-white/20 bg-white/5 hover:border-white/40"
                                            }`}
                                    >
                                        <div className="text-2xl mb-1">{tone.icon}</div>
                                        <div className="text-white text-xs font-medium">{tone.label}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <p className="text-sm text-white/80 mb-2">Target Duration:</p>
                            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                                {durationOptions.map((option) => (
                                    <button
                                        key={option.value}
                                        type="button"
                                        onClick={() => setTargetDuration(option.value)}
                                        className={`p-3 rounded-lg border-2 transition-all ${targetDuration === option.value ? "border-cyan-400 bg-cyan-400/20" : "border-white/20 bg-white/5 hover:border-white/40"
                                            }`}
                                    >
                                        <div className="text-white text-sm font-medium">{option.label}</div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <Button
                        type="submit"
                        disabled={!url.trim() || isAnalyzing}
                        className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-semibold"
                        size="lg"
                    >
                        {isAnalyzing ? (
                            <>
                                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                Analyzing...
                            </>
                        ) : (
                            "Analyze Video & Generate Script"
                        )}
                    </Button>
                </form>
            </div>
        </>
    );
}