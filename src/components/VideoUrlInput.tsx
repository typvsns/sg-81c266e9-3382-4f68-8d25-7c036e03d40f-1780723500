import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Youtube, Instagram, Music2, AlertCircle, Sparkles } from "lucide-react";
import type { Platform } from "@/types";

interface VideoUrlInputProps {
  onSubmit: (url: string, platform: Platform) => Promise<void>;
}

export function VideoUrlInput({ onSubmit }: VideoUrlInputProps) {
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState<Platform>("youtube");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Auto-detect platform from URL
  useEffect(() => {
    if (!url.trim()) {
      return;
    }

    const detectedPlatform = detectPlatformFromUrl(url);
    if (detectedPlatform) {
      setPlatform(detectedPlatform);
    }
  }, [url]);

  const detectPlatformFromUrl = (inputUrl: string): Platform | null => {
    const urlLower = inputUrl.toLowerCase();
    
    // YouTube patterns
    if (
      urlLower.includes("youtube.com") ||
      urlLower.includes("youtu.be") ||
      urlLower.includes("youtube-nocookie.com")
    ) {
      return "youtube";
    }
    
    // Instagram patterns
    if (
      urlLower.includes("instagram.com") ||
      urlLower.includes("instagr.am")
    ) {
      return "instagram";
    }
    
    // TikTok patterns
    if (
      urlLower.includes("tiktok.com") ||
      urlLower.includes("vm.tiktok.com") ||
      urlLower.includes("vt.tiktok.com")
    ) {
      return "tiktok";
    }
    
    return null;
  };

  const validateUrl = (inputUrl: string, selectedPlatform: Platform): boolean => {
    try {
      const urlObj = new URL(inputUrl);
      const host = urlObj.hostname.toLowerCase();

      switch (selectedPlatform) {
        case "youtube":
          return (
            host.includes("youtube.com") ||
            host.includes("youtu.be") ||
            host.includes("youtube-nocookie.com")
          );
        case "instagram":
          return host.includes("instagram.com") || host.includes("instagr.am");
        case "tiktok":
          return (
            host.includes("tiktok.com") ||
            host.includes("vm.tiktok.com") ||
            host.includes("vt.tiktok.com")
          );
        default:
          return false;
      }
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!url.trim()) {
      setError("Please enter a video URL");
      return;
    }

    if (!validateUrl(url, platform)) {
      setError(`Invalid ${platform} URL format`);
      return;
    }

    setIsLoading(true);
    try {
      await onSubmit(url, platform);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze video");
    } finally {
      setIsLoading(false);
    }
  };

  const platformConfig = {
    youtube: {
      icon: Youtube,
      color: "text-red-500",
      bgColor: "bg-red-500/10",
      borderColor: "border-red-500/30",
      label: "YouTube",
    },
    instagram: {
      icon: Instagram,
      color: "text-pink-500",
      bgColor: "bg-pink-500/10",
      borderColor: "border-pink-500/30",
      label: "Instagram",
    },
    tiktok: {
      icon: Music2,
      color: "text-cyan-400",
      bgColor: "bg-cyan-400/10",
      borderColor: "border-cyan-400/30",
      label: "TikTok",
    },
  };

  const currentConfig = platformConfig[platform];
  const CurrentIcon = currentConfig.icon;

  return (
    <Card className="border-white/10 bg-black/20 backdrop-blur-md shadow-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl">
          <Sparkles className="h-6 w-6 text-purple-400" />
          Start Your Project
        </CardTitle>
        <CardDescription className="text-gray-300">
          Paste a video URL from YouTube, Instagram, or TikTok
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* URL Input with Auto-Detection Indicator */}
          <div className="space-y-2">
            <div className="relative">
              <Input
                type="url"
                placeholder="https://youtube.com/watch?v=..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={isLoading}
                className="h-12 bg-white/5 border-white/10 text-white placeholder:text-gray-500 pr-12"
              />
              {url && (
                <div
                  className={`absolute right-3 top-1/2 -translate-y-1/2 ${currentConfig.color}`}
                  title={`Auto-detected: ${currentConfig.label}`}
                >
                  <CurrentIcon className="h-5 w-5" />
                </div>
              )}
            </div>
            {url && (
              <p className="text-xs text-gray-400 flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                Auto-detected: <span className={currentConfig.color}>{currentConfig.label}</span>
              </p>
            )}
          </div>

          {/* Manual Platform Override (Optional) */}
          <div className="space-y-2">
            <label className="text-sm text-gray-400">Platform (auto-detected)</label>
            <div className="grid grid-cols-3 gap-2">
              {(["youtube", "instagram", "tiktok"] as Platform[]).map((p) => {
                const config = platformConfig[p];
                const Icon = config.icon;
                const isSelected = platform === p;

                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPlatform(p)}
                    disabled={isLoading}
                    className={`
                      relative p-3 rounded-lg border-2 transition-all
                      ${isSelected ? `${config.borderColor} ${config.bgColor}` : "border-white/10 bg-white/5"}
                      ${isLoading ? "opacity-50 cursor-not-allowed" : "hover:border-white/20 cursor-pointer"}
                    `}
                  >
                    <Icon className={`h-5 w-5 mx-auto ${isSelected ? config.color : "text-gray-400"}`} />
                    <span className={`text-xs mt-1 block ${isSelected ? config.color : "text-gray-400"}`}>
                      {config.label}
                    </span>
                    {isSelected && (
                      <div className={`absolute top-1 right-1 w-2 h-2 rounded-full ${config.color.replace("text-", "bg-")}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <Alert variant="destructive" className="bg-red-500/10 border-red-500/30">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            disabled={isLoading || !url.trim()}
            className="w-full h-12 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white font-semibold text-lg shadow-lg disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                Analyzing Video...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5 mr-2" />
                Analyze Video
              </>
            )}
          </Button>
        </form>

        {/* Platform Examples */}
        <div className="mt-4 p-3 bg-white/5 rounded-lg border border-white/10">
          <p className="text-xs text-gray-400 mb-2">Example URLs:</p>
          <ul className="text-xs space-y-1">
            <li className="flex items-center gap-2 text-gray-500">
              <Youtube className="h-3 w-3 text-red-500" />
              youtube.com/watch?v=...
            </li>
            <li className="flex items-center gap-2 text-gray-500">
              <Instagram className="h-3 w-3 text-pink-500" />
              instagram.com/p/... or /reel/...
            </li>
            <li className="flex items-center gap-2 text-gray-500">
              <Music2 className="h-3 w-3 text-cyan-400" />
              tiktok.com/@user/video/...
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}