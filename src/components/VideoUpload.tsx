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
import type { VideoAnalysisResult } from "@/types";

const MAX_UPLOAD_MB = 150;
const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

interface VideoUploadProps {
  onAnalysisComplete: (result: VideoAnalysisResult) => void;
}

export function VideoUpload({ onAnalysisComplete }: VideoUploadProps) {
  const { toast } = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    const validTypes = ["video/mp4", "video/quicktime", "video/x-msvideo", "video/webm"];
    if (!validTypes.includes(selectedFile.type)) {
      toast({
        title: "Invalid file type",
        description: "Please upload a video file (MP4, MOV, AVI, or WEBM)",
        variant: "destructive",
      });
      return;
    }

    if (selectedFile.size > MAX_UPLOAD_BYTES) {
      toast({
        title: "File too large",
        description: `Please upload a video smaller than ${MAX_UPLOAD_MB}MB`,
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

  async function uploadVideoFileWithProgress(
    fileToUpload: File,
    userId: string,
    bucket: string = "general",
    onProgress?: (percent: number, loaded: number, total: number) => void
  ): Promise<{ url: string | null; error: Error | null; path?: string }> {
    try {
      const timestamp = Date.now();
      const safeName = fileToUpload.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filename = `${timestamp}_${safeName}`;
      const objectPath = `videos/${userId}/${filename}`;

      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;

      const accessToken = sessionData.session?.access_token;
      if (!accessToken) throw new Error("Missing auth session. Please sign in again.");

      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (!supabaseUrl) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");
      if (!anonKey) throw new Error("Missing NEXT_PUBLIC_SUPABASE_ANON_KEY");

      const uploadUrl = `${supabaseUrl}/storage/v1/object/${bucket}/${objectPath}?upsert=false`;

      console.log("📤 XHR upload start", {
        bucket,
        objectPath,
        sizeBytes: fileToUpload.size,
        type: fileToUpload.type,
      });

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        xhr.open("PUT", uploadUrl, true);
        xhr.responseType = "text";

        xhr.setRequestHeader("Authorization", `Bearer ${accessToken}`);
        xhr.setRequestHeader("apikey", anonKey);
        xhr.setRequestHeader("Content-Type", fileToUpload.type || "application/octet-stream");

        xhr.timeout = 20 * 60 * 1000;

        let lastProgressAt = Date.now();
        let fakePct = 2;

        const fallbackTimer = window.setInterval(() => {
          const msSince = Date.now() - lastProgressAt;
          if (msSince > 1500) {
            fakePct = Math.min(65, fakePct + 1);
            onProgress?.(fakePct, 0, fileToUpload.size);
          }
        }, 500);

        xhr.upload.onprogress = (e) => {
          lastProgressAt = Date.now();

          if (e.lengthComputable && e.total > 0) {
            const pct = Math.min(99, Math.round((e.loaded / e.total) * 100));
            onProgress?.(pct, e.loaded, e.total);
          } else {
            fakePct = Math.min(65, fakePct + 1);
            onProgress?.(fakePct, 0, fileToUpload.size);
          }
        };

        xhr.onerror = () => {
          window.clearInterval(fallbackTimer);
          console.error("❌ XHR upload network error", { status: xhr.status, response: xhr.responseText });
          reject(new Error("Network error during upload. Connection dropped or blocked."));
        };

        xhr.ontimeout = () => {
          window.clearInterval(fallbackTimer);
          console.error("❌ XHR upload timeout", { status: xhr.status, response: xhr.responseText });
          reject(new Error("Upload timed out. Try again on a stronger connection."));
        };

        xhr.onload = () => {
          window.clearInterval(fallbackTimer);

          const ok = xhr.status >= 200 && xhr.status < 300;
          console.log("📥 XHR upload complete", {
            ok,
            status: xhr.status,
            response: (xhr.responseText || "").slice(0, 400),
          });

          if (!ok) {
            const body = (xhr.responseText || "").slice(0, 800);
            reject(new Error(`Upload failed (HTTP ${xhr.status})${body ? `: ${body}` : ""}`));
            return;
          }

          onProgress?.(100, fileToUpload.size, fileToUpload.size);
          resolve();
        };

        xhr.send(fileToUpload);
      });

      const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(objectPath);
      return { url: publicUrlData.publicUrl, error: null, path: objectPath };
    } catch (error) {
      console.error("XHR Storage upload exception:", error);
      return { url: null, error: error as Error };
    }
  }

  const handleUploadAndAnalyze = async () => {
    if (!file) return;

    try {
      setIsUploading(true);
      setIsAnalyzing(false);
      setUploadProgress(2);

      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;

      const user = authData.user;
      if (!user) {
        toast({
          title: "Authentication required",
          description: "Please sign in to upload videos",
          variant: "destructive",
        });
        setIsUploading(false);
        return;
      }

      const { url, error: uploadError } = await uploadVideoFileWithProgress(
        file,
        user.id,
        "general",
        (pct) => setUploadProgress(pct)
      );

      if (uploadError || !url) {
        throw new Error(uploadError?.message || "Failed to upload video");
      }

      setIsUploading(false);
      setIsAnalyzing(true);
      setUploadProgress(90);

      const transcribeResponse = await fetch("/api/transcribe-audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoUrl: url,
          platform: "upload",
        }),
      });

      if (!transcribeResponse.ok) {
        const text = await transcribeResponse.text().catch(() => "");
        throw new Error(`Failed to transcribe video (HTTP ${transcribeResponse.status})${text ? `: ${text}` : ""}`);
      }

      const json = await transcribeResponse.json();
      const transcript = typeof json?.transcript === "string" ? json.transcript : "";
      const duration = typeof json?.duration === "number" ? json.duration : 60;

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
        title: "Video uploaded successfully!",
        description: "Your video is ready for analysis",
      });

      setFile(null);
      setUploadProgress(0);
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Failed to upload video",
        variant: "destructive",
      });
      setUploadProgress(0);
    } finally {
      setIsUploading(false);
      setIsAnalyzing(false);
    }
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Upload className="w-5 h-5" />
          Upload Your Own Video
        </CardTitle>
        <CardDescription className="text-white/70">
          Upload a video file from your device (MP4, MOV, AVI, or WEBM, max {MAX_UPLOAD_MB}MB)
        </CardDescription>
      </CardHeader>

      <CardContent>
        {!file ? (
          <div className="space-y-3">
            <label
              htmlFor="video-upload"
              className="relative flex items-center justify-between w-full rounded-lg border border-white/20 bg-white/5 px-4 py-3 cursor-pointer hover:border-cyan-400/50 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Upload className="w-5 h-5 text-white/60 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm text-white/80 truncate">
                    Or upload a video instead. (Max. {MAX_UPLOAD_MB}MB)
                  </div>
                  <div className="text-xs text-white/50 truncate">
                    MP4, MOV, AVI, or WEBM
                  </div>
                </div>
              </div>

              <Button
                type="button"
                className="shrink-0 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
              >
                Choose file
              </Button>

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
            <div className="relative overflow-hidden rounded-lg border border-white/20 bg-white/5">
              <div
                className="absolute inset-y-0 left-0 bg-white/10"
                style={{ width: `${uploadProgress}%` }}
              />
              <div className="relative flex items-center gap-3 p-4">
                <FileIcon className="w-8 h-8 text-cyan-400" />
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate">{file.name}</p>
                  <p className="text-sm text-white/60">
                    {formatFileSize(file.size)}
                    {isUploading || isAnalyzing ? `, ${uploadProgress}%` : ""}
                  </p>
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
            </div>

            {(isUploading || isAnalyzing) && (
              <p className="text-sm text-white/70 text-center">
                {isUploading ? "Uploading video..." : "Analyzing video..."}
              </p>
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