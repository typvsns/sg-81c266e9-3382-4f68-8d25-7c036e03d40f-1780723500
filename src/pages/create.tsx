// src/pages/create.tsx
import { useEffect, useMemo, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import LandingNavigation from "@/components/LandingNavigation";

import VideoUrlInput from "@/components/VideoUrlInput";
import HookScriptSelector from "@/components/HookScriptSelector";
import ScriptEditor from "@/components/ScriptEditor";
import StyleCustomizer from "@/components/StyleCustomizer";
import VideoPreview from "@/components/VideoPreview";
import VideoGenerator from "@/components/VideoGenerator";

import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { canGenerateVideo } from "@/services/tokenService";

type Platform = "youtube" | "instagram" | "tiktok" | "facebook" | "other";
type VideoDimensions = "vertical" | "horizontal" | "square";

type StepId = 0 | 1 | 2 | 3 | 4;

type ScriptTemplate = {
    id: string;
    title: string;
    hook: string;
    tone: string;
    duration: string;
    template: string;
};

type StyleOptions = {
    platform: Platform;
    videoUrl: string;
    videoPath?: string | null;
    videoDuration?: number | null;
    dimensions: VideoDimensions;

    aesthetic: string;
    videoType: string;
    contentInstructions: string;

    tone: string;
    targetDuration: string;

    voiceId: string;
    voiceSpeed: number;
    voiceStability: number;
    voiceClarity: number;
    musicMood: string;
    musicVolume: number;

    subtitlesEnabled: boolean;
    subtitleStyle: "minimal" | "bold" | "cinematic";
    subtitlePosition: "bottom" | "center";
};

const DEFAULT_STYLE_OPTIONS: StyleOptions = {
    platform: "tiktok",
    videoUrl: "",
    videoPath: null,
    videoDuration: null,
    dimensions: "vertical",

    aesthetic: "cinematic",
    videoType: "fun_facts",
    contentInstructions: "",

    tone: "friendly",
    targetDuration: "60",

    voiceId: "default",
    voiceSpeed: 1,
    voiceStability: 0.5,
    voiceClarity: 0.75,
    musicMood: "cinematic",
    musicVolume: 0.35,

    subtitlesEnabled: true,
    subtitleStyle: "cinematic",
    subtitlePosition: "bottom",
};

const STEPS: Array<{ id: StepId; label: string }> = [
    { id: 0, label: "Upload/URL" },
    { id: 1, label: "Scripts" },
    { id: 2, label: "Edit" },
    { id: 3, label: "Style" },
    { id: 4, label: "Generate" },
];

export default function CreatePage() {
    const router = useRouter();
    const { toast } = useToast();

    const [activeStep, setActiveStep] = useState < StepId > (0);

    const [styleOptions, setStyleOptions] = useState < StyleOptions > (DEFAULT_STYLE_OPTIONS);

    const [sourceVideoMeta, setSourceVideoMeta] = useState < {
        title?: string;
        description?: string;
        durationSeconds?: number;
        source?: string;
    } | null > (null);

    const [scriptTemplates, setScriptTemplates] = useState < ScriptTemplate[] > ([]);
    const [selectedTemplateId, setSelectedTemplateId] = useState < string > ("");

    const selectedTemplate = useMemo(() => {
        return scriptTemplates.find((t) => t.id === selectedTemplateId) || null;
    }, [scriptTemplates, selectedTemplateId]);

    const [scriptText, setScriptText] = useState < string > ("");

    const [analysisLoading, setAnalysisLoading] = useState(false);
    const [generateLoading, setGenerateLoading] = useState(false);

    const [generatedVideoUrl, setGeneratedVideoUrl] = useState < string > ("");
    const [jobId, setJobId] = useState < string > ("");

    // Keep create page using the same header/nav as the rest of the site
    // and keep the “long” create controls via VideoUrlInput.
    useEffect(() => {
        // If you have any auth gating on other pages, keep it consistent here.
        // This is intentionally conservative: do not redirect unless you already do elsewhere.
    }, []);

    async function ensureCanGenerate() {
        try {
            const ok = await canGenerateVideo(supabase);
            if (!ok) {
                toast({
                    title: "Not enough tokens",
                    description: "Please purchase tokens to generate videos.",
                    variant: "destructive",
                });
            }
            return ok;
        } catch (e: any) {
            toast({
                title: "Token check failed",
                description: e?.message || "Please try again.",
                variant: "destructive",
            });
            return false;
        }
    }

    function goToStep(step: StepId) {
        setActiveStep(step);
        window?.scrollTo?.({ top: 0, behavior: "smooth" });
    }

    function onAnalyzed(payload: {
        templates: ScriptTemplate[];
        suggestedScript?: string;
        videoMeta?: { title?: string; description?: string; durationSeconds?: number; source?: string };
        optionsPatch?: Partial<StyleOptions>;
    }) {
        const nextTemplates = payload.templates || [];
        setScriptTemplates(nextTemplates);

        const first = nextTemplates[0];
        if (first && !selectedTemplateId) setSelectedTemplateId(first.id);

        if (payload.suggestedScript) setScriptText(payload.suggestedScript);
        if (payload.videoMeta) setSourceVideoMeta(payload.videoMeta);

        if (payload.optionsPatch) {
            setStyleOptions((prev) => ({ ...prev, ...payload.optionsPatch }));
        }

        goToStep(1);
    }

    function onTemplatePicked(templateId: string) {
        setSelectedTemplateId(templateId);
        const t = scriptTemplates.find((x) => x.id === templateId);
        if (t?.template) setScriptText(t.template);
    }

    function onScriptConfirmed(updatedScript: string) {
        setScriptText(updatedScript);
        goToStep(3);
    }

    function onStylesConfirmed(updated: Partial<StyleOptions>) {
        setStyleOptions((prev) => ({ ...prev, ...updated }));
        goToStep(4);
    }

    function onVideoGenerated(url: string, newJobId?: string) {
        setGeneratedVideoUrl(url);
        if (newJobId) setJobId(newJobId);
    }

    return (
        <>
            <Head>
                <title>Create</title>
            </Head>

            <div className="min-h-screen bg-[#0b0616] text-white">
                <LandingNavigation />

                <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-10">
                    <div className="mb-8 text-center">
                        <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-sky-400 to-fuchsia-400 bg-clip-text text-transparent">
                            Create Your Video
                        </h1>
                        <p className="mt-3 text-white/70">
                            Paste a YouTube, Instagram, or TikTok URL. Our AI analyzes the content, writes a new viral script, and
                            generates a fresh video in minutes.
                        </p>
                    </div>

                    <div className="mb-6 flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 ring-1 ring-white/10">
                        <div className="flex gap-3 overflow-x-auto">
                            {STEPS.map((s) => (
                                <button
                                    key={s.id}
                                    onClick={() => goToStep(s.id)}
                                    className={[
                                        "whitespace-nowrap rounded-lg px-3 py-2 text-sm",
                                        activeStep === s.id
                                            ? "bg-white/10 text-white ring-1 ring-sky-400/40"
                                            : "text-white/60 hover:bg-white/5 hover:text-white",
                                    ].join(" ")}
                                    type="button"
                                >
                                    {s.id + 1}. {s.label}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            className="rounded-lg bg-white/10 px-3 py-2 text-sm text-white/80 hover:bg-white/15"
                            onClick={() => router.push("/")}
                        >
                            Back
                        </button>
                    </div>

                    <div className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
                        {activeStep === 0 && (
                            <VideoUrlInput
                                initialPlatform={styleOptions.platform}
                                initialVideoUrl={styleOptions.videoUrl}
                                initialDimensions={styleOptions.dimensions}
                                initialAesthetic={styleOptions.aesthetic}
                                initialVideoType={styleOptions.videoType}
                                initialTone={styleOptions.tone}
                                initialTargetDuration={styleOptions.targetDuration}
                                initialContentInstructions={styleOptions.contentInstructions}
                                showUpload
                                loading={analysisLoading}
                                onChange={(patch) => setStyleOptions((prev) => ({ ...prev, ...patch }))}
                                onAnalyzeStart={async () => {
                                    const ok = await ensureCanGenerate();
                                    if (!ok) return false;
                                    setAnalysisLoading(true);
                                    return true;
                                }}
                                onAnalyzeEnd={() => setAnalysisLoading(false)}
                                onAnalyzed={onAnalyzed}
                            />
                        )}

                        {activeStep === 1 && (
                            <HookScriptSelector
                                templates={scriptTemplates}
                                selectedId={selectedTemplateId}
                                onSelect={onTemplatePicked}
                                onBack={() => goToStep(0)}
                                onContinue={() => goToStep(2)}
                                sourceVideoMeta={sourceVideoMeta}
                            />
                        )}

                        {activeStep === 2 && (
                            <ScriptEditor
                                initialScript={scriptText}
                                selectedTemplate={selectedTemplate}
                                onBack={() => goToStep(1)}
                                onConfirm={onScriptConfirmed}
                            />
                        )}

                        {activeStep === 3 && (
                            <StyleCustomizer
                                initialStyles={styleOptions}
                                onBack={() => goToStep(2)}
                                onConfirm={onStylesConfirmed}
                            />
                        )}

                        {activeStep === 4 && (
                            <div className="space-y-6">
                                <VideoPreview
                                    project={{
                                        script: scriptText,
                                        style: styleOptions,
                                        sourceVideo: {
                                            url: styleOptions.videoUrl,
                                            path: styleOptions.videoPath,
                                            durationSeconds: styleOptions.videoDuration ?? sourceVideoMeta?.durationSeconds ?? null,
                                            meta: sourceVideoMeta,
                                        },
                                        jobId,
                                        outputUrl: generatedVideoUrl,
                                    }}
                                    isOpen
                                    onClose={() => { }}
                                />

                                <VideoGenerator
                                    script={scriptText}
                                    styleOptions={styleOptions}
                                    sourceVideo={{
                                        url: styleOptions.videoUrl,
                                        path: styleOptions.videoPath,
                                        durationSeconds: styleOptions.videoDuration ?? sourceVideoMeta?.durationSeconds ?? null,
                                        meta: sourceVideoMeta,
                                    }}
                                    loading={generateLoading}
                                    onLoadingChange={setGenerateLoading}
                                    onGenerated={onVideoGenerated}
                                    onBack={() => goToStep(3)}
                                />
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </>
    );
}