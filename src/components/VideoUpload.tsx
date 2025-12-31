import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, File, X, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { uploadVideoFile } from "@/services/storageService";
import type { VideoAnalysisResult } from "@/types";

interface VideoUploadProps {
  onAnalysisComplete: (result: VideoAnalysisResult) => void;
}

export function VideoUpload({ onAnalysisComplete }: VideoUploadProps) {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    // Validate file type
    const validTypes = ["video/mp4", "video/quicktime", "video/x-msvideo", "video/webm"];
    if (!validTypes.includes(selectedFile.type)) {
      toast({
        title: "Invalid file type",
        description: "Please upload a video file (MP4, MOV, AVI, or WEBM)",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 500MB)
    const maxSize = 500 * 1024 * 1024; // 500MB
    if (selectedFile.size > maxSize) {
      toast({
        title: "File too large",
        description: "Please upload a video smaller than 500MB",
        variant: "destructive",
      });
      return;
    }

    setFile(selectedFile);
  };

  const handleRemoveFile = () => {
    setFile(null);
    setUploadProgress(0);
  };

  const handleUploadAndAnalyze = async () => {
    if (!file) return;

    try {
      setIsUploading(true);
      setUploadProgress(0);

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Authentication required",
          description: "Please sign in to upload videos",
          variant: "destructive",
        });
        return;
      }

      // Use user ID for folder structure since username might not exist on profiles
      const userId = user.id;

      // Upload video to Supabase Storage
      console.log("📤 Uploading video to Supabase Storage...");
      setUploadProgress(20);

      const { url, error } = await uploadVideoFile(file, userId);

      if (error || !url) {
        throw new Error(error?.message || "Failed to upload video");
      }

      console.log("✅ Video uploaded successfully:", url);
      setUploadProgress(50);
      setIsUploading(false);
      setIsAnalyzing(true);

      // 1. Transcribe the uploaded video
      console.log("🎤 Transcribing uploaded video...");
      const transcribeResponse = await fetch("/api/transcribe-audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          videoUrl: url,
          platform: "upload"
        }),
      });

      if (!transcribeResponse.ok) {
        const errorData = await transcribeResponse.json();
        throw new Error(errorData.error || "Failed to transcribe video");
      }

      const { transcript, duration } = await transcribeResponse.json();
      console.log("✅ Transcription complete");
      setUploadProgress(70);

      // 2. Analyze Script (Generate Hooks & Scripts)
      console.log("🤖 Analyzing script and generating hooks...");
      const analysisResponse = await fetch("/api/ai/analyze-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          transcript,
          projectId: "pending", // Temporary ID
          duration: Math.min(duration || 60, 300),
          videoType: "fun-facts",
          videoTone: "friendly"
        }),
      });

      if (!analysisResponse.ok) {
        const errorData = await analysisResponse.json();
        throw new Error(errorData.error || "Failed to analyze script");
      }

      const analysisData = await analysisResponse.json();
      console.log("✅ Script analysis complete");
      setUploadProgress(90);

      // 3. Create project in database
      const { data: project, error: projectError } = await supabase
        .from("video_projects")
        .insert({
          user_id: user.id,
          source_url: url,
          status: "draft",
          platform: "upload",
          original_script: transcript,
          generated_script: analysisData.generatedScript,
          metadata: {
            duration,
            title: file.name
          }
        })
        .select()
        .single();

      if (projectError || !project) {
        console.error("Project creation error:", projectError);
        throw new Error("Failed to create project record");
      }

      setUploadProgress(100);

      // 4. Return complete analysis result
      const analysisResult: VideoAnalysisResult = {
        projectId: project.id,
        videoUrl: url,
        transcript: transcript || "",
        originalScript: transcript || "No transcript available",
        duration: duration || 0,
        generatedScript: analysisData.generatedScript || transcript,
        platform: "upload",
        aspectRatio: "9:16",
        imageStyle: "cinematic",
        videoType: "fun-facts",
        videoTone: "friendly",
        tone: "friendly",
        targetDuration: Math.min(duration || 60, 300),
        hookOptions: analysisData.hookOptions || [],
        scriptOptions: analysisData.scriptOptions || [],
        scenes: analysisData.scenes || [],
        contentInstructions: "",
        metadata: {
          title: file.name,
          duration: duration
        }
      };

      onAnalysisComplete(analysisResult);

      toast({
        title: "Video uploaded successfully!",
        description: "Your video is ready for analysis",
      });

      // Reset state
      setFile(null);
      setUploadProgress(0);
    } catch (error) {
      console.error("Upload/Analysis error:", error);
      toast({
        title: "Process failed",
        description: error instanceof Error ? error.message : "Failed to process video",
        variant: "destructive",
      });
      // Reset analyzing state on error
      setIsAnalyzing(false);
      setUploadProgress(0);
    } finally {
      setIsUploading(false);
      // We don't reset isAnalyzing here if successful, as we transition steps
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Upload className="w-5 h-5" />
          Upload Your Own Video
        </CardTitle>
        <CardDescription className="text-white/70">
          Upload a video file from your device (MP4, MOV, AVI, or WEBM - max 500MB)
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!file ? (
          <div className="space-y-4">
            <label
              htmlFor="video-upload"
              className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-white/20 rounded-lg cursor-pointer hover:border-cyan-400/50 transition-colors bg-white/5"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-12 h-12 mb-4 text-white/50" />
                <p className="mb-2 text-sm text-white/70">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-white/50">
                  MP4, MOV, AVI, or WEBM (MAX. 500MB)
                </p>
              </div>
              <input
                id="video-upload"
                type="file"
                accept="video/*"
                className="hidden"
                onChange={handleFileSelect}
              />
            </label>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-white/10 rounded-lg border border-white/20">
              <File className="w-8 h-8 text-cyan-400" />
              <div className="flex-1">
                <p className="text-white font-medium truncate">{file.name}</p>
                <p className="text-sm text-white/60">{formatFileSize(file.size)}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRemoveFile}
                disabled={isUploading || isAnalyzing}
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
                  {isUploading ? "Uploading video..." : "Analyzing video and generating hooks..."}
                </p>
              </div>
            )}

            <Button
              onClick={handleUploadAndAnalyze}
              disabled={isUploading || isAnalyzing}
              className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
            >
              {isUploading || isAnalyzing ? (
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