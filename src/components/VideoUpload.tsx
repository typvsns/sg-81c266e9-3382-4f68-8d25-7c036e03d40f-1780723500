import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { uploadVideoFile } from "@/services/storageService";
import type { VideoAnalysisResult } from "@/types";
import { Loader2 } from "lucide-react";

interface VideoUploadProps {
    onAnalysisComplete: (result: VideoAnalysisResult) => void;
}

const MAX_MB = 150;
const MAX_BYTES = MAX_MB * 1024 * 1024;

export function VideoUpload({ onAnalysisComplete }: VideoUploadProps) {
    const { toast } = useToast();
    const inputRef = useRef < HTMLInputElement > (null);

    const [file, setFile] = useState < File | null > (null);
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState(0);
    const [phase, setPhase] = useState < "uploading" | "analyzing" | null > (null);

    function openPicker() {
        inputRef.current?.click();
    }

    function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const f = e.target.files?.[0];
        if (!f) return;

        if (f.size > MAX_BYTES) {
            toast({
                title: "File too large",
                description: `Max file size is ${MAX_MB}MB.`,
                variant: "destructive",
            });
            return;
        }

        setFile(f);
        setProgress(0);
    }

    async function readErrorBody(res: Response) {
        const ct = res.headers.get("content-type") || "";
        try {
            if (ct.includes("application/json")) {
                const j = await res.json();
                return typeof j === "string" ? j : JSON.stringify(j);
            }
            return await res.text();
        } catch {
            return "";
        }
    }

    async function uploadAndAnalyze() {
        if (!file) return;

        try {
            setBusy(true);
            setPhase("uploading");
            setProgress(5);

            const {
                data: { user },
            } = await supabase.auth.getUser();

            if (!user) {
                toast({
                    title: "Sign in required",
                    description: "Please sign in first.",
                    variant: "destructive",
                });
                return;
            }

            const { url, error } = await uploadVideoFile(file, user.id);
            if (error || !url) throw new Error("Upload failed");

            setProgress(60);
            setPhase("analyzing");

            const res = await fetch("/api/transcribe-audio", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ videoUrl: url, platform: "upload" }),
            });

            if (!res.ok) {
                const body = await readErrorBody(res);
                console.error("transcribe-audio failed", {
                    status: res.status,
                    statusText: res.statusText,
                    body,
                });
                throw new Error(body || `Transcription failed (${res.status})`);
            }

            const payload = await res.json();
            const transcript = payload?.transcript ?? "";
            const duration = payload?.duration ?? 60;

            setProgress(90);

            const { data: project, error: projectErr } = await supabase
                .from("projects")
                .insert({
                    user_id: user.id,
                    title: file.name,
                    original_url: url,
                    status: "draft",
                    platform: "upload",
                })
                .select()
                .single();

            if (projectErr || !project) throw new Error("Project creation failed");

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

            setFile(null);
            setProgress(0);
            setPhase(null);
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Upload error";
            console.error(err);
            toast({
                title: "Upload failed",
                description: msg,
                variant: "destructive",
            });
            setProgress(0);
            setPhase(null);
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="relative w-full mt-3">
            {busy && (
                <div
                    className="absolute inset-0 rounded-md bg-gradient-to-r from-cyan-400 to-purple-500 opacity-20 transition-all"
                    style={{ width: `${progress}%` }}
                />
            )}

            <div className="relative z-10 flex items-center justify-between gap-4 px-1">
                <div className="text-sm text-white/70">
                    Or upload a video instead. (Max. {MAX_MB}mb)
                    {busy && (
                        <span className="ml-2 text-white/60">
                            {phase === "uploading" ? "Uploading" : "Analyzing"}{" "}
                            {Math.round(progress)}%
                        </span>
                    )}
                </div>

                <input
                    ref={inputRef}
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={onFileChange}
                    disabled={busy}
                />

                <Button
                    type="button"
                    onClick={file ? uploadAndAnalyze : openPicker}
                    disabled={busy}
                    className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
                >
                    {busy ? (
                        <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            {phase === "uploading" ? "Uploading" : "Analyzing"}
                        </>
                    ) : file ? (
                        "Upload"
                    ) : (
                        "Choose file"
                    )}
                </Button>
            </div>
        </div>
    );
}

export default VideoUpload;