import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, Music, Mic, Loader2 } from "lucide-react";
import { VideoStyles, CaptionStyle } from "@/types";
import { getVoicePreview } from "@/services/voicePreviewService";
import { generateMusic, getSampleMusicUrl } from "@/services/musicGenerationService";

interface StyleCustomizerProps {
  onStylesComplete: (styles: VideoStyles) => void;
  onBack: () => void;
}

export function StyleCustomizer({ onStylesComplete, onBack }: StyleCustomizerProps) {
  const [styles, setStyles] = useState<VideoStyles>({
    imageStyle: "cinematic",
    voiceStyle: "professional",
    musicStyle: "upbeat",
    captionStyle: "bold",
    captionPosition: "bottom",
    captionSize: "medium",
    aspectRatio: "16:9",
  });

  // Audio playback state
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const [playingMusic, setPlayingMusic] = useState<string | null>(null);
  const [loadingVoice, setLoadingVoice] = useState<string | null>(null);
  const [loadingMusic, setLoadingMusic] = useState<string | null>(null);
  const [generatingMusic, setGeneratingMusic] = useState(false);
  
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const musicAudioRef = useRef<HTMLAudioElement | null>(null);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (voiceAudioRef.current) {
        voiceAudioRef.current.pause();
        voiceAudioRef.current = null;
      }
      if (musicAudioRef.current) {
        musicAudioRef.current.pause();
        musicAudioRef.current = null;
      }
    };
  }, []);

  const handleVoicePreview = async (voiceStyle: string) => {
    // Stop music if playing
    if (musicAudioRef.current) {
      musicAudioRef.current.pause();
      setPlayingMusic(null);
    }

    // If same voice is playing, pause it
    if (playingVoice === voiceStyle) {
      voiceAudioRef.current?.pause();
      setPlayingVoice(null);
      return;
    }

    // Stop current voice if any
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
    }

    setLoadingVoice(voiceStyle);

    try {
      // Get voice preview from ElevenLabs
      const result = await getVoicePreview(voiceStyle);

      if (result.success && result.audioUrl) {
        const audio = new Audio(result.audioUrl);
        voiceAudioRef.current = audio;

        audio.onended = () => setPlayingVoice(null);
        audio.onerror = () => {
          console.error("Error playing voice preview");
          setPlayingVoice(null);
        };

        await audio.play();
        setPlayingVoice(voiceStyle);
      } else {
        console.error("Failed to get voice preview:", result.error);
      }
    } catch (error) {
      console.error("Error playing voice preview:", error);
    } finally {
      setLoadingVoice(null);
    }
  };

  const handleMusicPreview = async (musicStyle: string) => {
    if (musicStyle === "none") return;

    // Stop voice if playing
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      setPlayingVoice(null);
    }

    // If same music is playing, pause it
    if (playingMusic === musicStyle) {
      musicAudioRef.current?.pause();
      setPlayingMusic(null);
      return;
    }

    // Stop current music if any
    if (musicAudioRef.current) {
      musicAudioRef.current.pause();
    }

    setLoadingMusic(musicStyle);

    try {
      // Use sample music for preview (AI generation will be used for final video)
      const audioUrl = getSampleMusicUrl(musicStyle);
      
      const audio = new Audio(audioUrl);
      musicAudioRef.current = audio;

      audio.onended = () => setPlayingMusic(null);
      audio.onerror = () => {
        console.error("Error playing music preview");
        setPlayingMusic(null);
      };

      await audio.play();
      setPlayingMusic(musicStyle);
    } catch (error) {
      console.error("Error playing music preview:", error);
    } finally {
      setLoadingMusic(null);
    }
  };

  const handleContinue = () => {
    // Stop any playing audio
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
    }
    if (musicAudioRef.current) {
      musicAudioRef.current.pause();
    }
    onStylesComplete(styles);
  };

  const imageStyles = [
    { value: "cinematic", label: "Cinematic", description: "Dramatic lighting and depth" },
    { value: "minimal", label: "Minimal", description: "Clean and simple visuals" },
    { value: "vibrant", label: "Vibrant", description: "Bold colors and energy" },
    { value: "documentary", label: "Documentary", description: "Realistic and authentic" },
    { value: "animated", label: "Animated", description: "Illustrated and artistic" },
    { value: "artistic", label: "Artistic", description: "Creative and expressive" },
  ];

  const voiceStyles = [
    { value: "professional", label: "Professional", description: "Clear and authoritative" },
    { value: "energetic", label: "Energetic", description: "Upbeat and dynamic" },
    { value: "calm", label: "Calm", description: "Soothing and relaxed" },
    { value: "dramatic", label: "Dramatic", description: "Intense and powerful" },
    { value: "casual", label: "Casual", description: "Friendly and conversational" },
    { value: "authoritative", label: "Authoritative", description: "Commanding and confident" },
  ];

  const musicStyles = [
    { value: "upbeat", label: "Upbeat", description: "Energetic and positive" },
    { value: "ambient", label: "Ambient", description: "Atmospheric background" },
    { value: "epic", label: "Epic", description: "Grand and cinematic" },
    { value: "chill", label: "Chill", description: "Relaxed and laid-back" },
    { value: "corporate", label: "Corporate", description: "Professional and motivational" },
    { value: "none", label: "No Music", description: "Voiceover only" },
  ];

  const captionStyles: { value: CaptionStyle; label: string; description: string }[] = [
    { value: "bold", label: "Bold", description: "Strong and impactful" },
    { value: "minimal", label: "Minimal", description: "Subtle and clean" },
    { value: "outlined", label: "Outlined", description: "Clear visibility" },
    { value: "animated", label: "Animated", description: "Dynamic appearance" },
  ];

  const aspectRatios = [
    { value: "16:9", label: "16:9 Landscape", description: "YouTube, landscape" },
    { value: "9:16", label: "9:16 Portrait", description: "TikTok, Reels, Stories" },
    { value: "1:1", label: "1:1 Square", description: "Instagram posts" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-cyan-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-600 to-cyan-600 bg-clip-text text-transparent font-['Outfit']">
            Customize Your Video Style
          </h1>
          <p className="text-gray-600">
            Choose visual style, voiceover, music, and caption preferences
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 space-y-8">
          {/* Aspect Ratio Selection */}
          <div className="space-y-4">
            <div>
              <Label className="text-lg font-semibold">📐 Aspect Ratio</Label>
              <p className="text-sm text-gray-600 mt-1">Choose video dimensions</p>
            </div>
            <RadioGroup
              value={styles.aspectRatio}
              onValueChange={(value) => setStyles({ ...styles, aspectRatio: value as "16:9" | "9:16" | "1:1" })}
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              {aspectRatios.map((ratio) => (
                <div key={ratio.value} className="relative">
                  <RadioGroupItem
                    value={ratio.value}
                    id={`ratio-${ratio.value}`}
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor={`ratio-${ratio.value}`}
                    className="flex flex-col p-4 rounded-lg border-2 cursor-pointer transition-all peer-data-[state=checked]:border-purple-500 peer-data-[state=checked]:bg-purple-50 hover:border-purple-300"
                  >
                    <span className="font-medium text-gray-900">{ratio.label}</span>
                    <span className="text-sm text-gray-600 mt-1">{ratio.description}</span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Image Style */}
          <div className="space-y-4">
            <div>
              <Label className="text-lg font-semibold">🎨 Image Style</Label>
              <p className="text-sm text-gray-600 mt-1">Visual aesthetic for generated scenes</p>
            </div>
            <RadioGroup
              value={styles.imageStyle}
              onValueChange={(value) => setStyles({ ...styles, imageStyle: value })}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {imageStyles.map((style) => (
                <div key={style.value} className="relative">
                  <RadioGroupItem
                    value={style.value}
                    id={`image-${style.value}`}
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor={`image-${style.value}`}
                    className="flex flex-col p-4 rounded-lg border-2 cursor-pointer transition-all peer-data-[state=checked]:border-purple-500 peer-data-[state=checked]:bg-purple-50 hover:border-purple-300"
                  >
                    <span className="font-medium text-gray-900">{style.label}</span>
                    <span className="text-sm text-gray-600 mt-1">{style.description}</span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Voiceover Style */}
          <div className="space-y-4">
            <div>
              <Label className="text-lg font-semibold">🎤 Voiceover Style</Label>
              <p className="text-sm text-gray-600 mt-1">AI voice for narration</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {voiceStyles.map((voice) => (
                <div
                  key={voice.value}
                  className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                    styles.voiceStyle === voice.value
                      ? "border-purple-500 bg-purple-50"
                      : "border-gray-200 hover:border-purple-300"
                  }`}
                >
                  <div className="flex-1">
                    <button
                      type="button"
                      onClick={() => setStyles({ ...styles, voiceStyle: voice.value })}
                      className="text-left w-full"
                    >
                      <span className="font-medium text-gray-900 block">{voice.label}</span>
                      <span className="text-sm text-gray-600">{voice.description}</span>
                    </button>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleVoicePreview(voice.value)}
                    disabled={loadingVoice === voice.value}
                    className="ml-2 shrink-0"
                  >
                    {loadingVoice === voice.value ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : playingVoice === voice.value ? (
                      <>
                        <Pause className="h-4 w-4 mr-1" />
                        <span className="text-xs">Playing...</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-1" />
                        <span className="text-xs">Preview</span>
                      </>
                    )}
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Background Music */}
          <div className="space-y-4">
            <div>
              <Label className="text-lg font-semibold">🎵 Background Music</Label>
              <p className="text-sm text-gray-600 mt-1">AI-generated music style (Google Lyria 2)</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {musicStyles.map((music) => (
                <div
                  key={music.value}
                  className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                    styles.musicStyle === music.value
                      ? "border-purple-500 bg-purple-50"
                      : "border-gray-200 hover:border-purple-300"
                  }`}
                >
                  <div className="flex-1">
                    <button
                      type="button"
                      onClick={() => setStyles({ ...styles, musicStyle: music.value })}
                      className="text-left w-full"
                    >
                      <span className="font-medium text-gray-900 block">{music.label}</span>
                      <span className="text-sm text-gray-600">{music.description}</span>
                    </button>
                  </div>
                  {music.value !== "none" && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleMusicPreview(music.value)}
                      disabled={loadingMusic === music.value}
                      className="ml-2 shrink-0"
                    >
                      {loadingMusic === music.value ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : playingMusic === music.value ? (
                        <>
                          <Pause className="h-4 w-4 mr-1" />
                          <span className="text-xs">Playing...</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 mr-1" />
                          <span className="text-xs">Preview</span>
                        </>
                      )}
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Caption Style */}
          <div className="space-y-4">
            <div>
              <Label className="text-lg font-semibold">💬 Caption Style</Label>
              <p className="text-sm text-gray-600 mt-1">Text overlay appearance</p>
            </div>
            <RadioGroup
              value={styles.captionStyle}
              onValueChange={(value) => setStyles({ ...styles, captionStyle: value as CaptionStyle })}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {captionStyles.map((style) => (
                <div key={style.value} className="relative">
                  <RadioGroupItem
                    value={style.value}
                    id={`caption-${style.value}`}
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor={`caption-${style.value}`}
                    className="flex flex-col p-4 rounded-lg border-2 cursor-pointer transition-all peer-data-[state=checked]:border-purple-500 peer-data-[state=checked]:bg-purple-50 hover:border-purple-300"
                  >
                    <span className="font-medium text-gray-900">{style.label}</span>
                    <span className="text-sm text-gray-600 mt-1">{style.description}</span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Caption Position */}
          <div className="space-y-4">
            <Label className="text-lg font-semibold">Caption Position</Label>
            <RadioGroup
              value={styles.captionPosition}
              onValueChange={(value) => setStyles({ ...styles, captionPosition: value as "top" | "center" | "bottom" })}
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="top" id="pos-top" />
                <Label htmlFor="pos-top" className="cursor-pointer">Top</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="center" id="pos-center" />
                <Label htmlFor="pos-center" className="cursor-pointer">Center</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="bottom" id="pos-bottom" />
                <Label htmlFor="pos-bottom" className="cursor-pointer">Bottom</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Caption Size */}
          <div className="space-y-4">
            <Label className="text-lg font-semibold">Caption Size</Label>
            <RadioGroup
              value={styles.captionSize}
              onValueChange={(value) => setStyles({ ...styles, captionSize: value as "small" | "medium" | "large" })}
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="small" id="size-small" />
                <Label htmlFor="size-small" className="cursor-pointer">Small</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="medium" id="size-medium" />
                <Label htmlFor="size-medium" className="cursor-pointer">Medium</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="large" id="size-large" />
                <Label htmlFor="size-large" className="cursor-pointer">Large</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <Button
              variant="outline"
              onClick={onBack}
              className="flex-1"
            >
              Back to Script
            </Button>
            <Button
              onClick={handleContinue}
              className="flex-1 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
            >
              Continue to Generate
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}