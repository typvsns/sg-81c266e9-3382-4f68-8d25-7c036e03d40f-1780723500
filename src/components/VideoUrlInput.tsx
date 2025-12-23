import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Youtube, Instagram, Loader2, Link as LinkIcon, AlertCircle } from "lucide-react";
import { videoUrlSchema } from "@/lib/validation";
import { z } from "zod";
import { cn } from "@/lib/utils";

// Custom TikTok Icon
const TikTok = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    height="1em"
    width="1em"
    className={className}
  >
    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z" />
  </svg>
);

interface VideoUrlInputProps {
  onSubmit: (url: string, platform: "youtube" | "instagram" | "tiktok") => Promise<void>;
  isLoading: boolean;
}

export function VideoUrlInput({ onSubmit, isLoading }: VideoUrlInputProps) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const getPlatform = (url: string): "youtube" | "instagram" | "tiktok" | null => {
    if (url.includes("youtube.com") || url.includes("youtu.be")) return "youtube";
    if (url.includes("instagram.com")) return "instagram";
    if (url.includes("tiktok.com")) return "tiktok";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      // 1. Validate format
      const result = videoUrlSchema.safeParse({ url });
      if (!result.success) {
        setError(result.error.errors[0].message);
        return;
      }

      // 2. Detect Platform
      const platform = getPlatform(url);
      if (!platform) {
        setError("Could not detect platform. Please use a valid YouTube, Instagram, or TikTok URL.");
        return;
      }

      await onSubmit(url, platform);
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred");
    }
  };

  const platform = getPlatform(url);

  return (
    <Card className="w-full max-w-2xl mx-auto bg-black/40 border-white/10 backdrop-blur-md text-white shadow-2xl">
      <CardHeader className="text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-cyan-400 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg shadow-purple-500/20">
          <LinkIcon className="w-8 h-8 text-white" />
        </div>
        <CardTitle className="text-3xl font-bold font-['Outfit']">Start Your Project</CardTitle>
        <CardDescription className="text-purple-200 text-lg">
          Paste a video link to begin the transformation
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors duration-300">
              {platform === "youtube" ? (
                <Youtube className="h-5 w-5 text-red-500" />
              ) : platform === "instagram" ? (
                <Instagram className="h-5 w-5 text-pink-500" />
              ) : platform === "tiktok" ? (
                <TikTok className="h-5 w-5 text-cyan-400" />
              ) : (
                <LinkIcon className="h-5 w-5 text-white/40 group-focus-within:text-cyan-400" />
              )}
            </div>
            <Input
              type="text"
              placeholder="Paste YouTube, Instagram, or TikTok URL here..."
              className="pl-12 h-14 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-cyan-400/50 focus:bg-white/10 focus:ring-cyan-400/20 text-lg transition-all duration-300"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError(null);
              }}
              disabled={isLoading}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-400 bg-red-500/10 p-4 rounded-lg border border-red-500/20 animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          <Button 
            type="submit" 
            className={cn(
              "w-full h-14 text-lg font-semibold transition-all duration-300 relative overflow-hidden",
              isLoading 
                ? "bg-white/10 cursor-not-allowed" 
                : "bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 shadow-lg shadow-purple-500/25 hover:shadow-cyan-400/25 hover:scale-[1.02]"
            )}
            disabled={isLoading || !url}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Analyzing Video...</span>
              </div>
            ) : (
              "Transform Video"
            )}
          </Button>
          
          <div className="grid grid-cols-3 gap-4 text-center text-xs text-white/40">
            <div className="flex flex-col items-center gap-2 p-2 rounded-lg hover:bg-white/5 transition-colors">
              <Youtube className="w-5 h-5 opacity-50" />
              <span>YouTube</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-2 rounded-lg hover:bg-white/5 transition-colors">
              <Instagram className="w-5 h-5 opacity-50" />
              <span>Instagram</span>
            </div>
            <div className="flex flex-col items-center gap-2 p-2 rounded-lg hover:bg-white/5 transition-colors">
              <TikTok className="w-5 h-5 opacity-50" />
              <span>TikTok</span>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}