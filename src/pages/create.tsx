import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import Head from "next/head";
import LandingNavigation from "@/components/LandingNavigation";
import { VideoUrlInput } from "@/components/VideoUrlInput";
import { ScriptEditor } from "@/components/ScriptEditor";
import StyleCustomizer from "@/components/StyleCustomizer";
import VideoPreview from "@/components/VideoPreview";
import VideoGenerator from "@/components/VideoGenerator";
import HookScriptSelector from "@/components/HookScriptSelector";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { getUserBalance, canGenerateVideo } from "@/services/tokenService";
import type { UserBalance } from "@/types";
import type {
    VideoAnalysisResult,
    Scene,
    StyleOptions,
} from "@/types";
import { VideoUpload } from "@/components/VideoUpload";

export default function Create() {
    const router = useRouter();
    const { toast } = useToast();

    const [step, setStep] = useState(0);
    const [analysisResult, setAnalysisResult] = useState < VideoAnalysisResult | null > (null);
    const [scenes, setScenes] = useState < Scene[] > ([]);
    const [script, setScript] = useState("");
    const [styleOptions, setStyleOptions] = useState < StyleOptions > ({
        theme: "dark",
        imageStyle: "cinematic",
        voiceId: "21m00Tcm4TlvDq8ikWAM",
        voiceoverStyle: "professional",
        music: "upbeat",
        transitionSpeed: 1,
        musicVolume: 0.1,
        captionStyle: "modern",
        captionPosition: "center",
        captionSize: "medium",
        aspectRatio: "9:16",
        stillMotion: "cinematic",
        transition: "fade",
        captionSettings: {
            fontStyle: "bold-impact",
            fontSize: 24,
            fontWeight: "bold",
            fontColor: "#FFFFFF",
            position: "center",
            textShadow: {
                enabled: true,
                color: "#000000",
                blur: 4,
                offset: 2,
            },
            stroke: {
                enabled: true,
                color: "#000000",
                width: 2,
            },
        },
    });

    const [user, setUser] = useState < any > (null);
    const [tokenBalance, setTokenBalance] = useState < UserBalance | null > (null);
    const [loadingBalance, setLoadingBalance] = useState(false);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
            if (session?.user) loadTokenBalance();
        });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
            if (session?.user) loadTokenBalance();
        });

        return () => subscription.unsubscribe();
    }, []);

    const loadTokenBalance = async () => {
        setLoadingBalance(true);
        try {
            const balance = await getUserBalance();
            setTokenBalance(balance);
        } catch (error) {
            console.error("Error loading token balance:", error);
        } finally {
            setLoadingBalance(false);
        }
    };

    const handleAnalysisComplete = (result: VideoAnalysisResult) => {
        setAnalysisResult(result);
        setStyleOptions((prev) => ({
            ...prev,
            imageStyle: result.imageStyle,
            videoType: result.videoType,
            videoTone: result.videoTone,
            aspectRatio: result.aspectRatio,
            targetDuration: result.targetDuration,
            contentInstructions: result.contentInstructions,
        }));
        setStep(1);
    };

    const handleHookScriptComplete = (selectedHook: string, selectedScript: string) => {
        if (!analysisResult) return;

        const fullScript = `${selectedHook}\n\n${selectedScript}`;
        setScript(fullScript);

        const initialScenes: Scene[] = [
            {
                id: "1",
                index: 0,
                description: selectedHook,
                duration: 5,
                narration: selectedHook,
                movement: "static",
            },
            ...selectedScript
                .split(". ")
                .slice(0, 4)
                .map((sentence, idx) => ({
                    id: String(idx + 2),
                    index: idx + 1,
                    description: sentence,
                    duration: 5,
                    narration: sentence,
                    movement: "static",
                })),
        ];

        setScenes(initialScenes);
        setStep(2);
    };

    const handleScriptUpdate = (newScript: string, newScenes: Scene[]) => {
        setScript(newScript);
        setScenes(newScenes);
        setStep(3);
    };

    const handleStyleUpdate = (newStyles: StyleOptions) => {
        setStyleOptions(newStyles);
        setStep(4);
    };

    const handleProceedToGeneration = async () => {
        const canGenerate = await canGenerateVideo();
        if (!canGenerate) {
            toast({
                title: "Insufficient Videos",
                description:
                    "You don't have enough videos remaining. Please upgrade your plan or purchase a token pack.",
                variant: "destructive",
            });
            router.push("/pricing");
            return;
        }
        setStep(5);
    };

    return (
        <>
            <Head>
                <title>Create Video - Revidify</title>
                <meta name="description" content="Create your viral video with AI" />
                <link rel="icon" href="/favicon.ico" />
            </Head>

            <div className="landing-page">
                <div className="bg-gradient" />

                <nav className="landing-nav">
                    <Link href="/" className="logo" aria-label="Revidify home">
                        <Image
                            src="/revidifylogov2.png"
                            alt="Revidify"
                            width={140}
                            height={32}
                            priority
                        />
                    </Link>
                    <div className="flex items-center gap-4">
                        <LandingNavigation />
                    </div>
                </nav>

                <main className="container mx-auto px-4 pt-24 pb-12">
                    {step === 0 && (
                        <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="text-center mb-12">
                                <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400">
                                    Create Your Video
                                </h1>
                                <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-8">
                                    Paste a YouTube, Instagram, or TikTok URL. Our AI analyzes the content,
                                    writes a new viral script, and generates a fresh video in minutes.
                                </p>
                            </div>

                            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 md:p-8 border border-white/20">
                                <VideoUrlInput onAnalysisComplete={handleAnalysisComplete} />

                                <div className="mt-6">
                                    <div className="flex items-center gap-3">
                                        <div className="h-px flex-1 bg-white/15" />
                                        <div className="text-white/50 text-xs uppercase tracking-widest">
                                            Or upload a video
                                        </div>
                                        <div className="h-px flex-1 bg-white/15" />
                                    </div>

                                    <div className="mt-4">
                                        <VideoUpload onAnalysisComplete={handleAnalysisComplete} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 1 && analysisResult && (
                        <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <HookScriptSelector
                                analysisResult={analysisResult}
                                onComplete={handleHookScriptComplete}
                                onBack={() => setStep(0)}
                            />
                        </div>
                    )}

                    {step === 2 && (
                        <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <ScriptEditor
                                script={script}
                                scenes={scenes}
                                onConfirm={handleScriptUpdate}
                                onBack={() => setStep(1)}
                                originalScript={analysisResult?.originalScript}
                                aspectRatio={styleOptions.aspectRatio}
                                projectId={analysisResult?.projectId}
                            />
                        </div>
                    )}

                    {step === 3 && (
                        <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <StyleCustomizer
                                initialStyles={styleOptions}
                                onConfirm={handleStyleUpdate}
                                onBack={() => setStep(2)}
                            />
                        </div>
                    )}

                    {step === 4 && (
                        <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <VideoPreview
                                scenes={scenes}
                                styles={styleOptions}
                                aspectRatio={styleOptions.aspectRatio || "9:16"}
                                onEditScript={() => setStep(2)}
                                onEditVoiceMusic={() => setStep(3)}
                                onEditCaptions={() => setStep(3)}
                                onGenerateFinal={handleProceedToGeneration}
                                onBack={() => setStep(3)}
                            />
                        </div>
                    )}

                    {step === 5 && analysisResult && (
                        <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <VideoGenerator
                                projectId={analysisResult.projectId}
                                onStartNew={() => setStep(0)}
                                onViewProjects={() => router.push("/projects")}
                            />
                        </div>
                    )}
                </main>
            </div>
        </>
    );
}