import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { StyleOptions, ImageStyle, VoiceoverStyle, MusicStyle, CaptionStyle, CaptionPosition, CaptionSize } from "@/types";
import { Palette, Mic, Music, Type, Check, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface StyleCustomizerProps {
  onConfirm: (styles: StyleOptions) => void;
}

const IMAGE_STYLES: { value: ImageStyle; label: string; desc: string; color: string }[] = [
  { value: "cinematic", label: "Cinematic", desc: "High contrast, dramatic lighting", color: "from-amber-500 to-red-500" },
  { value: "minimal", label: "Minimal", desc: "Clean lines, solid colors", color: "from-slate-400 to-slate-600" },
  { value: "vibrant", label: "Vibrant", desc: "High saturation, energetic", color: "from-pink-500 to-rose-500" },
  { value: "documentary", label: "Documentary", desc: "Realistic, natural tones", color: "from-emerald-500 to-teal-600" },
  { value: "animated", label: "Animated", desc: "2D/3D illustration style", color: "from-purple-500 to-indigo-600" },
  { value: "artistic", label: "Artistic", desc: "Painted or stylized look", color: "from-cyan-400 to-blue-500" },
];

const VOICEOVER_STYLES: { value: VoiceoverStyle; label: string; icon: string }[] = [
  { value: "professional", label: "Professional", icon: "👔" },
  { value: "energetic", label: "Energetic", icon: "⚡" },
  { value: "calm", label: "Calm", icon: "🧘" },
  { value: "dramatic", label: "Dramatic", icon: "🎭" },
  { value: "casual", label: "Casual", icon: "👋" },
  { value: "authoritative", label: "Authoritative", icon: "⚖️" },
];

export function StyleCustomizer({ onConfirm }: StyleCustomizerProps) {
  const [styles, setStyles] = useState<StyleOptions>({
    imageStyle: "cinematic",
    voiceoverStyle: "professional",
    music: "ambient",
    captionStyle: {
      style: "modern",
      position: "bottom",
      size: "medium"
    },
    // Keep flat fields in sync for now, though we should likely refactor to use the object above or flat fields consistently
    captionPosition: "bottom",
    captionSize: "medium"
  });

  const handleConfirm = () => {
    onConfirm(styles);
  };

  const updateCaptionStyle = (key: keyof CaptionStyle, value: any) => {
    setStyles(prev => ({
      ...prev,
      captionStyle: { ...prev.captionStyle, [key]: value },
      // Update top-level properties as well to match the interface if needed
      ...(key === "position" ? { captionPosition: value as CaptionPosition } : {}),
      ...(key === "size" ? { captionSize: value as CaptionSize } : {})
    }));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-2 font-['Outfit']">Customize Your Video</h2>
        <p className="text-purple-200">Choose the look and feel of your content</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Visual Style */}
        <Card className="bg-black/40 border-white/10 backdrop-blur-md text-white overflow-hidden shadow-xl">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
                <Palette className="w-5 h-5 text-white" />
              </div>
              <CardTitle>Visual Style</CardTitle>
            </div>
            <CardDescription className="text-white/60">Select the aesthetic for your video's imagery</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {IMAGE_STYLES.map((style) => (
                <button
                  key={style.value}
                  onClick={() => setStyles(prev => ({ ...prev, imageStyle: style.value }))}
                  className={cn(
                    "relative group p-4 rounded-xl border transition-all duration-200 text-left overflow-hidden",
                    styles.imageStyle === style.value
                      ? "bg-white/10 border-cyan-400 ring-1 ring-cyan-400/50"
                      : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                  )}
                >
                  <div className={cn("absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity bg-gradient-to-br", style.color)} />
                  <div className="relative z-10">
                    <h4 className="font-semibold text-lg mb-1">{style.label}</h4>
                    <p className="text-xs text-white/50">{style.desc}</p>
                  </div>
                  {styles.imageStyle === style.value && (
                    <div className="absolute top-3 right-3 text-cyan-400">
                      <Check className="w-5 h-5" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-8">
          {/* Voiceover Style */}
          <Card className="bg-black/40 border-white/10 backdrop-blur-md text-white shadow-xl">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg">
                  <Mic className="w-5 h-5 text-white" />
                </div>
                <CardTitle>Voice & Audio</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-sm text-white/70 mb-3 block">Voice Persona</Label>
                <div className="grid grid-cols-3 gap-3">
                  {VOICEOVER_STYLES.map((voice) => (
                    <button
                      key={voice.value}
                      onClick={() => setStyles(prev => ({ ...prev, voiceoverStyle: voice.value }))}
                      className={cn(
                        "p-3 rounded-lg border text-sm font-medium transition-all flex flex-col items-center gap-2",
                        styles.voiceoverStyle === voice.value
                          ? "bg-purple-500/20 border-purple-400 text-white"
                          : "bg-white/5 border-white/10 text-white/70 hover:bg-white/10"
                      )}
                    >
                      <span className="text-xl">{voice.icon}</span>
                      {voice.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-sm text-white/70 mb-3 block">Background Music</Label>
                <Select
                  value={styles.music}
                  onValueChange={(val) => setStyles(prev => ({ ...prev, music: val as MusicStyle }))}
                >
                  <SelectTrigger className="bg-white/5 border-white/10 text-white h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                    <SelectItem value="none">No Music</SelectItem>
                    <SelectItem value="ambient">Ambient & Chill</SelectItem>
                    <SelectItem value="upbeat">Upbeat & Pop</SelectItem>
                    <SelectItem value="epic">Epic & Cinematic</SelectItem>
                    <SelectItem value="corporate">Corporate & Clean</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Captions */}
          <Card className="bg-black/40 border-white/10 backdrop-blur-md text-white shadow-xl">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-gradient-to-br from-amber-500 to-orange-500 rounded-lg">
                  <Type className="w-5 h-5 text-white" />
                </div>
                <CardTitle>Captions</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label className="text-sm text-white/70 mb-3 block">Position</Label>
                  <div className="flex bg-white/5 p-1 rounded-lg border border-white/10">
                    {(["top", "center", "bottom"] as CaptionPosition[]).map((pos) => (
                      <button
                        key={pos}
                        onClick={() => updateCaptionStyle("position", pos)}
                        className={cn(
                          "flex-1 py-2 text-sm rounded-md transition-all capitalize",
                          styles.captionStyle.position === pos
                            ? "bg-white/20 text-white shadow-sm"
                            : "text-white/50 hover:text-white"
                        )}
                      >
                        {pos}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-sm text-white/70 mb-3 block">Size</Label>
                  <div className="flex bg-white/5 p-1 rounded-lg border border-white/10">
                    {(["small", "medium", "large"] as CaptionSize[]).map((size) => (
                      <button
                        key={size}
                        onClick={() => updateCaptionStyle("size", size)}
                        className={cn(
                          "flex-1 py-2 text-sm rounded-md transition-all capitalize",
                          styles.captionStyle.size === size
                            ? "bg-white/20 text-white shadow-sm"
                            : "text-white/50 hover:text-white"
                        )}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <Button 
          onClick={handleConfirm}
          className="bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white shadow-lg shadow-purple-500/25 px-10 h-14 text-lg font-semibold rounded-lg hover:scale-105 transition-all duration-200"
        >
          Start Generation
        </Button>
      </div>
    </div>
  );
}