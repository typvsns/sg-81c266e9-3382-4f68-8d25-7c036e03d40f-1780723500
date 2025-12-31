import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, File as FileIcon, X, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { uploadVideoFileWithProgress } from "@/services/storageService";
import type { VideoAnalysisResult } from "@/types";

interface VideoUploadProps {
    onAnalysisComplete: (result: VideoAnalysisResult) => void;
}

const MAX_MB = 150;
const MAX_BYTES = MAX_MB * 1024 * 1024;

function formatBytes(bytes: number): string {
    return `${Math.round(bytes / (1024 * 1024))}MB`;
}

export function VideoUpload({ onAnalysisComplete }: VideoUploadProps) {
    const { toast } = useToast();
    const inputRef = useRef < HTMLInputElement | null > (null);

    const [file, setFile] = useState < File | null > (null);
    const [status, setStatus] = useState < "idle" | "uploading" | "analyzing" > ("idle");
    const [progress, setProgress] = useState(0);

    const isBusy = status !== "idle";

    const pickFile = () => inputRef.current?.click();

    const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (!f) return;

        if (!f.type.startsWith("video/")) {
            toast({ title: "Invalid file", description: "Please upload a video file", variant: "destructive" });
            return;
        }

        if (f.size > MAX_BYTES) {
            toast({ title: "File too large", description: `Max upload size is ${MAX_MB}MB`, variant: "destructive" });
            return;
        }

        setFile(f);
        setProgress(0);
    };

    const reset = () => {
        setFile(null);
        setProgress(0);
        setStatus("idle");
        if (inputRef.current) inputRef.current.value = "";
    };

    const handleUpload = async () => {
        if (!file) return;

        try {
            setStatus("uploading");
            setProgress(1);

            const { data } = await supabase.auth.getUser();
            if (!data.user) throw new Error("Sign in required");

            const { url, error } = await uploadVideoFileWithProgress(
                file,
                data.user.id,
                "general",
                (pct) => {
                    const mapped = Math.round((pct / 100) * 70);
                    setProgress(Math.max(1, Math.min(70, mapped)));
                }
            );

            if (error || !url) throw new Error(error?.message || "Upload failed");

            setStatus("analyzing");
            setProgress(72);

            const res = await fetch("/api/transcribe-audio", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ videoUrl: url, platform: "upload" }),
            });

            if (!res.ok) {
                const t = await res.text().catch(() => "");
                throw new Error(`Transcription failed${t ? `: ${t.slice(0, 300)}` : ""}`);
            }

            setProgress(85);

            const json = await res.json();
            const transcript = json?.transcript || "";
            const duration = json?.duration || 60;

            const { data: project, error: projectError } = await supabase
                .from("projects")
                .insert({
                    user_id: data.user.id,
                    title: file.name,
                    original_url: url,
                    status: "draft",
                    platform: "upload",
                })
                .select()
                .single();

            if (projectError) throw projectError;

            setProgress(100);

            onAnalysisComplete({
                projectId: project.id,
                originalScript: transcript,
                platform: "upload",
                aspectRatio: "9:16",
                imageStyle: "cinematic",
                videoType: "fun-facts",
                videoTone: "friendly",
                targetDuration: Math.min(duration || 60, 300),
                hookOptions: [],
                scriptOptions: [],
                scenes: [],
                contentInstructions: "",
            });

            toast({ title: "Upload complete", description: "Video ready for editing" });
            reset();
        } catch (err) {
            toast({
                title: "Upload failed",
                description: err instanceof Error ? err.message : "Upload error",
                variant: "destructive",
            });
            setStatus("idle");
            setProgress(0);
        }
    };

    return (
        <div className="relative mt-4 rounded-lg border border-white/20 bg-white/5 px-4 py-3 overflow-hidden">
            {progress > 0 && (
                <div
                    className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-cyan-400 to-purple-500 transition-all duration-200"
                    style={{ width: `${progress}%` }}
                />
            )}

            <input
                ref={inputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={handleSelect}
                disabled={isBusy}
            />

            {!file ? (
                <div className="flex items-center gap-3">
                    <span className="text-sm text-white/60 flex-1">
                        Or upload a video instead <span className="text-white/40">(Max. 150MB)</span>
                    </span>
                    <Button type="button" onClick={pickFile} disabled={isBusy} className="bg-white/10 text-white hover:bg-white/20">
                        <Upload className="w-4 h-4 mr-2" />
                        Upload video
                    </Button>
                </div>
            ) : (
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 flex-1 text-sm text-white/80 truncate">
                        <FileIcon className="w-4 h-4 text-cyan-300" />
                        <span className="truncate">{file.name}</span>
                        <span className="text-white/50">({formatBytes(file.size)})</span>
                    </div>

                    <Button
                        type="button"
                        onClick={handleUpload}
                        disabled={isBusy}
                        className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
                    >
                        {isBusy ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                {status === "uploading" ? `Uploading ${progress}%` : "Analyzing"}
                            </>
                        ) : (
                            "Upload & Analyze"
                        )}
                    </Button>

                    <Button
                        type="button"
                        variant="ghost"
                        onClick={reset}
                        disabled={isBusy}
                        className="text-white/70 hover:text-white hover:bg-white/10"
                    >
                        <X className="w-4 h-4" />
                    </Button>
                </div>
            )}
        </div>
    );
}