"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Upload, Link as LinkIcon, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { VideoUpload } from "./VideoUpload";
import { analyzeVideoFromUrl } from "@/services/videoAnalysis";

type AnalysisResult = {
    transcript?: string;
    script?: string;
    duration?: number;
    title?: string;
    thumbnails?: string[];
    platform?: string;
    error?: string;
};

type Props = {
    value: string;
    onChange: (value: string) => void;
    onAnalyzed?: (result: AnalysisResult) => void;
};

export function VideoUrlInput({ value, onChange, onAnalyzed }: Props) {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState < "idle" | "ok" | "error" > ("idle");
    const [lastResult, setLastResult] = useState < AnalysisResult | null > (null);

    const isValidUrl = useMemo(() => {
        if (!value) return false;
        try {
            const u = new URL(value);
            return u.protocol === "http:" || u.protocol === "https:";
        } catch {
            return false;
        }
    }, [value]);

    async function handleAnalyze() {
        if (!isValidUrl) {
            toast({
                title: "Invalid URL",
                description: "Paste a valid video URL first.",
                variant: "destructive",
            });
            return;
        }

        setLoading(true);
        setStatus("idle");

        try {
            const result = await analyzeVideoFromUrl(value);
            setLastResult(result);
            setStatus(result?.error ? "error" : "ok");
            onAnalyzed?.(result);

            if (result?.error) {
                toast({
                    title: "Analyze failed",
                    description: result.error,
                    variant: "destructive",
                });
            } else {
                toast({
                    title: "Video analyzed",
                    description: "Transcript and script are ready.",
                });
            }
        } catch (e: any) {
            setStatus("error");
            toast({
                title: "Analyze failed",
                description: e?.message || "Unknown error",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="rounded-xl border bg-card p-4 space-y-4">
            <div className="flex items-center gap-2">
                <LinkIcon className="h-4 w-4" />
                <div className="font-medium">Video URL</div>
            </div>

            <div className="flex gap-2">
                <Input
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="Paste a TikTok, YouTube, Instagram, or direct video URL"
                />
                <Button onClick={handleAnalyze} disabled={!isValidUrl || loading}>
                    {loading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Analyzing
                        </>
                    ) : (
                        "Analyze"
                    )}
                </Button>
            </div>

            <div className="flex items-center gap-2 text-sm">
                {status === "ok" && (
                    <>
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <span>Analyzed</span>
                    </>
                )}
                {status === "error" && (
                    <>
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                        <span>Could not analyze</span>
                    </>
                )}
            </div>

            <div className="pt-2 border-t">
                <div className="flex items-center gap-2 mb-3">
                    <Upload className="h-4 w-4" />
                    <div className="font-medium">Or upload a video</div>
                </div>

                <VideoUpload
                    bucket="general"
                    onUploaded={(publicUrl) => {
                        onChange(publicUrl);
                        toast({
                            title: "Upload complete",
                            description: "Video URL set from your upload.",
                        });
                    }}
                />
            </div>

            {lastResult?.title ? (
                <div className="text-sm text-muted-foreground">
                    Detected title: {lastResult.title}
                </div>
            ) : null}
        </div>
    );
}