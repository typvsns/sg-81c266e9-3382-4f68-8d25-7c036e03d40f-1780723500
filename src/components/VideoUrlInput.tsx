import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Youtube, Instagram, Music2, AlertCircle, Sparkles, MonitorPlay, Smartphone, Square, Monitor } from "lucide-react";
import type { Platform, AspectRatio } from "@/types";

interface VideoUrlInputProps {
  onSubmit: (url: string, platform: Platform, aspectRatio: AspectRatio) => Promise<void>;
}

export function VideoUrlInput({ onSubmit }: VideoUrlInputProps) {
  const [url, setUrl] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState<"youtube" | "instagram" | "tiktok">("youtube");
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<AspectRatio>("9:16");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Auto-detect platform from URL
  useEffect(() => {
    if (!url) return;

    const lowerUrl = url.toLowerCase();
    
    if (lowerUrl.includes("youtube.com") || lowerUrl.includes("youtu.be")) {
      setSelectedPlatform("youtube");
    } else if (lowerUrl.includes("instagram.com")) {
      setSelectedPlatform("instagram");
    } else if (lowerUrl.includes("tiktok.com") || lowerUrl.includes("vm.tiktok") || lowerUrl.includes("vt.tiktok")) {
      setSelectedPlatform("tiktok");
    }
  }, [url]);

  const validateUrl = (urlString: string): boolean => {
    try {
      const urlObj = new URL(urlString);
      
      switch (selectedPlatform) {
        case "youtube":
          return urlObj.hostname.includes("youtube.com") || urlObj.hostname.includes("youtu.be");
        case "instagram":
          return urlObj.hostname.includes("instagram.com");
        case "tiktok":
          return urlObj.hostname.includes("tiktok.com");
        default:
          return false;
      }
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!url.trim()) {
      setError("Please enter a video URL");
      return;
    }

    if (!validateUrl(url)) {
      setError(`Please enter a valid ${selectedPlatform} URL`);
      return;
    }

    setIsLoading(true);
    try {
      await onSubmit(url, selectedPlatform, selectedAspectRatio);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze video");
    } finally {
      setIsLoading(false);
    }
  };

  const platforms = [
    { 
      id: "youtube" as const, 
      name: "YouTube", 
      icon: "▶️",
      color: "from-red-500 to-red-600"
    },
    { 
      id: "instagram" as const, 
      name: "Instagram", 
      icon: "📷",
      color: "from-pink-500 to-purple-600"
    },
    { 
      id: "tiktok" as const, 
      name: "TikTok", 
      icon: "🎵",
      color: "from-cyan-400 to-blue-500"
    },
  ];

  const aspectRatios = [
    {
      id: "9:16" as const,
      name: "Portrait",
      description: "TikTok, Reels",
      icon: Smartphone,
      dimensions: "1080×1920"
    },
    {
      id: "16:9" as const,
      name: "Landscape",
      description: "YouTube",
      icon: MonitorPlay,
      dimensions: "1920×1080"
    },
    {
      id: "1:1" as const,
      name: "Square",
      description: "Instagram Feed",
      icon: Square,
      dimensions: "1080×1080"
    },
  ];

  return (
    <div className="w-full space-y-6">
      {/* Aspect Ratio Selector */}
      <div>
        <label className="block text-sm font-semibold text-white mb-3 drop-shadow">
          Select Video Dimensions
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button
            variant={selectedAspectRatio === "9:16" ? "default" : "outline"}
            className="h-24 flex flex-col items-center justify-center gap-2"
            onClick={() => setSelectedAspectRatio("9:16")}
          >
            <Smartphone className="w-6 h-6 text-purple-900" />
            <div className="text-center">
              <div className="font-semibold">9:16 Portrait</div>
              <div className="text-xs opacity-80">TikTok, Reels, Shorts</div>
            </div>
          </Button>
          
          <Button
            variant={selectedAspectRatio === "16:9" ? "default" : "outline"}
            className="h-24 flex flex-col items-center justify-center gap-2"
            onClick={() => setSelectedAspectRatio("16:9")}
          >
            <Monitor className="w-6 h-6 text-purple-900" />
            <div className="text-center">
              <div className="font-semibold">16:9 Landscape</div>
              <div className="text-xs opacity-80">YouTube, Traditional</div>
            </div>
          </Button>
          
          <Button
            variant={selectedAspectRatio === "1:1" ? "default" : "outline"}
            className="h-24 flex flex-col items-center justify-center gap-2"
            onClick={() => setSelectedAspectRatio("1:1")}
          >
            <Square className="w-6 h-6 text-purple-900" />
            <div className="text-center">
              <div className="font-semibold">1:1 Square</div>
              <div className="text-xs opacity-80">Instagram Feed</div>
            </div>
          </Button>
        </div>
      </div>

      {/* Platform Selector */}
      <div>
        <label className="block text-sm font-semibold text-white mb-3 drop-shadow">
          Select Platform
        </label>
        <div className="grid grid-cols-3 gap-3">
          {platforms.map((platform) => (
            <button
              key={platform.id}
              type="button"
              onClick={() => setSelectedPlatform(platform.id)}
              className={`
                platform-btn relative p-4 rounded-xl flex flex-col items-center gap-2
                ${selectedPlatform === platform.id ? "selected" : ""}
              `}
            >
              <div className={`text-3xl ${selectedPlatform === platform.id ? "scale-110" : ""} transition-transform`}>
                {platform.icon}
              </div>
              <span className="text-sm font-semibold text-gray-900">
                {platform.name}
              </span>
              {selectedPlatform === platform.id && (
                <div className="absolute top-2 right-2 w-5 h-5 bg-cyan-400 rounded-full flex items-center justify-center shadow-lg">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* URL Input */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="video-url" className="block text-sm font-semibold text-white mb-2 drop-shadow">
            Video URL
          </label>
          <input
            id="video-url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={`Paste your ${selectedPlatform} video URL here...`}
            className="input-enhanced w-full px-4 py-3 rounded-lg text-base"
            disabled={isLoading}
          />
          <p className="mt-2 text-sm text-white/80 drop-shadow">
            {selectedPlatform === "youtube" && "e.g., https://youtube.com/watch?v=..."}
            {selectedPlatform === "instagram" && "e.g., https://instagram.com/p/..."}
            {selectedPlatform === "tiktok" && "e.g., https://tiktok.com/@username/video/..."}
          </p>
        </div>

        {error && (
          <div className="p-4 bg-red-500/90 border-2 border-red-400 rounded-lg shadow-lg">
            <p className="text-white text-sm font-medium">{error}</p>
          </div>
        )}

        <Button
          type="submit"
          disabled={isLoading || !url}
          className="btn-primary w-full py-6 text-lg rounded-lg"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Analyzing Video...
            </>
          ) : (
            <>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Analyze Video
            </>
          )}
        </Button>
      </form>
    </div>
  );
}