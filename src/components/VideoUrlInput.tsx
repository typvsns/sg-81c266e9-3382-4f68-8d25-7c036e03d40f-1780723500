import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Youtube, Instagram, Music, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { analyzeVideo } from "@/services/videoAnalysis";
import type { VideoAnalysisResult } from "@/types";
import { generateImage } from "@/services/imageGenerationService";

interface VideoUrlInputProps {
  onAnalysisComplete: (data: VideoAnalysisResult) => void;
}

const imageStyles = [
  { 
    value: "cinematic", 
    label: "Cinematic",
    description: "Dramatic lighting, film-like quality",
    prompt: "cinematic photo of a man and woman standing together against a modern city skyline at golden hour, dramatic lighting, film grain, shallow depth of field, professional photography"
  },
  { 
    value: "minimal", 
    label: "Minimal",
    description: "Clean, simple, modern aesthetics",
    prompt: "minimalist photo of a man and woman against a clean modern city background, simple composition, soft lighting, pastel colors, contemporary style"
  },
  { 
    value: "vibrant", 
    label: "Vibrant",
    description: "Bold colors, high energy",
    prompt: "vibrant colorful photo of a man and woman in front of a bright city backdrop, bold saturated colors, high contrast, energetic composition, neon lights"
  },
  { 
    value: "documentary", 
    label: "Documentary",
    description: "Realistic, authentic storytelling",
    prompt: "documentary style photo of a man and woman in an urban city setting, natural lighting, photojournalistic, authentic moment, street photography aesthetic"
  },
  { 
    value: "animated", 
    label: "Animated",
    description: "Stylized, illustration-like",
    prompt: "animated illustration style of a man and woman with a city background, digital art, cartoon aesthetic, vibrant colors, stylized characters"
  },
  { 
    value: "artistic", 
    label: "Artistic",
    description: "Creative, painterly effects",
    prompt: "artistic painterly image of a man and woman against an impressionist city backdrop, oil painting style, creative brushstrokes, artistic interpretation"
  }
];

export function VideoUrlInput({ onAnalysisComplete }: VideoUrlInputProps) {
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState<"youtube" | "instagram" | "tiktok">("youtube");
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16" | "1:1">("16:9");
  const [imageStyle, setImageStyle] = useState("cinematic");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState("");
  const [styleThumbnails, setStyleThumbnails] = useState<Record<string, string>>({});
  const [generatingThumbnails, setGeneratingThumbnails] = useState(false);

  // Generate thumbnails on component mount
  useEffect(() => {
    generateStyleThumbnails();
  }, []);

  const generateStyleThumbnails = async () => {
    setGeneratingThumbnails(true);
    const thumbnails: Record<string, string> = {};

    for (const style of imageStyles) {
      try {
        const result = await generateImage({
          prompt: style.prompt,
          aspectRatio: "1:1"
        });
        if (result.success && result.imageUrl) {
          thumbnails[style.value] = result.imageUrl;
        }
      } catch (error) {
        console.error(`Failed to generate thumbnail for ${style.value}:`, error);
      }
    }

    setStyleThumbnails(thumbnails);
    setGeneratingThumbnails(false);
  };

  const detectPlatform = (url: string): "youtube" | "instagram" | "tiktok" => {
    if (url.includes("youtube.com") || url.includes("youtu.be")) {
      return "youtube";
    } else if (url.includes("instagram.com")) {
      return "instagram";
    } else if (url.includes("tiktok.com")) {
      return "tiktok";
    }
    return platform;
  };

  const handleUrlChange = (value: string) => {
    setUrl(value);
    setError("");
    const detectedPlatform = detectPlatform(value);
    setPlatform(detectedPlatform);
  };

  const handleAnalyze = async () => {
    if (!url.trim()) {
      setError("Please enter a video URL");
      return;
    }

    setIsAnalyzing(true);
    setError("");

    try {
      // Call service with correct signature
      const analysis = await analyzeVideo({ 
        projectId: "temp-draft", // Temporary ID for analysis phase
        url, 
        platform 
      });
      
      // Map VideoAnalysis to VideoAnalysisResult
      const result: VideoAnalysisResult = {
        platform,
        videoUrl: url,
        transcript: analysis.originalScript,
        duration: Number(analysis.metadata?.duration || analysis.metadata?.lengthSeconds || 0),
        generatedScript: analysis.generatedScript,
        scenes: analysis.scenes.map((s, i) => ({
          id: `scene-${i + 1}`,
          description: s.visualDescription,
          duration: s.duration,
          movement: "static",
          narration: s.narration
        })),
        aspectRatio,
        imageStyle
      };

      onAnalysisComplete(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze video");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-cyan-900 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-8 shadow-2xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Transform Your Video
          </h1>
          <p className="text-cyan-200">
            Paste a URL from YouTube, Instagram, or TikTok to get started
          </p>
        </div>

        <div className="space-y-6">
          {/* Platform Selector */}
          <div>
            <Label className="text-white text-sm font-medium mb-3 block">
              Select Platform
            </Label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: "youtube", icon: Youtube, label: "YouTube" },
                { value: "instagram", icon: Instagram, label: "Instagram" },
                { value: "tiktok", icon: Music, label: "TikTok" },
              ].map(({ value, icon: Icon, label }) => (
                <button
                  key={value}
                  onClick={() => setPlatform(value as any)}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                    platform === value
                      ? "border-cyan-400 bg-cyan-400/20 text-white"
                      : "border-white/30 bg-white/5 text-gray-300 hover:border-white/50"
                  }`}
                >
                  <Icon className="w-8 h-8 mb-2" />
                  <span className="text-sm font-medium">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* URL Input */}
          <div>
            <Label htmlFor="url" className="text-white text-sm font-medium mb-2 block">
              Video URL
            </Label>
            <Input
              id="url"
              type="url"
              placeholder="https://..."
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              className="bg-white/10 border-white/30 text-white placeholder:text-gray-400 focus:border-cyan-400 focus:ring-cyan-400/50"
            />
          </div>

          {/* Aspect Ratio */}
          <div>
            <Label className="text-white text-sm font-medium mb-3 block">
              Aspect Ratio
            </Label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: "16:9", label: "Landscape", desc: "16:9" },
                { value: "9:16", label: "Portrait", desc: "9:16" },
                { value: "1:1", label: "Square", desc: "1:1" },
              ].map(({ value, label, desc }) => (
                <button
                  key={value}
                  onClick={() => setAspectRatio(value as any)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    aspectRatio === value
                      ? "border-cyan-400 bg-cyan-400/20 text-white"
                      : "border-white/30 bg-white/5 text-gray-300 hover:border-white/50"
                  }`}
                >
                  <div className="font-medium">{label}</div>
                  <div className="text-sm opacity-80">{desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Visual Aesthetic */}
          <div>
            <Label className="text-white text-sm font-medium mb-3 block">
              Visual Aesthetic for Generated Scenes
            </Label>
            
            {generatingThumbnails && (
              <div className="flex items-center justify-center py-8 text-cyan-300">
                <Loader2 className="w-6 h-6 animate-spin mr-2" />
                <span>Generating style previews...</span>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {imageStyles.map((style) => (
                <button
                  key={style.value}
                  onClick={() => setImageStyle(style.value)}
                  className={`relative rounded-xl border-2 transition-all overflow-hidden ${
                    imageStyle === style.value
                      ? "border-cyan-400 ring-2 ring-cyan-400/50"
                      : "border-white/30 hover:border-white/50"
                  }`}
                >
                  {/* Thumbnail Image */}
                  {styleThumbnails[style.value] ? (
                    <div className="aspect-square w-full">
                      <img
                        src={styleThumbnails[style.value]}
                        alt={style.label}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="aspect-square w-full bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center">
                      <Loader2 className="w-8 h-8 text-white/50 animate-spin" />
                    </div>
                  )}

                  {/* Style Info Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/70 to-transparent p-3">
                    <div className="font-semibold text-white text-sm">{style.label}</div>
                    <div className="text-xs text-gray-300 mt-0.5">{style.description}</div>
                  </div>

                  {/* Selected Indicator */}
                  {imageStyle === style.value && (
                    <div className="absolute top-2 right-2 bg-cyan-400 rounded-full p-1">
                      <CheckCircle2 className="w-4 h-4 text-black" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg p-3">
              <XCircle className="w-5 h-5" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          {/* Analyze Button */}
          <Button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !url.trim()}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold py-6 text-lg rounded-xl shadow-lg shadow-cyan-500/30"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                Analyzing Video...
              </>
            ) : (
              "Analyze Video & Generate Script"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}