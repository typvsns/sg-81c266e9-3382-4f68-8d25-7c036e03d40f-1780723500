import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Upload, File as FileIcon, X, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { uploadVideoFile } from "@/services/storageService";
import type { VideoAnalysisResult } from "@/types";

interface VideoUploadProps {
    onAnalysisComplete: (result: VideoAnalysisResult) => void;
}

const MAX_MB = 150;
const MAX_BYTES = MAX_MB * 1024 * 1024;

export function VideoUpload({ onAnalysisComplete }: VideoUploadProps) {
    const { toast } = useToast();

    const [file, setFile] = useState < File | null > (null);
    const [isUploading, setIsUploading] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const validTypes = ["video/mp4", "video/quicktime", "video/x-msvideo", "video/webm"];

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
        return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    };

    const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];
        if (!selectedFile) return;

        if (!validTypes.includes(selectedFile.type)) {
            toast({
                title: "Invalid file type",
                description: "Please upload a video file (MP4, MOV, AVI, or WEBM).",
                variant: "destructive",
            });
            return;
        }

        if (selectedFile.size > MAX_BYTES) {
            toast({
                title: "File too large",
                description: `Please upload a video smaller than ${MAX_MB}MB.`,
                variant: "destructive",
            });
            return;
        }

        setFile(selectedFile);
        setUploadProgress(0);
    };

    const handleRemoveFile = () => {
        setFile(null);
        setUploadProgress(0);
    };

    const handleUploadAndAnalyze = async () => {
        if (!file) return;

        try {
            setIsUploading(true);
            setIsAnalyzing(false);
            setUploadProgress(5);

            const {
                data: { user },
            } = await supabase.auth.getUser();

            if (!user) {
                toast({
                    title: "Authentication required",
                    description: "Please sign in to upload videos.",
                    variant: "destructive",
                });
                return;
            }

            const username = user.id;

            setUploadProgress(15);

            // Upload video to Supabase Storage
            const { url, error } = await uploadVideoFile(file, username);

            if (error || !url) {
                throw new Error(error?.message || "Failed to upload video");
            }

            setUploadProgress(60);
            setIsUploading(false);
            setIsAnalyzing(true);

            // Transcribe
            setUploadProgress(70);

            const transcribeResponse = await fetch("/api/transcribe-audio", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    videoUrl: url,
                    platform: "upload",
                }),
            });

            if (!transcribeResponse.ok) {
                throw new Error("Failed to transcribe video");
            }

            const { transcript, duration } = await transcribeResponse.json();

            setUploadProgress(85);

            // Create project in database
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
                throw new Error("Failed to create project");
            }

            setUploadProgress(100);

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
                title: "Video uploaded successfully",
                description: "Your video is ready for analysis.",
            });

            setFile(null);
            setUploadProgress(0);
        } catch (error) {
            console.error("Upload error:", error);
            toast({
                title: "Upload failed",
                description: error instanceof Error ? error.message : "Failed to upload video.",
                variant: "destructive",
            });
        } finally {
            setIsUploading(false);
            setIsAnalyzing(false);
        }
    };

    const busy = isUploading || isAnalyzing;

    return (
        <Card className="glass-card">
            <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                    <Upload className="w-5 h-5" />
                    Upload Your Own Video
                </CardTitle>
                <CardDescription className="text-white/70">
                    Upload a video file from your device (MP4, MOV, AVI, or WEBM, max {MAX_MB}MB)
                </CardDescription>
            </CardHeader>

            <CardContent>
                {!file ? (
                    <div className="space-y-4">
                        <label
                            htmlFor="video-upload"
                            className="relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-cyan-400/50 transition-colors bg-white/5 overflow-hidden"
                        >
                            {/* Progress line across the background */}
                            {(isUploading || isAnalyzing) && (
                                <div className="absolute inset-0 pointer-events-none">
                                    <div className="absolute left-0 right-0 top-0 h-full bg-white/0" />
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-2 bg-white/10" />
                                    <div
                                        className="absolute left-0 top-1/2 -translate-y-1/2 h-2 bg-gradient-to-r from-cyan-400 to-purple-400 transition-all duration-300"
                                        style={{ width: `${uploadProgress}%` }}
                                    />
                                </div>
                            )}

                            <div className="relative z-10 flex flex-col items-center justify-center pt-5 pb-6">
                                <Upload className="w-12 h-12 mb-4 text-white/50" />
                                <p className="mb-2 text-sm text-white/70">
                                    <span className="font-semibold">Click to upload</span> or drag and drop
                                </p>
                                <p className="text-xs text-white/50">
                                    Or upload a video instead. (Max. {MAX_MB}mb)
                                </p>
                            </div>

                            <input
                                id="video-upload"
                                type="file"
                                accept="video/*"
                                className="hidden"
                                onChange={handleFileSelect}
                                disabled={busy}
                            />
                        </label>

                        {(isUploading || isAnalyzing) && (
                            <p className="text-sm text-white/70 text-center">
                                {isUploading ? "Uploading video..." : "Analyzing video..."}
                            </p>
                        )}
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 p-4 bg-white/10 rounded-lg border border-white/20">
                            <FileIcon className="w-8 h-8 text-cyan-400" />
                            <div className="flex-1">
                                <p className="text-white font-medium truncate">{file.name}</p>
                                <p className="text-sm text-white/60">{formatFileSize(file.size)}</p>
                            </div>

                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleRemoveFile}
                                disabled={busy}
                                className="text-white/70 hover:text-white hover:bg-white/10"
                            >
                                <X className="w-4 h-4" />
                            </Button>
                        </div>

                        {(isUploading || isAnalyzing) && (
                            <div className="space-y-2">
                                <div className="w-full bg-white/10 rounded-full h-2.5">
                                    <div
                                        className="bg-gradient-to-r from-cyan-400 to-purple-400 h-2.5 rounded-full transition-all duration-300"
                                        style={{ width: `${uploadProgress}%` }}
                                    />
                                </div>
                                <p className="text-sm text-white/70 text-center">
                                    {isUploading ? "Uploading video..." : "Analyzing video..."}
                                </p>
                            </div>
                        )}

                        <Button
                            onClick={handleUploadAndAnalyze}
                            disabled={busy}
                            className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
                        >
                            {busy ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    {isUploading ? "Uploading..." : "Analyzing..."}
                                </>
                            ) : (
                                <>
                                    <Upload className="w-4 h-4 mr-2" />
                                    Upload & Analyze
                                </>
                            )}
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}