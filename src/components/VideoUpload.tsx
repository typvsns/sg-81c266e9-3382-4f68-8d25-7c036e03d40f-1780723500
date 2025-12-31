import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, File as FileIcon, X, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { uploadVideoFile } from "@/services/storageService";
import type { VideoAnalysisResult } from "@/types";

interface VideoUploadProps {
    onAnalysisComplete: (result: VideoAnalysisResult) => void;
    onUploadModeChange?: (enabled: boolean) => void;
}

export function VideoUpload({ onAnalysisComplete, onUploadModeChange }: VideoUploadProps) {
    const { toast } = useToast();
    const [file, setFile] = useState < File | null > (null);
    const [isUploading, setIsUploading] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const validTypes = ["video/mp4", "video/quicktime", "video/x-msvideo", "video/webm"];
    const maxSize = 500 * 1024 * 1024;

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];
        if (!selectedFile) return;

        if (!validTypes.includes(selectedFile.type)) {
            toast({
                title: "Invalid file type",
                description: "Upload MP4, MOV, AVI, or WEBM",
                variant: "destructive",
            });
            return;
        }

        if (selectedFile.size > maxSize) {
            toast({
                title: "File too large",
                description: "Max file size is 500MB",
                variant: "destructive",
            });
            return;
        }

        setFile(selectedFile);
        setUploadProgress(0);
        onUploadModeChange?.(true);
    };

    const handleRemoveFile = () => {
        setFile(null);
        setUploadProgress(0);
        onUploadModeChange?.(false);
    };

    const safeTitle = (name: string) => {
        // keep it sane for DB inserts and UI
        const trimmed = name.trim();
        return trimmed.length > 180 ? trimmed.slice(0, 180) : trimmed;
    };

    const handleUploadAndAnalyze = async () => {
        if (!file) return;

        try {
            setIsUploading(true);
            setUploadProgress(10);

            const { data: { user }, error: userErr } = await supabase.auth.getUser();
            if (userErr || !user) {
                toast({
                    title: "Sign in required",
                    description: "Please sign in to upload a video",
                    variant: "destructive",
                });
                setIsUploading(false);
                return;
            }

            // Use user.id for folder naming. No profiles.username dependency.
            const ownerKey = user.id;

            setUploadProgress(25);

            const { url, error } = await uploadVideoFile(file, ownerKey);
            if (error || !url) {
                throw new Error(error?.message || "Upload failed");
            }

            setUploadProgress(55);
            setIsUploading(false);
            setIsAnalyzing(true);

            const transcribeResponse = await fetch("/api/transcribe-audio", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ videoUrl: url, platform: "upload" }),
            });

            if (!transcribeResponse.ok) {
                const text = await transcribeResponse.text().catch(() => "");
                throw new Error(text || "Transcription failed");
            }

            const { transcript, duration } = await transcribeResponse.json();
            setUploadProgress(80);

            const { data: project, error: projectError } = await supabase
                .from("projects")
                .insert({
                    user_id: user.id,
                    title: safeTitle(file.name),
                    original_url: url,
                    status: "draft",
                    platform: "upload",
                })
                .select()
                .single();

            if (projectError || !project) {
                throw new Error(projectError?.message || "Failed to create project");
            }

            setUploadProgress(100);

            const analysisResult: VideoAnalysisResult = {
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
            };

            onAnalysisComplete(analysisResult);

            toast({
                title: "Upload complete",
                description: "Video ready for analysis",
            });

            setFile(null);
            setUploadProgress(0);
            onUploadModeChange?.(false);
        } catch (error) {
            toast({
                title: "Upload failed",
                description: error instanceof Error ? error.message : "Error uploading video",
                variant: "destructive",
            });
        } finally {
            setIsUploading(false);
            setIsAnalyzing(false);
        }
    };

    const busy = isUploading || isAnalyzing;

    return (
        <div className="mt-3">
            <div className="flex items-center gap-3 rounded-lg border border-white/20 bg-white/5 px-4 py-3">
                <input
                    id="video-upload-inline"
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={handleFileSelect}
                />

                {!file ? (
                    <label
                        htmlFor="video-upload-inline"
                        className="flex items-center gap-2 text-sm text-white/70 cursor-pointer hover:text-white"
                    >
                        <Upload className="w-4 h-4" />
                        Or upload a video file instead
                        <span className="text-xs text-white/40">(MP4, MOV, AVI, WEBM, max 500MB)</span>
                    </label>
                ) : (
                    <>
                        <FileIcon className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span className="text-sm text-white truncate flex-1">{file.name}</span>

                        {busy && (
                            <span className="text-xs text-white/60 whitespace-nowrap">
                                {uploadProgress}%
                            </span>
                        )}

                        <button
                            onClick={handleRemoveFile}
                            className="text-white/50 hover:text-white"
                            disabled={busy}
                            aria-label="Remove file"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <Button
                            size="sm"
                            onClick={handleUploadAndAnalyze}
                            disabled={busy}
                            className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
                        >
                            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : "Analyze"}
                        </Button>
                    </>
                )}
            </div>

            {busy && (
                <div className="mt-2 h-1.5 w-full rounded-full bg-white/10">
                    <div
                        className="h-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-purple-400 transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                    />
                </div>
            )}
        </div>
    );
}