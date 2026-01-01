"use client";

import React, { useEffect, useMemo, useState } from "react";
import Head from "next/head";
import LandingNavigation from "@/components/LandingNavigation";
import VideoUrlInput from "@/components/VideoUrlInput";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
    ChevronRight,
    Download,
    Loader2,
    RotateCcw,
    Sparkles,
    Wand2,
} from "lucide-react";

import type { VideoAnalysisResult, Scene, StyleOptions } from "@/types";
import { generateVideo, regenerateScene, updateSceneScript } from "@/services/videoService";
import { cn } from "@/lib/utils";

export default function CreatePage() {
    const [analysisResult, setAnalysisResult] = useState < VideoAnalysisResult | null > (null);
    const [selectedSceneIndex, setSelectedSceneIndex] = useState(0);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isRegenerating, setIsRegenerating] = useState(false);
    const [generationProgress, setGenerationProgress] = useState(0);
    const [videoUrl, setVideoUrl] = useState < string | null > (null);
    const [error, setError] = useState < string | null > (null);
    const [previewOpen, setPreviewOpen] = useState(false);

    const selectedScene = useMemo(() => {
        if (!analysisResult?.scenes?.length) return null;
        return analysisResult.scenes[Math.min(selectedSceneIndex, analysisResult.scenes.length - 1)];
    }, [analysisResult, selectedSceneIndex]);

    const handleAnalysisComplete = (result: VideoAnalysisResult) => {
        setAnalysisResult(result);
        setSelectedSceneIndex(0);
        setError(null);
    };

    const handleGenerateVideo = async () => {
        if (!analysisResult) return;
        setIsGenerating(true);
        setError(null);
        setGenerationProgress(0);

        try {
            const { url } = await generateVideo(analysisResult, (p) => setGenerationProgress(p));
            setVideoUrl(url);
            setPreviewOpen(true);
        } catch (e: any) {
            setError(e?.message || "Failed to generate video.");
        } finally {
            setIsGenerating(false);
            setGenerationProgress(0);
        }
    };

    const handleRegenerateScene = async (index: number) => {
        if (!analysisResult) return;
        setIsRegenerating(true);
        setError(null);

        try {
            const updated = await regenerateScene(analysisResult, index);
            setAnalysisResult(updated);
        } catch (e: any) {
            setError(e?.message || "Failed to regenerate scene.");
        } finally {
            setIsRegenerating(false);
        }
    };

    const handleUpdateSceneScript = async (index: number, script: string) => {
        if (!analysisResult) return;
        setError(null);

        try {
            const updated = await updateSceneScript(analysisResult, index, script);
            setAnalysisResult(updated);
        } catch (e: any) {
            setError(e?.message || "Failed to update scene script.");
        }
    };

    return (
        <>
            <Head>
                <title>Revidify | Create</title>
            </Head>

            <div className="min-h-screen bg-gradient-to-b from-[#2b0046] via-[#1a0030] to-[#0a0018]">
                <LandingNavigation />

                <main className="px-6 pb-16 pt-16">
                    <div className="mx-auto max-w-6xl">
                        <div className="text-center mb-10">
                            <h1 className="text-5xl font-bold text-white">Create Your Video</h1>
                            <p className="mt-4 text-white/70 max-w-2xl mx-auto">
                                Paste a YouTube, Instagram, or TikTok URL. Our AI analyzes the content, writes a new viral script, and generates a fresh video in minutes.
                            </p>
                        </div>

                        {!analysisResult && (
                            <VideoUrlInput onAnalysisComplete={handleAnalysisComplete} />
                        )}

                        {analysisResult && (
                            <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <Card className="bg-white/5 border-white/10">
                                    <CardContent className="p-4">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="text-white font-semibold">Scenes</div>
                                            <Button
                                                variant="secondary"
                                                className="bg-white/10 hover:bg-white/15 text-white"
                                                onClick={() => {
                                                    setAnalysisResult(null);
                                                    setVideoUrl(null);
                                                    setPreviewOpen(false);
                                                    setSelectedSceneIndex(0);
                                                }}
                                            >
                                                Start Over
                                            </Button>
                                        </div>

                                        <ScrollArea className="h-[520px] pr-3">
                                            <div className="space-y-2">
                                                {analysisResult.scenes.map((scene, i) => (
                                                    <button
                                                        key={scene.id || i}
                                                        type="button"
                                                        onClick={() => setSelectedSceneIndex(i)}
                                                        className={cn(
                                                            "w-full rounded-lg border px-3 py-3 text-left transition",
                                                            i === selectedSceneIndex
                                                                ? "border-indigo-400 bg-indigo-500/10"
                                                                : "border-white/10 bg-white/5 hover:bg-white/10"
                                                        )}
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <div className="text-white text-sm font-medium">
                                                                Scene {i + 1}
                                                            </div>
                                                            <ChevronRight className="h-4 w-4 text-white/60" />
                                                        </div>
                                                        <div className="mt-1 text-xs text-white/60 line-clamp-2">
                                                            {scene.script}
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        </ScrollArea>
                                    </CardContent>
                                </Card>

                                <Card className="lg:col-span-2 bg-white/5 border-white/10">
                                    <CardContent className="p-6">
                                        {error && (
                                            <Alert className="mb-6 bg-red-500/10 border-red-500/20 text-white">
                                                <AlertTitle>Error</AlertTitle>
                                                <AlertDescription>{error}</AlertDescription>
                                            </Alert>
                                        )}

                                        {!selectedScene && (
                                            <div className="text-white/70">Select a scene.</div>
                                        )}

                                        {selectedScene && (
                                            <div>
                                                <div className="flex items-center justify-between">
                                                    <div className="text-white font-semibold text-lg">
                                                        Scene {selectedSceneIndex + 1}
                                                    </div>

                                                    <Button
                                                        variant="secondary"
                                                        className="bg-white/10 hover:bg-white/15 text-white"
                                                        disabled={isRegenerating}
                                                        onClick={() => handleRegenerateScene(selectedSceneIndex)}
                                                    >
                                                        {isRegenerating ? (
                                                            <>
                                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                                Regenerating
                                                            </>
                                                        ) : (
                                                            <>
                                                                <RotateCcw className="mr-2 h-4 w-4" />
                                                                Regenerate
                                                            </>
                                                        )}
                                                    </Button>
                                                </div>

                                                <Separator className="my-5 bg-white/10" />

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                    <div>
                                                        <Label className="text-white/80">Scene script</Label>
                                                        <Textarea
                                                            className="mt-2 min-h-[220px] bg-black/20 border-white/10 text-white"
                                                            value={selectedScene.script}
                                                            onChange={(e) => {
                                                                const next = e.target.value;
                                                                setAnalysisResult((prev) => {
                                                                    if (!prev) return prev;
                                                                    const copy = { ...prev, scenes: [...prev.scenes] };
                                                                    copy.scenes[selectedSceneIndex] = { ...copy.scenes[selectedSceneIndex], script: next };
                                                                    return copy;
                                                                });
                                                            }}
                                                            onBlur={() => handleUpdateSceneScript(selectedSceneIndex, selectedScene.script)}
                                                        />
                                                    </div>

                                                    <div>
                                                        <Label className="text-white/80">Prompt</Label>
                                                        <Textarea
                                                            className="mt-2 min-h-[220px] bg-black/20 border-white/10 text-white"
                                                            value={selectedScene.prompt || ""}
                                                            readOnly
                                                        />

                                                        <div className="mt-4 flex flex-wrap gap-2">
                                                            {!!selectedScene.style && (
                                                                <Badge className="bg-white/10 text-white border-white/10">
                                                                    Style: {String(selectedScene.style)}
                                                                </Badge>
                                                            )}
                                                            {!!selectedScene.duration && (
                                                                <Badge className="bg-white/10 text-white border-white/10">
                                                                    Duration: {String(selectedScene.duration)}
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                <Separator className="my-6 bg-white/10" />

                                                <div className="flex flex-col gap-4">
                                                    <Button
                                                        onClick={handleGenerateVideo}
                                                        disabled={isGenerating}
                                                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white"
                                                    >
                                                        {isGenerating ? (
                                                            <>
                                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                                Generating video
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Sparkles className="mr-2 h-4 w-4" />
                                                                Generate Video
                                                            </>
                                                        )}
                                                    </Button>

                                                    {isGenerating && (
                                                        <div className="w-full">
                                                            <div className="h-2 w-full rounded bg-white/10">
                                                                <div
                                                                    className="h-2 rounded bg-indigo-500"
                                                                    style={{ width: `${generationProgress}%` }}
                                                                />
                                                            </div>
                                                            <div className="mt-2 text-xs text-white/60">
                                                                {generationProgress}%
                                                            </div>
                                                        </div>
                                                    )}

                                                    {videoUrl && (
                                                        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
                                                            <DialogTrigger asChild>
                                                                <Button
                                                                    variant="secondary"
                                                                    className="w-full bg-white/10 hover:bg-white/15 text-white"
                                                                >
                                                                    Preview and Download
                                                                </Button>
                                                            </DialogTrigger>
                                                            <DialogContent className="max-w-4xl bg-[#12001f] border-white/10 text-white">
                                                                <DialogHeader>
                                                                    <DialogTitle>Generated Video</DialogTitle>
                                                                </DialogHeader>
                                                                <div className="aspect-video w-full overflow-hidden rounded-lg border border-white/10 bg-black">
                                                                    <video src={videoUrl} controls className="h-full w-full" />
                                                                </div>
                                                                <div className="flex justify-end gap-3">
                                                                    <a href={videoUrl} download>
                                                                        <Button className="bg-indigo-600 hover:bg-indigo-500 text-white">
                                                                            <Download className="mr-2 h-4 w-4" />
                                                                            Download
                                                                        </Button>
                                                                    </a>
                                                                </div>
                                                            </DialogContent>
                                                        </Dialog>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </>
    );
}