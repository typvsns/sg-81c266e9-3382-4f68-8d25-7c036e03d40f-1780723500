import React, { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Youtube, Instagram, Music2, Check } from "lucide-react";
import type { VideoAnalysisResult } from "@/types";
import { analyzeVideo } from "@/services/videoAnalysis";
import { useToast } from "@/hooks/use-toast";
import { v4 as uuidv4 } from "uuid";

interface VideoUrlInputProps {
  onAnalysisComplete: (data: VideoAnalysisResult) => void;
}

type Platform = "youtube" | "instagram" | "tiktok";
type ImageStyle = "cinematic" | "minimal" | "vibrant" | "documentary" | "animated" | "artistic";

const imageStyles: Array<{
  id: ImageStyle;
  name: string;
  description: string;
  thumbnail: string;
}> = [
  {
    id: "cinematic",
    name: "Cinematic",
    description: "Movie-quality visuals with dramatic lighting and composition",
    thumbnail: "/style-cinematic.png",
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Clean, modern aesthetic with elegant simplicity",
    thumbnail: "/style-minimal.png",
  },
  {
    id: "vibrant",
    name: "Vibrant",
    description: "Bold, energetic colors that pop and grab attention",
    thumbnail: "/style-vibrant.png",
  },
  {
    id: "documentary",
    name: "Documentary",
    description: "Authentic, realistic style like professional photography",
    thumbnail: "/style-documentary.png",
  },
  {
    id: "animated",
    name: "Animated",
    description: "3D rendered look with Pixar-quality animation style",
    thumbnail: "/style-animated.png",
  },
  {
    id: "artistic",
    name: "Artistic",
    description: "Creative, expressive visuals with unique artistic flair",
    thumbnail: "/style-artistic.png",
  },
];

const analysisSteps = [
  { id: "fetch", label: "Fetching video data" },
  { id: "transcribe", label: "Transcribing audio" },
  { id: "analyze", label: "Analyzing script" },
  { id: "scenes", label: "Generating scene breakdown" },
  { id: "complete", label: "Analysis complete" },
];

export function VideoUrlInput({ onAnalysisComplete }: VideoUrlInputProps) {
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState<Platform>("youtube");
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16" | "1:1">("9:16");
  const [imageStyle, setImageStyle] = useState<ImageStyle>("cinematic");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const { toast } = useToast();

  const detectPlatform = (url: string): Platform => {
    if (url.includes("youtube.com") || url.includes("youtu.be")) return "youtube";
    if (url.includes("instagram.com")) return "instagram";
    if (url.includes("tiktok.com")) return "tiktok";
    return platform;
  };

  const handleUrlChange = (value: string) => {
    setUrl(value);
    const detected = detectPlatform(value);
    if (detected !== platform) {
      setPlatform(detected);
    }
  };

  const handleAnalyze = async () => {
    if (!url.trim()) {
      toast({
        title: "URL Required",
        description: "Please enter a video URL to analyze",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    setCurrentStep(0);

    try {
      // Simulate progress steps
      const progressInterval = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev < analysisSteps.length - 1) {
            return prev + 1;
          }
          return prev;
        });
      }, 2000);

      const analysis = await analyzeVideo({
        projectId: "temp-project-id",
        url: url.trim(),
        platform,
      });

      clearInterval(progressInterval);
      setCurrentStep(analysisSteps.length - 1);

      // Map VideoAnalysis to VideoAnalysisResult
      const result: VideoAnalysisResult = {
        projectId: uuidv4(),
        platform,
        videoUrl: url.trim(),
        transcript: analysis.originalScript || "",
        duration: Number(analysis.metadata?.duration || 0),
        generatedScript: analysis.generatedScript || "",
        scenes: analysis.scenes.map((scene) => ({
          id: scene.sceneNumber.toString(),
          description: scene.visualDescription,
          duration: scene.duration,
          movement: scene.cameraAngle || "Static",
          narration: scene.narration,
          imageUrl: "", 
        })),
        aspectRatio,
        imageStyle,
      };

      setTimeout(() => {
        onAnalysisComplete(result);
        toast({
          title: "Analysis Complete",
          description: "Video analyzed successfully! Review your script in the next step.",
        });
      }, 500);
    } catch (error) {
      console.error("Analysis error:", error);
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Failed to analyze video",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
      setCurrentStep(0);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAnalyze();
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
        {/* Platform Selection */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-white mb-3">
            Select Platform
          </label>
          <div className="grid grid-cols-3 gap-4">
            {[
              { id: "youtube", icon: Youtube, label: "YouTube", color: "red" },
              { id: "instagram", icon: Instagram, label: "Instagram", color: "pink" },
              { id: "tiktok", icon: Music2, label: "TikTok", color: "cyan" },
            ].map((p) => {
              const Icon = p.icon;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPlatform(p.id as Platform)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    platform === p.id
                      ? "border-cyan-400 bg-cyan-400/20"
                      : "border-white/20 bg-white/5 hover:border-white/40"
                  }`}
                >
                  <Icon className={`w-8 h-8 mx-auto mb-2 text-${p.color}-400`} />
                  <span className="text-white font-medium">{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* URL Input */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-white mb-3">
            Video URL
          </label>
          <Input
            type="url"
            placeholder={`Paste your ${platform} video URL here...`}
            value={url}
            onChange={(e) => handleUrlChange(e.target.value)}
            className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
          />
        </div>

        {/* Aspect Ratio */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-white mb-3">
            Video Dimensions
          </label>
          <div className="grid grid-cols-3 gap-4">
            {[
              { value: "9:16", label: "Vertical (9:16)", desc: "TikTok, Reels" },
              { value: "16:9", label: "Horizontal (16:9)", desc: "YouTube" },
              { value: "1:1", label: "Square (1:1)", desc: "Instagram" },
            ].map((ratio) => (
              <button
                key={ratio.value}
                type="button"
                onClick={() => setAspectRatio(ratio.value as "16:9" | "9:16" | "1:1")}
                className={`p-4 rounded-lg border-2 transition-all text-left ${
                  aspectRatio === ratio.value
                    ? "border-cyan-400 bg-cyan-400/20"
                    : "border-white/20 bg-white/5 hover:border-white/40"
                }`}
              >
                <div className="text-white font-medium mb-1">{ratio.label}</div>
                <div className="text-cyan-200 text-sm">{ratio.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Visual Aesthetic Selection */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-white mb-3">
            Visual Aesthetic for Generated Scenes
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {imageStyles.map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => setImageStyle(style.id)}
                className={`relative rounded-lg overflow-hidden border-2 transition-all ${
                  imageStyle === style.id
                    ? "border-cyan-400 ring-2 ring-cyan-400/50"
                    : "border-white/20 hover:border-white/40"
                }`}
              >
                <div className="aspect-square relative">
                  <Image
                    src={style.thumbnail}
                    alt={style.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                  
                  {imageStyle === style.id && (
                    <div className="absolute top-2 right-2 bg-cyan-400 rounded-full p-1">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                  
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <h3 className="text-white font-bold mb-1">{style.name}</h3>
                    <p className="text-white/80 text-xs leading-tight">
                      {style.description}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Analyze Button */}
        <Button
          type="submit"
          disabled={!url.trim() || isAnalyzing}
          className="w-full bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold"
          size="lg"
        >
          {isAnalyzing ? (
            <>
              <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Analyzing...
            </>
          ) : (
            "Analyze Video & Generate Script"
          )}
        </Button>
      </form>

      {/* Analysis Progress Tracker */}
      {isAnalyzing && (
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
          <h3 className="text-white font-semibold mb-4 text-center">Analyzing Your Video</h3>
          <div className="space-y-3">
            {analysisSteps.map((step, index) => (
              <div
                key={step.id}
                className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                  index < currentStep
                    ? "bg-green-500/20 border border-green-500/30"
                    : index === currentStep
                    ? "bg-cyan-500/20 border border-cyan-500/30"
                    : "bg-white/5 border border-white/10"
                }`}
              >
                <div className="flex-shrink-0">
                  {index < currentStep ? (
                    <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  ) : index === currentStep ? (
                    <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-white/10 border border-white/20" />
                  )}
                </div>
                <span
                  className={`text-sm font-medium ${
                    index <= currentStep ? "text-white" : "text-white/50"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}