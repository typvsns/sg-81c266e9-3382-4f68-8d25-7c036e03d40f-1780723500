import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, File as FileIcon, X, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { uploadVideoFile } from "@/services/storageService";
import type { VideoAnalysisResult } from "@/types";

interface VideoUploadProps {
    onAnalysisComplete: (result: VideoAnalysisResult) => void;
    className?: string;
}

export function VideoUpload({ onAnalysisComplete, className }: VideoUploadProps) {
    const { toast } = useToast();
    const inputRef = useRef < HTMLInputElement | null > (null);

    const [file, setFile] = useState < File | null > (null);
    const [busy, setBusy] = useState < "idle" | "uploading" | "analyzing" > ("idle");

    const isBusy = busy !== "idle";

    const validTypes = ["video/mp4", "video/quicktime", "video/x-msvideo", "video/webm"];

    const handlePickClick = () => {
        inputRef.current?.click();
    };

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0] || null;

        if (!selectedFile) return;

        if (!validTypes.includes(selectedFile.type)) {
            toast({
                title: "Invalid file type",
                description: "Upload MP4, MOV, AVI, or WEBM.",
                variant: "destructive",
            });
            event.target.value = "";
            return;
        }

        const maxSize = 500 * 1024 * 1024;
        if (selectedFile.size > maxSize) {
            toast({
                title: "File too large",
                description: "Upload a video under 500MB.",
                variant: "destructive",
            });
            event.target.value = "";
            return;
        }

        setFile(selectedFile);
    };

    const handleRemove = () => {
        setFile(null);
        if (inputRef.current) inputRef.current.value = "";
    };

    const handleUploadAndAnalyze = async () => {
        if (!file) return;

        try {
            setBusy("uploading");

            const { data: userResp, error: userErr } = await supabase.auth.getUser();
            if (userErr) throw userErr;

            const user = userResp.user;
            if (!user) {
                toast({
                    title: "Sign in required",
                    description: "Please sign in to upload videos.",
                    variant: "destructive",
                });
                return;
            }

            const ownerKey = user.id;

            const { url, error } = await uploadVideoFile(file, ownerKey, "general");
            if (error || !url) {
                const details =
                    (error as any)?.message ||
                    (error as any)?.error_description ||
                    JSON.stringify(error);

                toast({
                    title: "Upload failed",
                    description: details || "Supabase Storage rejected the upload.",
                    variant: "destructive",
                });

                console.error("Supabase upload error object:", error);
                return;
            }

            setBusy("analyzing");

            const transcribeResponse = await fetch("/api/transcribe-audio", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ videoUrl: url, platform: "upload" }),
            });

            if (!transcribeResponse.ok) {
                const errJson = await transcribeResponse.json().catch(() => null);
                throw new Error(errJson?.details || errJson?.error || "Failed to transcribe video");
            }

            const { transcript, duration } = await transcribeResponse.json();

            const { data: project, error: projectError } = await supabase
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

            if (projectError || !project) {
                throw new Error(projectError?.message || "Failed to create project");
            }

            const analysisResult: VideoAnalysisResult = {
                projectId: project.id,
                originalScript: transcript || "No transcript available",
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
            };

            onAnalysisComplete(analysisResult);

            toast({
                title: "Upload complete",
                description: "Your video is ready.",
            });

            setFile(null);
            if (inputRef.current) inputRef.current.value = "";
        } catch (error) {
            console.error("Upload/analyze error:", error);
            toast({
                title: "Upload failed",
                description: error instanceof Error ? error.message : "Upload failed",
                variant: "destructive",
            });
        } finally {
            setBusy("idle");
        }
    };

    const formatSize = (bytes: number) => {
        const mb = bytes / (1024 * 1024);
        if (mb < 1) return `${Math.round(bytes / 1024)} KB`;
        return `${mb.toFixed(1)} MB`;
    };

    return (
        <div className={className}>
            <div className="flex flex-col gap-3 rounded-lg border border-white/20 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-3">
                    <div className="text-sm text-white/80">
                        Or upload a video instead.
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            ref={inputRef}
                            type="file"
                            accept="video/*"
                            className="hidden"
                            onChange={handleFileSelect}
                            disabled={isBusy}
                        />

                        {!file ? (
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={handlePickClick}
                                disabled={isBusy}
                                className="bg-white/10 text-white hover:bg-white/15"
                            >
                                <Upload className="w-4 h-4 mr-2" />
                                Choose file
                            </Button>
                        ) : (
                            <>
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
                                        "Upload and analyze"
                                    )}
                                </Button>

                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={handleRemove}
                                    disabled={isBusy}
                                    className="text-white/70 hover:text-white hover:bg-white/10"
                                    aria-label="Remove file"
                                >
                                    <X className="w-4 h-4" />
                                </Button>
                            </>
                        )}
                    </div>
                </div>

                {file && (
                    <div className="flex items-center gap-2 text-xs text-white/70">
                        <FileIcon className="w-4 h-4 text-cyan-300" />
                        <div className="truncate">
                            {file.name} ({formatSize(file.size)})
                        </div>
                    </div>
                )}

                <div className="text-xs text-white/50">
                    MP4, MOV, AVI, or WEBM. Max 500MB.
                </div>
            </div>
        </div>
    );
}