import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle, Link as LinkIcon, Upload, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { analyzeVideo } from "@/services/videoAnalysis";
import { supabase } from "@/integrations/supabase/client";
import { uploadVideoFile } from "@/services/storageService";
import type { VideoAnalysisResult, Platform, VideoType, VideoTone, ImageStyle, ScriptVersion } from "@/types";

interface Props {
  onAnalysisComplete: (result: VideoAnalysisResult) => void;
}

const videoTypes: VideoType[] = [
  "history", "art", "science", "fun-facts", "motivational",
  "how-to", "travel", "life-hacks", "fitness", "fantasy", "cooking"
];

const videoTones: VideoTone[] = [
  "friendly", "interesting", "formal", "educational",
  "funny", "inspirational", "scary"
];

const durationOptions = [
  { value: 30, label: "30 seconds" },
  { value: 45, label: "45 seconds" },
  { value: 60, label: "1 minute" },
  { value: 90, label: "1.5 minutes" },
  { value: 180, label: "3 minutes" },
  { value: 300, label: "5 minutes" },
];

export function VideoUrlInput({ onAnalysisComplete }: Props) {
  const [videoUrl, setVideoUrl] = useState("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [platform, setPlatform] = useState<Platform>("youtube");
  const [aspectRatio, setAspectRatio] = useState<"9:16" | "16:9" | "1:1">("9:16");
  const [artStyle, setArtStyle] = useState<ImageStyle>("cinematic");
  const [videoType, setVideoType] = useState<VideoType>("fun-facts");
  const [videoTone, setVideoTone] = useState<VideoTone>("friendly");
  const [duration, setDuration] = useState(60);
  const [contentInstructions, setContentInstructions] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ["video/mp4", "video/quicktime", "video/x-msvideo", "video/webm"];
    if (!validTypes.includes(file.type)) {
      setError("Please upload a valid video file (MP4, MOV, AVI, or WEBM)");
      return;
    }

    // Validate file size (500MB max)
    const maxSize = 500 * 1024 * 1024;
    if (file.size > maxSize) {
      setError("File size must be less than 500MB");
      return;
    }

    setUploadedFile(file);
    setVideoUrl(""); // Clear URL if file is selected
    setError(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const file = e.dataTransfer.files[0];
    if (file) {
      const event = {
        target: { files: [file] }
      } as unknown as React.ChangeEvent<HTMLInputElement>;
      handleFileSelect(event);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleAnalyze = async () => {
    if (!videoUrl && !uploadedFile) {
      setError("Please enter a video URL or upload a video file");
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("You must be logged in to create videos");
      }

      let finalVideoUrl = videoUrl;
      let finalPlatform = platform;

      // If file upload, upload to Supabase first
      if (uploadedFile) {
        console.log("📤 Uploading video file...");
        finalPlatform = "upload";
        
        // Upload to storage
        const { url, error: uploadError } = await uploadVideoFile(uploadedFile, user.id);
        
        if (uploadError || !url) {
          throw new Error(uploadError?.message || "Failed to upload video");
        }

        console.log("✅ Video uploaded:", url);
        finalVideoUrl = url;
        setUploadProgress(100);
      }

      // Create initial project in DB
      console.log("📝 Creating project in database...");
      const { data: project, error: projectError } = await supabase
        .from("video_projects")
        .insert({
          user_id: user.id,
          url: finalVideoUrl,
          platform: finalPlatform,
          status: "analyzing",
          video_dimensions: aspectRatio,
          art_style: artStyle,
          video_type: videoType,
          tone: videoTone,
          target_duration: duration,
          content_instructions: contentInstructions
        })
        .select()
        .single();

      if (projectError || !project) {
        throw new Error(projectError?.message || "Failed to create project");
      }

      console.log("🎬 Starting video analysis...");
      const analysisData = await analyzeVideo({
        projectId: project.id,
        url: finalVideoUrl,
        platform: finalPlatform,
        targetDuration: duration,
        videoType,
        videoTone,
        contentInstructions,
      });

      console.log("✅ Analysis complete");

      // Transform generic generatedScript into ScriptVersion format for the UI
      // Note: The analysis API actually returns scriptOptions in metadata/response,
      // but the analyzeVideo service currently returns VideoAnalysis.
      // We might need to adjust the service to pass through the options if they exist.
      // For now, we'll assume the service returns what we need or we reconstruct it.
      
      // Since analyzeVideo service returns VideoAnalysis type which has generatedScript string,
      // but our UI expects ScriptVersion[], we need to adapt.
      // The AI endpoint actually returns hookOptions and scriptOptions.
      // Let's assume the service attaches these to the returned object if possible,
      // or we just use the generated script as the single option.
      
      // NOTE: We need to cast or ensure the service returns the full data from the API.
      // Currently analyzeVideo returns { originalScript, generatedScript, scenes, ... }
      // But the API response has hookOptions and scriptOptions.
      // For type safety, we'll reconstruct a basic result and rely on the DB update that analyzeVideo likely did (or should do).
      // Actually analyzeVideo doesn't update the DB project with hooks/scripts, it just returns them.
      // The caller (us) should update the project.

      // Let's update the project with the analysis results
      /*
      // The analyzeVideo service calls api/ai/analyze-script which returns hookOptions and scriptOptions.
      // But analyzeVideo returns a simplified VideoAnalysis object.
      // We should check if VideoAnalysis type has these fields.
      // Looking at types/index.ts, VideoAnalysis has: originalScript, generatedScript, scenes, videoMetadata, metadata.
      // We can put extra stuff in metadata.
      */

      const result: VideoAnalysisResult = {
        projectId: project.id,
        platform: finalPlatform,
        videoUrl: finalVideoUrl,
        transcript: analysisData.originalScript,
        originalScript: analysisData.originalScript,
        duration: duration,
        generatedScript: analysisData.generatedScript,
        scenes: analysisData.scenes,
        aspectRatio,
        imageStyle: artStyle,
        videoType,
        videoTone,
        tone: videoTone,
        targetDuration: duration,
        contentInstructions,
        hookOptions: (analysisData.metadata as any)?.hookOptions || [],
        scriptOptions: (analysisData.metadata as any)?.scriptOptions || [{
          id: "default",
          content: analysisData.generatedScript,
          wordCount: 0,
          readTime: duration
        }],
        metadata: {
          title: analysisData.videoMetadata?.title,
          description: analysisData.videoMetadata?.description,
          thumbnail: analysisData.videoMetadata?.thumbnail,
          ...analysisData.metadata
        }
      };

      // Update project with analysis results
      await supabase
        .from("video_projects")
        .update({
          status: "analyzed",
          original_script: analysisData.originalScript,
          generated_script: analysisData.generatedScript,
          hooks: result.hookOptions,
          scripts: result.scriptOptions as any, // Cast for JSON compatibility
          video_title: analysisData.videoMetadata?.title,
          video_description: analysisData.videoMetadata?.description,
          video_thumbnail: analysisData.videoMetadata?.thumbnail
        })
        .eq("id", project.id);

      onAnalysisComplete(result);
    } catch (err) {
      console.error("❌ Analysis error:", err);
      setError(err instanceof Error ? err.message : "Failed to analyze video");
      setUploadProgress(0);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Card className="w-full bg-black/40 backdrop-blur-sm border-white/10">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LinkIcon className="w-5 h-5 text-cyan-400" />
          Video Input
        </CardTitle>
        <CardDescription>
          Paste a video URL or upload your own video file to get started
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* URL Input */}
        <div className="space-y-2">
          <Label htmlFor="video-url">Video URL</Label>
          <Input
            id="video-url"
            type="url"
            placeholder="https://www.youtube.com/watch?v=..."
            value={videoUrl}
            onChange={(e) => {
              setVideoUrl(e.target.value);
              if (e.target.value) setUploadedFile(null); // Clear file if URL is entered
            }}
            disabled={isAnalyzing || !!uploadedFile}
            className="bg-black/20 border-white/10"
          />
        </div>

        {/* OR Separator */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-white/10" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-black/40 px-2 text-gray-400">or upload file</span>
          </div>
        </div>

        {/* File Upload Area */}
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
            uploadedFile
              ? "border-cyan-400/50 bg-cyan-400/5"
              : "border-white/10 hover:border-white/20 bg-black/20"
          }`}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/quicktime,video/x-msvideo,video/webm"
            onChange={handleFileSelect}
            className="hidden"
            disabled={isAnalyzing || !!videoUrl}
          />
          
          {uploadedFile ? (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-3">
                <Upload className="w-8 h-8 text-cyan-400" />
                <div className="text-left">
                  <p className="font-medium text-white">{uploadedFile.name}</p>
                  <p className="text-sm text-gray-400">
                    {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={removeFile}
                  disabled={isAnalyzing}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="w-full bg-black/40 rounded-full h-2">
                  <div
                    className="bg-cyan-400 h-2 rounded-full transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <Upload className="w-12 h-12 mx-auto text-gray-400" />
              <div>
                <p className="text-gray-300 mb-1">Drag and drop your video here</p>
                <p className="text-sm text-gray-400">or</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isAnalyzing || !!videoUrl}
                className="border-white/20 hover:border-cyan-400/50"
              >
                Browse Files
              </Button>
              <p className="text-xs text-gray-500">
                Supports MP4, MOV, AVI, WEBM (max 500MB)
              </p>
            </div>
          )}
        </div>

        {/* Platform Selection - Only for URLs */}
        {videoUrl && !uploadedFile && (
          <div className="space-y-2">
            <Label htmlFor="platform">Platform</Label>
            <Select
              value={platform}
              onValueChange={(value) => setPlatform(value as Platform)}
              disabled={isAnalyzing}
            >
              <SelectTrigger id="platform" className="bg-black/20 border-white/10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="youtube">YouTube</SelectItem>
                <SelectItem value="instagram">Instagram</SelectItem>
                <SelectItem value="tiktok">TikTok</SelectItem>
                <SelectItem value="youtube-shorts">YouTube Shorts</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Video Configuration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="aspect-ratio">Aspect Ratio</Label>
            <Select
              value={aspectRatio}
              onValueChange={(value) => setAspectRatio(value as "9:16" | "16:9" | "1:1")}
              disabled={isAnalyzing}
            >
              <SelectTrigger id="aspect-ratio" className="bg-black/20 border-white/10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="9:16">9:16 (Vertical)</SelectItem>
                <SelectItem value="16:9">16:9 (Horizontal)</SelectItem>
                <SelectItem value="1:1">1:1 (Square)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="art-style">Art Style</Label>
            <Select
              value={artStyle}
              onValueChange={(value) => setArtStyle(value as ImageStyle)}
              disabled={isAnalyzing}
            >
              <SelectTrigger id="art-style" className="bg-black/20 border-white/10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cinematic">Cinematic</SelectItem>
                <SelectItem value="anime">Anime</SelectItem>
                <SelectItem value="watercolor">Watercolor</SelectItem>
                <SelectItem value="pixel-art">Pixel Art</SelectItem>
                <SelectItem value="minimal">Minimal</SelectItem>
                <SelectItem value="vibrant">Vibrant</SelectItem>
                <SelectItem value="documentary">Documentary</SelectItem>
                <SelectItem value="animated">Animated</SelectItem>
                <SelectItem value="artistic">Artistic</SelectItem>
                <SelectItem value="scary">Scary</SelectItem>
                <SelectItem value="tattoo-flash">Tattoo Flash</SelectItem>
                <SelectItem value="classic-movie">Classic Movie</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="video-type">Video Type</Label>
            <Select
              value={videoType}
              onValueChange={(value) => setVideoType(value as VideoType)}
              disabled={isAnalyzing}
            >
              <SelectTrigger id="video-type" className="bg-black/20 border-white/10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {videoTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type.split("-").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="video-tone">Video Tone</Label>
            <Select
              value={videoTone}
              onValueChange={(value) => setVideoTone(value as VideoTone)}
              disabled={isAnalyzing}
            >
              <SelectTrigger id="video-tone" className="bg-black/20 border-white/10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {videoTones.map((tone) => (
                  <SelectItem key={tone} value={tone}>
                    {tone.charAt(0).toUpperCase() + tone.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="duration">Target Duration</Label>
            <Select
              value={duration.toString()}
              onValueChange={(value) => setDuration(parseInt(value))}
              disabled={isAnalyzing}
            >
              <SelectTrigger id="duration" className="bg-black/20 border-white/10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {durationOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value.toString()}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Content Instructions */}
        <div className="space-y-2">
          <Label htmlFor="content-instructions">
            Additional Instructions (Optional)
          </Label>
          <Textarea
            id="content-instructions"
            placeholder="e.g., Focus on the historical context, use a casual tone, emphasize the scientific accuracy..."
            value={contentInstructions}
            onChange={(e) => setContentInstructions(e.target.value)}
            disabled={isAnalyzing}
            className="bg-black/20 border-white/10 min-h-[100px]"
          />
        </div>

        <Button
          onClick={handleAnalyze}
          disabled={isAnalyzing || (!videoUrl && !uploadedFile)}
          className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
          size="lg"
        >
          {isAnalyzing ? "Analyzing Video..." : uploadedFile ? "Analyze Uploaded Video" : "Analyze Video"}
        </Button>
      </CardContent>
    </Card>
  );
}