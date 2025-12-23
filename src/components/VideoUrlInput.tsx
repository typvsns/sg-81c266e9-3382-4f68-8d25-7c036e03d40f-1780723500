import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Youtube, Instagram, Video, Sparkles } from "lucide-react";

interface VideoUrlInputProps {
  onAnalyze: (url: string, platform: "youtube" | "instagram" | "tiktok") => void;
  isAnalyzing: boolean;
}

export function VideoUrlInput({ onAnalyze, isAnalyzing }: VideoUrlInputProps) {
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState<"youtube" | "instagram" | "tiktok">("youtube");

  const detectPlatform = (inputUrl: string) => {
    if (inputUrl.includes("youtube.com") || inputUrl.includes("youtu.be")) {
      setPlatform("youtube");
    } else if (inputUrl.includes("instagram.com")) {
      setPlatform("instagram");
    } else if (inputUrl.includes("tiktok.com")) {
      setPlatform("tiktok");
    }
  };

  const handleUrlChange = (value: string) => {
    setUrl(value);
    detectPlatform(value);
  };

  const handleAnalyze = () => {
    if (url.trim()) {
      onAnalyze(url, platform);
    }
  };

  return (
    <Card className="p-8 bg-gradient-to-br from-purple-950/20 to-cyan-950/20 border-purple-500/20">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <Sparkles className="w-12 h-12 text-cyan-400" />
          </div>
          <h2 className="text-2xl font-bold text-white">Start Your Video Transformation</h2>
          <p className="text-gray-400">Paste a video URL to analyze and recreate with AI</p>
        </div>

        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Paste YouTube, Instagram, or TikTok URL..."
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              className="bg-black/40 border-purple-500/30 text-white placeholder:text-gray-500"
              disabled={isAnalyzing}
            />
          </div>

          <div className="flex gap-3 justify-center">
            <button
              onClick={() => setPlatform("youtube")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                platform === "youtube"
                  ? "bg-red-500/20 text-red-400 border border-red-500/50"
                  : "bg-black/20 text-gray-400 border border-gray-700 hover:border-gray-600"
              }`}
              disabled={isAnalyzing}
            >
              <Youtube className="w-4 h-4" />
              YouTube
            </button>
            <button
              onClick={() => setPlatform("instagram")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                platform === "instagram"
                  ? "bg-pink-500/20 text-pink-400 border border-pink-500/50"
                  : "bg-black/20 text-gray-400 border border-gray-700 hover:border-gray-600"
              }`}
              disabled={isAnalyzing}
            >
              <Instagram className="w-4 h-4" />
              Instagram
            </button>
            <button
              onClick={() => setPlatform("tiktok")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                platform === "tiktok"
                  ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/50"
                  : "bg-black/20 text-gray-400 border border-gray-700 hover:border-gray-600"
              }`}
              disabled={isAnalyzing}
            >
              <Video className="w-4 h-4" />
              TikTok
            </button>
          </div>

          <Button
            onClick={handleAnalyze}
            disabled={!url.trim() || isAnalyzing}
            className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-semibold"
            size="lg"
          >
            {isAnalyzing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Analyzing Video...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Analyze & Extract Script
              </>
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}