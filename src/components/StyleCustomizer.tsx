import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Palette, Mic, Music, Type, ArrowRight } from "lucide-react";
import { StyleOptions, ImageStyle, VoiceoverStyle, MusicStyle, CaptionStyle } from "@/types";

interface StyleCustomizerProps {
  styles: StyleOptions;
  onStyleChange: (styles: StyleOptions) => void;
  onGenerate: () => void;
}

const imageStyles: { value: ImageStyle; label: string; desc: string }[] = [
  { value: "cinematic", label: "Cinematic", desc: "Film-like visuals" },
  { value: "minimal", label: "Minimal", desc: "Clean & simple" },
  { value: "vibrant", label: "Vibrant", desc: "Bold colors" },
  { value: "documentary", label: "Documentary", desc: "Realistic style" },
  { value: "animated", label: "Animated", desc: "Motion graphics" },
  { value: "artistic", label: "Artistic", desc: "Creative flair" },
];

const voiceoverStyles: { value: VoiceoverStyle; label: string }[] = [
  { value: "professional", label: "Professional" },
  { value: "energetic", label: "Energetic" },
  { value: "calm", label: "Calm" },
  { value: "dramatic", label: "Dramatic" },
  { value: "casual", label: "Casual" },
  { value: "authoritative", label: "Authoritative" },
];

const musicStyles: { value: MusicStyle; label: string }[] = [
  { value: "upbeat", label: "Upbeat" },
  { value: "ambient", label: "Ambient" },
  { value: "epic", label: "Epic" },
  { value: "chill", label: "Chill" },
  { value: "corporate", label: "Corporate" },
  { value: "none", label: "No Music" },
];

const captionStyles: { value: CaptionStyle["style"]; label: string }[] = [
  { value: "bold", label: "Bold" },
  { value: "minimal", label: "Minimal" },
  { value: "modern", label: "Modern" },
  { value: "classic", label: "Classic" },
  { value: "animated", label: "Animated" },
];

export function StyleCustomizer({ styles, onStyleChange, onGenerate }: StyleCustomizerProps) {
  const updateImageStyle = (imageStyle: ImageStyle) => {
    onStyleChange({ ...styles, imageStyle });
  };

  const updateVoiceoverStyle = (voiceoverStyle: VoiceoverStyle) => {
    onStyleChange({ ...styles, voiceoverStyle });
  };

  const updateMusicStyle = (music: MusicStyle) => {
    onStyleChange({ ...styles, music });
  };

  const updateCaptionStyle = (style: CaptionStyle["style"]) => {
    onStyleChange({
      ...styles,
      captionStyle: { ...styles.captionStyle, style },
    });
  };

  const updateCaptionPosition = (position: CaptionStyle["position"]) => {
    onStyleChange({
      ...styles,
      captionStyle: { ...styles.captionStyle, position },
    });
  };

  const updateCaptionSize = (size: CaptionStyle["size"]) => {
    onStyleChange({
      ...styles,
      captionStyle: { ...styles.captionStyle, size },
    });
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-purple-950/20 to-cyan-950/20 border-purple-500/20">
      <div className="space-y-8">
        <div className="flex items-center gap-3">
          <Palette className="w-6 h-6 text-cyan-400" />
          <h3 className="text-xl font-bold text-white">Customize Your Video Style</h3>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-purple-400" />
              <label className="text-sm font-semibold text-white">Image Style</label>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {imageStyles.map((style) => (
                <button
                  key={style.value}
                  onClick={() => updateImageStyle(style.value)}
                  className={`p-4 rounded-lg border transition-all text-left ${
                    styles.imageStyle === style.value
                      ? "bg-purple-500/20 border-purple-500 text-white"
                      : "bg-black/20 border-gray-700 text-gray-400 hover:border-gray-600"
                  }`}
                >
                  <div className="font-semibold">{style.label}</div>
                  <div className="text-xs opacity-70 mt-1">{style.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Mic className="w-5 h-5 text-cyan-400" />
              <label className="text-sm font-semibold text-white">Voiceover Style</label>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {voiceoverStyles.map((voice) => (
                <button
                  key={voice.value}
                  onClick={() => updateVoiceoverStyle(voice.value)}
                  className={`p-3 rounded-lg border transition-all ${
                    styles.voiceoverStyle === voice.value
                      ? "bg-cyan-500/20 border-cyan-500 text-white"
                      : "bg-black/20 border-gray-700 text-gray-400 hover:border-gray-600"
                  }`}
                >
                  {voice.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Music className="w-5 h-5 text-purple-400" />
              <label className="text-sm font-semibold text-white">Background Music</label>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {musicStyles.map((music) => (
                <button
                  key={music.value}
                  onClick={() => updateMusicStyle(music.value)}
                  className={`p-3 rounded-lg border transition-all ${
                    styles.music === music.value
                      ? "bg-purple-500/20 border-purple-500 text-white"
                      : "bg-black/20 border-gray-700 text-gray-400 hover:border-gray-600"
                  }`}
                >
                  {music.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Type className="w-5 h-5 text-cyan-400" />
              <label className="text-sm font-semibold text-white">Caption Settings</label>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 mb-2 block">Style</label>
                <div className="grid grid-cols-5 gap-2">
                  {captionStyles.map((caption) => (
                    <button
                      key={caption.value}
                      onClick={() => updateCaptionStyle(caption.value)}
                      className={`p-2 rounded-lg border transition-all text-sm ${
                        styles.captionStyle.style === caption.value
                          ? "bg-cyan-500/20 border-cyan-500 text-white"
                          : "bg-black/20 border-gray-700 text-gray-400 hover:border-gray-600"
                      }`}
                    >
                      {caption.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-2 block">Position</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["top", "center", "bottom"] as const).map((pos) => (
                      <button
                        key={pos}
                        onClick={() => updateCaptionPosition(pos)}
                        className={`p-2 rounded-lg border transition-all text-sm capitalize ${
                          styles.captionStyle.position === pos
                            ? "bg-purple-500/20 border-purple-500 text-white"
                            : "bg-black/20 border-gray-700 text-gray-400 hover:border-gray-600"
                        }`}
                      >
                        {pos}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-400 mb-2 block">Size</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["small", "medium", "large"] as const).map((size) => (
                      <button
                        key={size}
                        onClick={() => updateCaptionSize(size)}
                        className={`p-2 rounded-lg border transition-all text-sm capitalize ${
                          styles.captionStyle.size === size
                            ? "bg-purple-500/20 border-purple-500 text-white"
                            : "bg-black/20 border-gray-700 text-gray-400 hover:border-gray-600"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Button
          onClick={onGenerate}
          className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-semibold"
          size="lg"
        >
          Generate Video
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </Card>
  );
}