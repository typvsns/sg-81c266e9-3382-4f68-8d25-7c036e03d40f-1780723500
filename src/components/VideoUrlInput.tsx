import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Loader2, Youtube, Instagram, Music2, Check } from "lucide-react";
import type { VideoAnalysisResult } from "@/types";
import { analyzeVideo } from "@/services/videoAnalysis";
import { useToast } from "@/hooks/use-toast";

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

export function VideoUrlInput({ onAnalysisComplete }: VideoUrlInputProps) {
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState<Platform>("youtube");
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16" | "1:1">("9:16");
  const [imageStyle, setImageStyle] = useState<ImageStyle>("cinematic");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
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

    try {
      const analysis = await analyzeVideo({
        projectId: "temp-project-id",
        url: url.trim(),
        platform,
      });

      // Map VideoAnalysis to VideoAnalysisResult
      const result: VideoAnalysisResult = {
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

      onAnalysisComplete(result);

      toast({
        title: "Analysis Complete",
        description: "Video analyzed successfully! Review your script in the next step.",
      });
    } catch (error) {
      console.error("Analysis error:", error);
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Failed to analyze video",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-cyan-900 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <img 
            src="/revidify-logo.png" 
            alt="Revidify" 
            className="h-20 mx-auto mb-4"
          />
          <p className="text-2xl text-cyan-100 font-light tracking-wide">
            Paste. Remix. Post!
          </p>
        </div>

        <Card className="p-8 bg-white/10 backdrop-blur-lg border-white/20">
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
                  onClick={() => setAspectRatio(ratio.value as any)}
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
                  onClick={() => setImageStyle(style.id)}
                  className={`relative rounded-lg overflow-hidden border-2 transition-all ${
                    imageStyle === style.id
                      ? "border-cyan-400 ring-2 ring-cyan-400/50"
                      : "border-white/20 hover:border-white/40"
                  }`}
                >
                  <div className="aspect-square relative">
                    <img
                      src={style.thumbnail}
                      alt={style.name}
                      className="w-full h-full object-cover"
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
            onClick={handleAnalyze}
            disabled={isAnalyzing || !url.trim()}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold py-6 text-lg"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Analyzing Video...
              </>
            ) : (
              "Analyze Video & Generate Script"
            )}
          </Button>
        </Card>
      </div>
    </div>
  );
}