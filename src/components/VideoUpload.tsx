// src/components/VideoUpload.tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, File as FileIcon, X, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { uploadVideoFile } from "@/services/storageService";
import type { VideoAnalysisResult } from "@/types";

interface VideoUploadProps {
    onAnalysisComplete: (result: VideoAnalysisResult) => void;
}

export function VideoUpload({ onAnalysisComplete }: VideoUploadProps) {
    const { toast } = useToast();
    const [file, setFile] = useState < File | null > (null);
    const [isUploading, setIsUploading] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];
        if (!selectedFile) return;

        const validTypes = ["video/mp4", "video/quicktime", "video/x-msvideo", "video/webm"];
        if (!validTypes.includes(selectedFile.type)) {
            toast({
                title: "Invalid file type",
                description: "Upload MP4, MOV, AVI, or WEBM",
                variant: "destructive",
            });
            return;
        }

        const maxSize = 500 * 1024 * 1024;
        if (selectedFile.size > maxSize) {
            toast({
                title: "File too large",
                description: "Max file size is 500MB",
                variant: "destructive",
            });
            return;
        }

        setFile(selectedFile);
    };

    const handleRemoveFile = () => {
        setFile(null);
    };

    const handleUploadAndAnalyze = async () => {
        if (!file) return;

        try {
            setIsUploading(true);

            const {
                data: { user },
            } = await supabase.auth.getUser();

            if (!user) {
                toast({
                    title: "Sign in required",
                    description: "Please sign in to upload a video",
                    variant: "destructive",
                });
                return;
            }

            const { data: profile } = await supabase
                .from("profiles")
                .select("username")
                .eq("id", user.id)
                .single();

            const username = profile?.username || user.id;

            const { url, error } = await uploadVideoFile(file, username);
            if (error || !url) throw new Error("Upload failed");

            setIsUploading(false);
            setIsAnalyzing(true);

            const transcribeResponse = await fetch("/api/transcribe-audio", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ videoUrl: url, platform: "upload" }),
            });

            if (!transcribeResponse.ok) throw new Error("Transcription failed");

            const { transcript, duration } = await transcribeResponse.json();

            const analysisResult: VideoAnalysisResult = {
                projectId: crypto.randomUUID(),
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

    return (
        <div className="mt-4 flex items-center gap-3 rounded-lg border border-white/20 bg-white/5 px-4 py-3">
            <input
                id="video-upload-inline"
                type="file"
                accept="video/*"
                className="hidden"
                onChange={handleFileSelect}
            />

            {!file ? (
                <>
                    <label
                        htmlFor="video-upload-inline"
                        className="flex items-center gap-2 text-sm text-white/70 cursor-pointer hover:text-white"
                    >
                        <Upload className="w-4 h-4" />
                        Upload a video file instead
                    </label>
                </>
            ) : (
                <>
                    <FileIcon className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span className="text-sm text-white truncate flex-1">{file.name}</span>
                    <button
                        onClick={handleRemoveFile}
                        className="text-white/50 hover:text-white"
                        disabled={isUploading || isAnalyzing}
                    >
                        <X className="w-4 h-4" />
                    </button>
                    <Button
                        size="sm"
                        onClick={handleUploadAndAnalyze}
                        disabled={isUploading || isAnalyzing}
                        className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
                    >
                        {isUploading || isAnalyzing ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            "Analyze"
                        )}
                    </Button>
                </>
            )}
        </div>
    );
}