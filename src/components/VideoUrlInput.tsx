import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Upload, Link as LinkIcon, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { VideoUpload } from "./VideoUpload";
import { analyzeVideo } from "@/services/videoAnalysis";

type AnalysisResult = {
    transcript?: string;
    hooks?: string[];
    error?: string;
    [key: string]: any;
};

type Props = {
    bucket: string;
    onReady: (payload: {
        sourceType: "upload" | "url";
        bucket?: string;
        path?: string;
        publicUrl?: string;
        url?: string;
        transcript?: string;
        analysis?: AnalysisResult;
    }) => void;
};

function isValidUrl(value: string) {
    try {
        const u = new URL(value);
        return u.protocol === "http:" || u.protocol === "https:";
    } catch {
        return false;
    }
}

export function VideoUrlInput({ bucket, onReady }: Props) {
    const { toast } = useToast();

    const [mode, setMode] = useState < "upload" | "url" > ("upload");
    const [url, setUrl] = useState("");
    const [isWorking, setIsWorking] = useState(false);
    const [error, setError] = useState < string | null > (null);

    const urlOk = useMemo(() => (mode === "url" ? isValidUrl(url.trim()) : true), [mode, url]);

    const handleAnalyzeUrl = async () => {
        const clean = url.trim();
        setError(null);

        if (!isValidUrl(clean)) {
            setError("Enter a valid video URL.");
            return;
        }

        try {
            setIsWorking(true);

            // Your existing /api/fetch-video route returns { transcript, ... }
            const fetchRes = await fetch("/api/fetch-video", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: clean }),
            });

            const fetchData = await fetchRes.json().catch(() => ({}));

            if (!fetchRes.ok) {
                const msg = fetchData?.error || `Fetch failed (${fetchRes.status})`;
                setError(msg);
                toast({ title: "Could not fetch video", description: msg, variant: "destructive" });
                return;
            }

            const transcript = fetchData?.transcript || "";
            if (!transcript) {
                const msg = "No transcript returned.";
                setError(msg);
                toast({ title: "No transcript", description: msg, variant: "destructive" });
                return;
            }

            const analysis = await analyzeVideo({ transcript });

            if (analysis?.error) {
                toast({ title: "Analysis failed", description: analysis.error, variant: "destructive" });
            } else {
                toast({ title: "Video analyzed", description: "Transcript and analysis ready." });
            }

            onReady({
                sourceType: "url",
                url: clean,
                transcript,
                analysis,
            });
        } catch (e: any) {
            const msg = e?.message || "Something went wrong.";
            setError(msg);
            toast({ title: "Error", description: msg, variant: "destructive" });
        } finally {
            setIsWorking(false);
        }
    };

    return (
        <Card className="p-4 space-y-4">
            <div className="flex items-center gap-2">
                <Button
                    type="button"
                    variant={mode === "upload" ? "default" : "outline"}
                    onClick={() => setMode("upload")}
                    disabled={isWorking}
                >
                    <Upload className="mr-2 h-4 w-4" />
                    Upload
                </Button>
                <Button
                    type="button"
                    variant={mode === "url" ? "default" : "outline"}
                    onClick={() => setMode("url")}
                    disabled={isWorking}
                >
                    <LinkIcon className="mr-2 h-4 w-4" />
                    URL
                </Button>
            </div>

            {mode === "upload" ? (
                <div className="space-y-3">
                    <Label>Upload a video</Label>
                    <VideoUpload
                        bucket={bucket}
                        onUploaded={({ bucket, path, publicUrl }) => {
                            onReady({ sourceType: "upload", bucket, path, publicUrl });
                        }}
                    />
                </div>
            ) : (
                <div className="space-y-3">
                    <Label htmlFor="videoUrl">Video URL</Label>
                    <Input
                        id="videoUrl"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://..."
                        disabled={isWorking}
                    />

                    <div className="flex items-center gap-2">
                        <Button type="button" onClick={handleAnalyzeUrl} disabled={isWorking || !urlOk}>
                            {isWorking ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Working
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="mr-2 h-4 w-4" />
                                    Analyze
                                </>
                            )}
                        </Button>

                        {error ? (
                            <div className="flex items-center gap-2 text-sm text-red-600">
                                <AlertTriangle className="h-4 w-4" />
                                {error}
                            </div>
                        ) : null}
                    </div>
                </div>
            )}
        </Card>
    );
}