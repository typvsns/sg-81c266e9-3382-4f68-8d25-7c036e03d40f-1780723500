import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StyleOptions, ImageStyle, VoiceoverStyle, MusicStyle, CaptionStyle } from "@/types";
import { Palette, Mic, Music, Type, Wand2 } from "lucide-react";

interface StyleCustomizerProps {
  styles: StyleOptions;
  onStyleChange: (styles: StyleOptions) => void;
  onGenerate: () => void;
}

export function StyleCustomizer({ styles, onStyleChange, onGenerate }: StyleCustomizerProps) {
  const imageStyles: ImageStyle[] = ["cinematic", "minimal", "vibrant", "documentary", "animated", "artistic"];
  const voiceoverStyles: VoiceoverStyle[] = ["professional", "energetic", "calm", "dramatic", "casual", "authoritative"];
  const musicStyles: MusicStyle[] = ["upbeat", "ambient", "epic", "chill", "corporate", "none"];
  const captionStyles: CaptionStyle["style"][] = ["modern", "classic", "bold"];

  const updateStyle = <K extends keyof StyleOptions>(key: K, value: StyleOptions[K]) => {
    onStyleChange({
      ...styles,
      [key]: value,
    });
  };

  const updateCaptionStyle = <K extends keyof CaptionStyle>(key: K, value: CaptionStyle[K]) => {
    onStyleChange({
      ...styles,
      captionStyle: {
        ...styles.captionStyle,
        [key]: value,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        {/* Image Style Section */}
        <Card className="p-6 bg-gray-800/50 border-gray-700">
          <div className="flex items-center gap-2 mb-4">
            <Palette className="w-5 h-5 text-purple-400" />
            <h3 className="text-lg font-semibold text-white">Visual Style</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {imageStyles.map((style) => (
              <button
                key={style}
                onClick={() => updateStyle("imageStyle", style)}
                className={`p-3 rounded-lg border text-sm capitalize transition-all ${
                  styles.imageStyle === style
                    ? "bg-purple-600/20 border-purple-500 text-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.2)]"
                    : "bg-gray-900/50 border-gray-700 text-gray-400 hover:border-gray-600"
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </Card>

        {/* Voiceover Section */}
        <Card className="p-6 bg-gray-800/50 border-gray-700">
          <div className="flex items-center gap-2 mb-4">
            <Mic className="w-5 h-5 text-cyan-400" />
            <h3 className="text-lg font-semibold text-white">Voiceover</h3>
          </div>
          <RadioGroup
            value={styles.voiceoverStyle}
            onValueChange={(value) => updateStyle("voiceoverStyle", value as VoiceoverStyle)}
            className="grid grid-cols-2 gap-3"
          >
            {voiceoverStyles.map((style) => (
              <div key={style} className="flex items-center space-x-2">
                <RadioGroupItem value={style} id={`voice-${style}`} className="border-gray-600 text-cyan-500" />
                <Label htmlFor={`voice-${style}`} className="text-gray-300 capitalize cursor-pointer">
                  {style}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </Card>

        {/* Music Section */}
        <Card className="p-6 bg-gray-800/50 border-gray-700">
          <div className="flex items-center gap-2 mb-4">
            <Music className="w-5 h-5 text-pink-400" />
            <h3 className="text-lg font-semibold text-white">Background Music</h3>
          </div>
          <Select
            value={styles.music}
            onValueChange={(value) => updateStyle("music", value as MusicStyle)}
          >
            <SelectTrigger className="bg-gray-900/50 border-gray-700 text-white">
              <SelectValue placeholder="Select music mood" />
            </SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700 text-white">
              {musicStyles.map((style) => (
                <SelectItem key={style} value={style} className="capitalize">
                  {style}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Card>

        {/* Captions Section */}
        <Card className="p-6 bg-gray-800/50 border-gray-700">
          <div className="flex items-center gap-2 mb-4">
            <Type className="w-5 h-5 text-yellow-400" />
            <h3 className="text-lg font-semibold text-white">Captions</h3>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-gray-400 text-xs uppercase tracking-wider">Style</Label>
              <div className="flex gap-2">
                {captionStyles.map((style) => (
                  <button
                    key={style}
                    onClick={() => updateCaptionStyle("style", style)}
                    className={`flex-1 p-2 text-xs rounded border capitalize ${
                      styles.captionStyle.style === style
                        ? "bg-yellow-400/10 border-yellow-400 text-yellow-400"
                        : "bg-gray-900/50 border-gray-700 text-gray-400"
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-400 text-xs uppercase tracking-wider">Position</Label>
                <Select
                  value={styles.captionStyle.position}
                  onValueChange={(value) => updateCaptionStyle("position", value as CaptionStyle["position"])}
                >
                  <SelectTrigger className="bg-gray-900/50 border-gray-700 text-white h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700 text-white">
                    <SelectItem value="top">Top</SelectItem>
                    <SelectItem value="center">Center</SelectItem>
                    <SelectItem value="bottom">Bottom</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-400 text-xs uppercase tracking-wider">Size</Label>
                <Select
                  value={styles.captionStyle.size}
                  onValueChange={(value) => updateCaptionStyle("size", value as CaptionStyle["size"])}
                >
                  <SelectTrigger className="bg-gray-900/50 border-gray-700 text-white h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700 text-white">
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="flex justify-end pt-4">
        <Button
          onClick={onGenerate}
          className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white px-8 py-6 text-lg rounded-full shadow-lg shadow-purple-900/20 group"
        >
          <Wand2 className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform" />
          Generate Video
        </Button>
      </div>
    </div>
  );
}