// src/components/VideoUrlInput.tsx
import React, { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Upload, Link as LinkIcon, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import VideoUpload from "@/components/VideoUpload";
import { analyzeScriptFromVideoUrl } from "@/services/analyze-script";
import { fetchVideoDetails } from "@/services/fetch-video";

type AnalysisResult = {
    transcript?: string;
    scenes?: any[];
    durationSeconds?: number;
    title?: string;
    description?: string;
    language?: string;
    detectedText?: string[];
    raw?: any;
};

type Props = {
    bucket: string;
    projectId?: string;
    aspectRatio?: string;
    onAnalysisComplete?: (result: AnalysisResult & { videoUrl?: string }) => void;
};

export function VideoUrlInput({ bucket, projectId, aspectRatio, onAnalysisComplete }: Props) {
    const { toast } = useToast();

    const [tab, setTab] = useState < "upload" | "url" > ("upload");

    const [videoUrl, setVideoUrl] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const [uploadedUrl, setUploadedUrl] = useState < string | null > (null);
    const [status, setStatus] = useState < "idle" | "ready" | "error" | "success" > ("idle");
    const [statusMessage, setStatusMessage] = useState < string > ("");

    const canAnalyze = useMemo(() => {
        const url = (tab === "upload" ? uploadedUrl : videoUrl).trim();
        return !!url && !isLoading;
    }, [tab, uploadedUrl, videoUrl, isLoading]);

    const currentUrl = useMemo(() => {
        return (tab === "upload" ? uploadedUrl : videoUrl).trim();
    }, [tab, uploadedUrl, videoUrl]);

    async function handleAnalyze() {
        const url = currentUrl;

        if (!url) {
            setStatus("error");
            setStatusMessage("Please provide a video URL or upload a video first.");
            return;
        }

        try {
            setIsLoading(true);
            setStatus("ready");
            setStatusMessage("Analyzing video…");

            const details = await fetchVideoDetails(url).catch(() => null);

            const analysis = await analyzeScriptFromVideoUrl({
                videoUrl: url,
                projectId,
                aspectRatio,
            });

            setStatus("success");
            setStatusMessage("Analysis complete.");

            onAnalysisComplete?.({
                ...(analysis || {}),
                ...(details || {}),
                videoUrl: url,
            });

            toast({
                title: "Ready",
                description: "Video analysis complete.",
            });
        } catch (err: any) {
            console.error(err);
            setStatus("error");
            setStatusMessage(err?.message || "Failed to analyze video.");
            toast({
                title: "Error",
                description: err?.message || "Failed to analyze video.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="w-full">
            <div className="flex items-center gap-2 mb-4">
                <Button
                    type="button"
                    variant={tab === "upload" ? "default" : "outline"}
                    onClick={() => setTab("upload")}
                    className="gap-2"
                >
                    <Upload className="h-4 w-4" />
                    Upload
                </Button>

                <Button
                    type="button"
                    variant={tab === "url" ? "default" : "outline"}
                    onClick={() => setTab("url")}
                    className="gap-2"
                >
                    <LinkIcon className="h-4 w-4" />
                    URL
                </Button>

                {status !== "idle" && (
                    <Badge variant={status === "error" ? "destructive" : status === "success" ? "default" : "secondary"}>
                        {status === "ready" && "Working"}
                        {status === "success" && "Done"}
                        {status === "error" && "Error"}
                    </Badge>
                )}
            </div>

            {tab === "upload" ? (
                <div className="space-y-3">
                    <VideoUpload
                        bucket={bucket}
                        onUploaded={(publicUrl: string) => {
                            setUploadedUrl(publicUrl);
                            setStatus("ready");
                            setStatusMessage("Uploaded. Ready to analyze.");
                        }}
                    />

                    {uploadedUrl ? (
                        <div className="text-sm text-muted-foreground break-all">
                            Uploaded URL: {uploadedUrl}
                        </div>
                    ) : null}
                </div>
            ) : (
                <div className="space-y-3">
                    <label className="text-sm font-medium">Video URL</label>
                    <input
                        className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                        value={videoUrl}
                        onChange={(e) => {
                            setVideoUrl(e.target.value);
                            setStatus("idle");
                            setStatusMessage("");
                        }}
                        placeholder="Paste a public video URL"
                    />
                    <div className="text-xs text-muted-foreground">
                        Tip: Use a direct public link to an .mp4 when possible.
                    </div>
                </div>
            )}

            <div className="mt-5 flex items-center gap-3">
                <Button type="button" onClick={handleAnalyze} disabled={!canAnalyze} className="gap-2">
                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <SparklesOrDefault />}
                    Analyze
                </Button>

                {statusMessage ? (
                    <div className="flex items-center gap-2 text-sm">
                        {status === "success" ? (
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                        ) : status === "error" ? (
                            <AlertTriangle className="h-4 w-4 text-red-600" />
                        ) : (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        )}
                        <span className={status === "error" ? "text-red-600" : "text-muted-foreground"}>{statusMessage}</span>
                    </div>
                ) : null}
            </div>
        </div>
    );
}

function SparklesOrDefault() {
    return <span className="inline-block h-4 w-4" />;
}

export default VideoUrlInput;