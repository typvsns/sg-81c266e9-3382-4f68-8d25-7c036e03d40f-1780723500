import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { StyleOptions } from "@/types";

interface StyleCustomizerProps {
  onConfirm: (styles: StyleOptions) => void;
  onBack: () => void;
  initialStyles: StyleOptions;
}

export function StyleCustomizer({
  onConfirm,
  onBack,
  initialStyles,
}: StyleCustomizerProps) {
  const [voiceStyle, setVoiceStyle] = useState<string>(initialStyles.voiceoverStyle || "professional");
  const [music, setMusic] = useState<string>(initialStyles.music || "upbeat");
  const [captionStyle, setCaptionStyle] = useState<string>(initialStyles.captionStyle || "bold");
  const [captionPosition, setCaptionPosition] = useState<string>(initialStyles.captionPosition || "bottom");
  const [captionSize, setCaptionSize] = useState<string>(initialStyles.captionSize || "medium");

  const handleContinue = () => {
    onConfirm({
      imageStyle: initialStyles.imageStyle, // Preserve the image style from step 1
      voiceoverStyle: voiceStyle as any,
      music: music as any,
      captionStyle: captionStyle as any,
      captionPosition: captionPosition as any,
      captionSize: captionSize as any,
      aspectRatio: initialStyles.aspectRatio, // Preserve aspect ratio from step 1
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Main Content with Gradient Background */}
      <div className="bg-gradient-to-br from-purple-900/40 via-blue-900/40 to-cyan-900/40 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-white/10">
        <h2 className="text-3xl font-bold text-white mb-2">
          Customize Your Video Style
        </h2>
        <p className="text-white/70 mb-8">
          Choose voiceover, music, and caption preferences
        </p>

        <div className="space-y-8">
          {/* Voiceover Style */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-white">
              Voiceover Style
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[
                { value: "professional", label: "Professional" },
                { value: "energetic", label: "Energetic" },
                { value: "calm", label: "Calm" },
                { value: "dramatic", label: "Dramatic" },
                { value: "casual", label: "Casual" },
                { value: "authoritative", label: "Authoritative" },
              ].map((style) => (
                <button
                  key={style.value}
                  onClick={() => setVoiceStyle(style.value)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    voiceStyle === style.value
                      ? "border-cyan-400 bg-cyan-400/10 text-white"
                      : "border-white/20 bg-white/5 hover:border-white/40 text-white/80"
                  }`}
                >
                  {style.label}
                </button>
              ))}
            </div>
          </div>

          {/* Music */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-white">
              Background Music
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[
                { value: "upbeat", label: "Upbeat" },
                { value: "ambient", label: "Ambient" },
                { value: "epic", label: "Epic" },
                { value: "chill", label: "Chill" },
                { value: "corporate", label: "Corporate" },
                { value: "none", label: "None" },
              ].map((musicType) => (
                <button
                  key={musicType.value}
                  onClick={() => setMusic(musicType.value)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    music === musicType.value
                      ? "border-cyan-400 bg-cyan-400/10 text-white"
                      : "border-white/20 bg-white/5 hover:border-white/40 text-white/80"
                  }`}
                >
                  {musicType.label}
                </button>
              ))}
            </div>
          </div>

          {/* Caption Style */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-white">
              Caption Style
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[
                { value: "bold", label: "Bold" },
                { value: "minimal", label: "Minimal" },
                { value: "outlined", label: "Outlined" },
                { value: "shadow", label: "Shadow" },
                { value: "gradient", label: "Gradient" },
                { value: "none", label: "None" },
              ].map((style) => (
                <button
                  key={style.value}
                  onClick={() => setCaptionStyle(style.value)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    captionStyle === style.value
                      ? "border-cyan-400 bg-cyan-400/10 text-white"
                      : "border-white/20 bg-white/5 hover:border-white/40 text-white/80"
                  }`}
                >
                  {style.label}
                </button>
              ))}
            </div>
          </div>

          {/* Caption Position */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-white">
              Caption Position
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: "top", label: "Top" },
                { value: "center", label: "Center" },
                { value: "bottom", label: "Bottom" },
              ].map((position) => (
                <button
                  key={position.value}
                  onClick={() => setCaptionPosition(position.value)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    captionPosition === position.value
                      ? "border-cyan-400 bg-cyan-400/10 text-white"
                      : "border-white/20 bg-white/5 hover:border-white/40 text-white/80"
                  }`}
                >
                  {position.label}
                </button>
              ))}
            </div>
          </div>

          {/* Caption Size */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-white">
              Caption Size
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: "small", label: "Small" },
                { value: "medium", label: "Medium" },
                { value: "large", label: "Large" },
              ].map((size) => (
                <button
                  key={size.value}
                  onClick={() => setCaptionSize(size.value)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    captionSize === size.value
                      ? "border-cyan-400 bg-cyan-400/10 text-white"
                      : "border-white/20 bg-white/5 hover:border-white/40 text-white/80"
                  }`}
                >
                  {size.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8 pt-6 border-t border-white/10">
          <Button
            onClick={onBack}
            variant="outline"
            className="border-white/20 text-white hover:bg-white/10"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <Button
            onClick={handleContinue}
            className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white"
          >
            Continue to Review
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}