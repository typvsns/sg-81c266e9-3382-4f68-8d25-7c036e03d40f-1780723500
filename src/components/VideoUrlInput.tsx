import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Upload, Link as LinkIcon, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import VideoUpload from "@/components/VideoUpload";
import { analyzeScriptFromVideoUrl } from "@/services/analyze-script";
import { fetchVideoDetails } from "@/services/fetch-video";

type AnalysisResult = {
    transcript?: string;
    summary?: string;
    script?: string;
    title?: string;
    scenes?: any[];
    [key: string]: any;
};

type Props = {
    platform: string;
    videoUrl: string;
    setVideoUrl: (v: string) => void;

    uploadedVideoUrl?: string | null;
    setUploadedVideoUrl?: (v: string | null) => void;

    onAnalysisComplete: (result: AnalysisResult) => void;

    style: string;
    videoType: string;
    tone: string;
    duration: string;
    instructions: string;

    bucket?: string;
};

export function VideoUrlInput({
    platform,
    videoUrl,
    setVideoUrl,
    uploadedVideoUrl,
    setUploadedVideoUrl,
    onAnalysisComplete,
    style,
    videoType,
    tone,
    duration,
    instructions,
    bucket = "videos",
}: Props) {
    const { toast } = useToast();

    const [activeMode, setActiveMode] = useState < "url" | "upload" > ("url");
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState < "idle" | "ready" | "error" > ("idle");
    const [errorMsg, setErrorMsg] = useState < string | null > (null);

    const effectiveUrl = useMemo(() => {
        if (activeMode === "upload") return uploadedVideoUrl || "";
        return videoUrl || "";
    }, [activeMode, uploadedVideoUrl, videoUrl]);

    const canAnalyze = useMemo(() => {
        return !!effectiveUrl && !loading;
    }, [effectiveUrl, loading]);

    const onUploaded = (args: { publicUrl: string; storagePath: string }) => {
        setUploadedVideoUrl?.(args.publicUrl);
        setStatus("ready");
        setErrorMsg(null);
        toast({ title: "Upload complete", description: "Video uploaded and ready to analyze." });
    };

    const analyze = async () => {
        setLoading(true);
        setErrorMsg(null);

        try {
            await fetchVideoDetails({ url: effectiveUrl, platform });

            const result = await analyzeScriptFromVideoUrl({
                url: effectiveUrl,
                platform,
                style,
                videoType,
                tone,
                duration,
                instructions,
            });

            setStatus("ready");
            onAnalysisComplete(result);
            toast({ title: "Analysis complete", description: "Script generated successfully." });
        } catch (e: any) {
            const msg = e?.message || "Something went wrong";
            setStatus("error");
            setErrorMsg(msg);
            toast({ title: "Error", description: msg, variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex w-full overflow-hidden rounded-lg border bg-background">
                <button
                    type="button"
                    className={`flex flex-1 items-center justify-center gap-2 px-3 py-2 text-sm ${activeMode === "url" ? "bg-muted" : ""
                        }`}
                    onClick={() => setActiveMode("url")}
                >
                    <LinkIcon className="h-4 w-4" />
                    Paste URL
                </button>
                <button
                    type="button"
                    className={`flex flex-1 items-center justify-center gap-2 px-3 py-2 text-sm ${activeMode === "upload" ? "bg-muted" : ""
                        }`}
                    onClick={() => setActiveMode("upload")}
                >
                    <Upload className="h-4 w-4" />
                    Upload
                </button>
            </div>

            {activeMode === "url" ? (
                <div className="space-y-2">
                    <div className="text-sm font-medium">Video URL</div>
                    <Input
                        value={videoUrl}
                        onChange={(e) => {
                            setVideoUrl(e.target.value);
                            setStatus("idle");
                            setErrorMsg(null);
                        }}
                        placeholder="Paste a video link"
                    />
                </div>
            ) : (
                <div className="space-y-2">
                    <div className="text-sm font-medium">Upload video</div>
                    <VideoUpload
                        bucket={bucket}
                        folder="uploads"
                        onUploaded={onUploaded}
                        label="Choose File"
                    />
                    {uploadedVideoUrl ? (
                        <div className="text-xs text-muted-foreground break-all">{uploadedVideoUrl}</div>
                    ) : null}
                </div>
            )}

            <div className="flex items-center gap-3">
                <Button type="button" disabled={!canAnalyze} onClick={analyze} className="gap-2">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    Analyze Video and Generate Script
                </Button>

                {status === "ready" && !errorMsg ? (
                    <div className="flex items-center gap-2 text-sm text-emerald-600">
                        <CheckCircle2 className="h-4 w-4" />
                        Ready
                    </div>
                ) : null}

                {status === "error" && errorMsg ? (
                    <div className="flex items-center gap-2 text-sm text-red-600">
                        <AlertTriangle className="h-4 w-4" />
                        {errorMsg}
                    </div>
                ) : null}
            </div>
        </div>
    );
}