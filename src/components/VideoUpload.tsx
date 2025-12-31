import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, File as FileIcon, X, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { uploadVideoFile } from "@/services/storageService";
import type { VideoAnalysisResult } from "@/types";

interface VideoUploadProps {
    onAnalysisComplete: (result: VideoAnalysisResult) => void;
}

const MAX_UPLOAD_MB_DEFAULT = 150;

function getMaxUploadBytes(): number {
    const raw = process.env.NEXT_PUBLIC_MAX_UPLOAD_MB;
    const mb = raw ? Number(raw) : NaN;
    const safeMb = Number.isFinite(mb) && mb > 0 ? mb : MAX_UPLOAD_MB_DEFAULT;
    return Math.round(safeMb * 1024 * 1024);
}

function formatBytes(bytes: number): string {
    const mb = bytes / (1024 * 1024);
    if (mb >= 1) return `${mb.toFixed(0)}MB`;
    const kb = bytes / 1024;
    return `${kb.toFixed(0)}KB`;
}

function isPayloadTooLargeMessage(msg: string): boolean {
    const m = msg.toLowerCase();
    return (
        m.includes("payload too large") ||
        m.includes("maximum allowed size") ||
        m.includes("exceeded the maximum allowed size") ||
        m.includes("413")
    );
}

export function VideoUpload({ onAnalysisComplete }: VideoUploadProps) {
    const { toast } = useToast();
    const inputRef = useRef < HTMLInputElement | null > (null);

    const [file, setFile] = useState < File | null > (null);
    const [busy, setBusy] = useState < "idle" | "uploading" | "analyzing" > ("idle");

    const isBusy = busy !== "idle";
    const maxBytes = getMaxUploadBytes();

    const handlePick = () => inputRef.current?.click();

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0] || null;
        if (!f) return;

        const valid = ["video/mp4", "video/quicktime", "video/x-msvideo", "video/webm"];
        if (!valid.includes(f.type)) {
            toast({
                title: "Invalid file type",
                description: "Upload MP4, MOV, AVI, or WEBM.",
                variant: "destructive",
            });
            e.target.value = "";
            return;
        }

        if (f.size > maxBytes) {
            toast({
                title: "File too large",
                description: `Max upload size is ${formatBytes(maxBytes)}.`,
                variant: "destructive",
            });
            e.target.value = "";
            return;
        }

        setFile(f);
    };

    const handleRemove = () => {
        setFile(null);
        if (inputRef.current) inputRef.current.value = "";
    };

    const handleUploadAndAnalyze = async () => {
        if (!file) return;

        try {
            setBusy("uploading");

            const { data } = await supabase.auth.getUser();
            if (!data.user) throw new Error("Please sign in to upload videos.");

            const { url, error } = await uploadVideoFile(file, data.user.id);

            if (error || !url) {
                const msg = error?.message || "Upload failed.";
                if (isPayloadTooLargeMessage(msg)) {
                    throw new Error("Upload rejected. File exceeds server size limit.");
                }
                throw new Error(msg);
            }

            setBusy("analyzing");

            const resp = await fetch("/api/transcribe-audio", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ videoUrl: url, platform: "upload" }),
            });

            if (!resp.ok) {
                const j = await resp.json().catch(() => null);
                throw new Error(j?.details || j?.error || "Transcription failed.");
            }

            const { transcript, duration } = await resp.json();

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

            if (projectError || !project) throw new Error("Project creation failed.");

            onAnalysisComplete({
                projectId: project.id,
                originalScript: transcript || "",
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

            toast({
                title: "Upload complete",
                description: "Your video is ready.",
            });

            handleRemove();
        } catch (err) {
            toast({
                title: "Upload failed",
                description: err instanceof Error ? err.message : "Upload error",
                variant: "destructive",
            });
        } finally {
            setBusy("idle");
        }
    };

    return (
        <div className="mt-4 flex items-center gap-3 rounded-lg border border-white/20 bg-white/5 px-4 py-3">
            <input
                ref={inputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={handleFileSelect}
                disabled={isBusy}
            />

            {!file ? (
                <>
                    <span className="text-sm text-white/60 flex-1">
                        Or upload a video instead <span className="text-white/40">(Max. 150MB)</span>
                    </span>
                    <Button
                        type="button"
                        onClick={handlePick}
                        disabled={isBusy}
                        className="bg-white/10 text-white hover:bg-white/20"
                    >
                        <Upload className="w-4 h-4 mr-2" />
                        Upload video
                    </Button>
                </>
            ) : (
                <>
                    <div className="flex items-center gap-2 flex-1 text-sm text-white/80 truncate">
                        <FileIcon className="w-4 h-4 text-cyan-300" />
                        <span className="truncate">{file.name}</span>
                        <span className="text-white/50">({formatBytes(file.size)})</span>
                    </div>

                    <Button
                        type="button"
                        onClick={handleUploadAndAnalyze}
                        disabled={isBusy}
                        className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white"
                    >
                        {isBusy ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                {busy === "uploading" ? "Uploading" : "Analyzing"}
                            </>
                        ) : (
                            "Upload & Analyze"
                        )}
                    </Button>

                    <Button
                        type="button"
                        variant="ghost"
                        onClick={handleRemove}
                        disabled={isBusy}
                        className="text-white/70 hover:text-white hover:bg-white/10"
                    >
                        <X className="w-4 h-4" />
                    </Button>
                </>
            )}
        </div>
    );
}