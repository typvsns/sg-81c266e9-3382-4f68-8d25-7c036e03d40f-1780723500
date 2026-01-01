// src/pages/create.tsx
import { useState, useEffect } from "react";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";

import LandingNavigation from "@/components/LandingNavigation";
import { VideoUrlInput } from "@/components/VideoUrlInput";
import { HookScriptSelector } from "@/components/HookScriptSelector";
import { ScriptEditor } from "@/components/ScriptEditor";

import StyleCustomizer from "@/components/StyleCustomizer";
import VideoPreview from "@/components/VideoPreview";
import VideoGenerator from "@/components/VideoGenerator";

import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { getUserBalance, canGenerateVideo } from "@/services/tokenService";

import type { UserBalance } from "@/types";
import type { VideoAnalysisResult, Scene, StyleOptions } from "@/types";

export default function CreatePage() {
    const router = useRouter();
    const { toast } = useToast();

    const [videoUrl, setVideoUrl] = useState("");
    const [analysis, setAnalysis] = useState < VideoAnalysisResult | null > (null);
    const [scenes, setScenes] = useState < Scene[] > ([]);
    const [styleOptions, setStyleOptions] = useState < StyleOptions > ({
        aspectRatio: "9:16",
        aesthetic: "cinematic",
        videoType: "fun-facts",
        tone: "friendly",
        duration: 60,
    });

    const [balance, setBalance] = useState < UserBalance | null > (null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const loadBalance = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const userBalance = await getUserBalance(user.id);
            setBalance(userBalance);
        };

        loadBalance();
    }, []);

    const handleAnalyze = async () => {
        if (!videoUrl) {
            toast({
                title: "Missing video",
                description: "Please paste a video URL or upload a file.",
                variant: "destructive",
            });
            return;
        }

        if (!balance || !canGenerateVideo(balance)) {
            toast({
                title: "Insufficient tokens",
                description: "You do not have enough tokens to generate a video.",
                variant: "destructive",
            });
            return;
        }

        setLoading(true);
        try {
            const response = await fetch("/api/analyze-video", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    videoUrl,
                    styleOptions,
                }),
            });

            const result = await response.json();
            setAnalysis(result.analysis);
            setScenes(result.scenes);
        } catch (err) {
            toast({
                title: "Analysis failed",
                description: "Something went wrong analyzing the video.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Head>
                <title>Create Video | Softgen</title>
            </Head>

            <LandingNavigation />

            <main className="relative min-h-screen bg-gradient-to-br from-purple-950 via-purple-900 to-indigo-900 text-white">
                <div className="mx-auto max-w-7xl px-6 py-12">

                    <h1 className="text-4xl font-bold mb-2">Create Your Video</h1>
                    <p className="text-purple-200 mb-8">
                        Paste a YouTube, Instagram, or TikTok URL. Our AI analyzes the content,
                        writes a new viral script, and generates a fresh video in minutes.
                    </p>

                    <div className="space-y-8">

                        <VideoUrlInput
                            value={videoUrl}
                            onChange={setVideoUrl}
                        />

                        <StyleCustomizer
                            value={styleOptions}
                            onChange={setStyleOptions}
                        />

                        <HookScriptSelector
                            scenes={scenes}
                            setScenes={setScenes}
                        />

                        <ScriptEditor
                            scenes={scenes}
                            onChange={setScenes}
                        />

                        {analysis && (
                            <VideoPreview
                                analysis={analysis}
                                scenes={scenes}
                                styleOptions={styleOptions}
                            />
                        )}

                        <div className="flex justify-end">
                            <button
                                onClick={handleAnalyze}
                                disabled={loading}
                                className="w-full md:w-auto rounded-lg bg-indigo-600 px-8 py-3 font-semibold hover:bg-indigo-500 disabled:opacity-50"
                            >
                                {loading ? "Analyzing…" : "Analyze Video & Generate Script"}
                            </button>
                        </div>

                        {analysis && (
                            <VideoGenerator
                                analysis={analysis}
                                scenes={scenes}
                                styleOptions={styleOptions}
                            />
                        )}
                    </div>
                </div>
            </main>
        </>
    );
}