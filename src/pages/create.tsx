import { useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Image from "next/image";
import Link from "next/link";
import { Check, Zap, Star, Sparkles, Crown, Building, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import LandingNavigation from "@/components/LandingNavigation";

// IMPORTANT: these are named exports in your original files
import { VideoUrlInput } from "@/components/VideoUrlInput";
import { HookScriptSelector } from "@/components/HookScriptSelector";
import { ScriptEditor } from "@/components/ScriptEditor";

// These are default exports in your original files
import StyleCustomizer from "@/components/StyleCustomizer";
import VideoPreview from "@/components/VideoPreview";
import VideoGenerator from "@/components/VideoGenerator";

import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { canGenerateVideo } from "@/services/tokenService";

// KEEP EVERYTHING ELSE IN YOUR CURRENT create.tsx BELOW THIS LINE.
// Do not remove your extra create settings.

export default function CreatePage() {
    const router = useRouter();
    const { toast } = useToast();

    const [videoUrl, setVideoUrl] = useState("");
    const [analysis, setAnalysis] = useState < any > (null);

    const [scriptText, setScriptText] = useState("");
    const [selectedHook, setSelectedHook] = useState < string | null > (null);

    const [style, setStyle] = useState < any > ({
        aspectRatio: "9:16",
        voice: null,
        captions: true,
        captionStyle: "bold",
        music: null,
        musicVolume: 0.25,
        pacing: "normal",
        transitions: "simple",
        broll: true,
        brandMode: false,
    });

    const [project, setProject] = useState < any > ({
        title: "",
        description: "",
        videoUrl: "",
        transcript: "",
        script: "",
        style: {},
        assets: [],
    });

    const canGenerate = useMemo(() => {
        return canGenerateVideo({
            scriptText,
            style,
            hasAnalysis: !!analysis,
            hasVideo: !!videoUrl,
        });
    }, [scriptText, style, analysis, videoUrl]);

    async function ensureSignedIn() {
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
            toast({
                title: "Sign in required",
                description: "Please sign in to generate videos.",
                variant: "destructive",
            });
            router.push("/login");
            return false;
        }
        return true;
    }

    return (
        <>
            <Head>
                <title>Create</title>
            </Head>

            <div className="min-h-screen bg-background">
                <LandingNavigation />

                <main className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6">
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        <div className="lg:col-span-7 space-y-6">
                            <VideoUrlInput
                                value={videoUrl}
                                onChange={(v) => {
                                    setVideoUrl(v);
                                    setProject((p: any) => ({ ...p, videoUrl: v }));
                                }}
                                onAnalyzed={(result) => {
                                    setAnalysis(result);
                                    if (result?.transcript) {
                                        setProject((p: any) => ({ ...p, transcript: result.transcript }));
                                    }
                                    if (result?.script) {
                                        setScriptText(result.script);
                                        setProject((p: any) => ({ ...p, script: result.script }));
                                    }
                                }}
                            />

                            <HookScriptSelector
                                analysis={analysis}
                                selectedHook={selectedHook}
                                onSelectHook={(hook) => {
                                    setSelectedHook(hook);
                                }}
                                onApplyToScript={(hookText) => {
                                    const merged = hookText ? `${hookText}\n\n${scriptText || ""}`.trim() : scriptText;
                                    setScriptText(merged);
                                    setProject((p: any) => ({ ...p, script: merged }));
                                }}
                            />

                            <ScriptEditor
                                value={scriptText}
                                onChange={(v) => {
                                    setScriptText(v);
                                    setProject((p: any) => ({ ...p, script: v }));
                                }}
                                analysis={analysis}
                            />

                            <StyleCustomizer
                                value={style}
                                onChange={(next) => {
                                    setStyle(next);
                                    setProject((p: any) => ({ ...p, style: next }));
                                }}
                            />
                        </div>

                        <div className="lg:col-span-5 space-y-6">
                            <VideoPreview project={project} />

                            <VideoGenerator
                                project={project}
                                disabled={!canGenerate}
                                onBeforeGenerate={ensureSignedIn}
                                onGenerated={(nextProject: any) => {
                                    setProject(nextProject);
                                }}
                            />
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}