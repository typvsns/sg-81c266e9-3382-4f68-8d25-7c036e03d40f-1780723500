import React, { useState, useRef, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, Loader2, ArrowLeft, ArrowRight } from "lucide-react";
import type { StyleOptions, ImageStyle } from "@/types";
import { generateVoicePreview } from "@/services/voicePreviewService";

interface StyleCustomizerProps {
  initialStyles: StyleOptions;
  onConfirm: (styles: StyleOptions) => void;
  onBack: () => void;
}

const VOICE_OPTIONS = [
  { value: "alloy", label: "Alloy - Neutral" },
  { value: "echo", label: "Echo - Warm" },
  { value: "fable", label: "Fable - Expressive" },
  { value: "onyx", label: "Onyx - Deep" },
  { value: "nova", label: "Nova - Energetic" },
  { value: "shimmer", label: "Shimmer - Soft" },
];

const PREVIEW_TEXT = "This is a sample of how this voice will sound in your video narration.";

export default function StyleCustomizer({ initialStyles, onConfirm, onBack }: StyleCustomizerProps) {
  const [styles, setStyles] = useState<StyleOptions>(initialStyles);
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const [loadingVoice, setLoadingVoice] = useState<string | null>(null);
  const [audioCache, setAudioCache] = useState<Record<string, string>>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Update local state if initialStyles changes
  useEffect(() => {
    setStyles(initialStyles);
  }, [initialStyles]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handlePlayPause = async (voiceId: string) => {
    // If this voice is currently playing, pause it
    if (playingVoice === voiceId && audioRef.current) {
      audioRef.current.pause();
      setPlayingVoice(null);
      return;
    }

    // Stop any currently playing audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    try {
      setLoadingVoice(voiceId);

      // Check if we have cached audio for this voice
      let audioUrl = audioCache[voiceId];

      if (!audioUrl) {
        // Generate new preview
        audioUrl = await generateVoicePreview(voiceId, PREVIEW_TEXT);
        setAudioCache((prev) => ({ ...prev, [voiceId]: audioUrl }));
      }

      // Create and play audio
      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onplay = () => {
        setPlayingVoice(voiceId);
        setLoadingVoice(null);
      };

      audio.onended = () => {
        setPlayingVoice(null);
      };

      audio.onerror = () => {
        setPlayingVoice(null);
        setLoadingVoice(null);
        console.error("Error playing audio");
      };

      await audio.play();
    } catch (error) {
      console.error("Error generating voice preview:", error);
      setLoadingVoice(null);
      setPlayingVoice(null);
    }
  };

  const updateStyle = (key: keyof StyleOptions, value: any) => {
    setStyles(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Voice Selection</CardTitle>
          <CardDescription>Choose the narrator voice for your video</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            {VOICE_OPTIONS.map((voice) => (
              <div
                key={voice.value}
                className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                  styles.voiceId === voice.value
                    ? "border-brand-primary bg-brand-primary/5"
                    : "border-border hover:border-brand-primary/50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => updateStyle("voiceId", voice.value)}
                  className="flex-1 text-left"
                >
                  <span className="font-medium">{voice.label}</span>
                </button>
                <Button
                  type="button"
                  size="sm"
                  variant={playingVoice === voice.value ? "default" : "outline"}
                  disabled={loadingVoice === voice.value}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlayPause(voice.value);
                  }}
                  className={`ml-3 ${
                    playingVoice === voice.value
                      ? "bg-brand-primary hover:bg-brand-primary-hover text-white"
                      : ""
                  }`}
                >
                  {loadingVoice === voice.value ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : playingVoice === voice.value ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Visual Style</CardTitle>
          <CardDescription>Select the visual aesthetic for your video</CardDescription>
        </CardHeader>
        <CardContent>
          <Select
            value={styles.imageStyle}
            onValueChange={(value) => updateStyle("imageStyle", value as ImageStyle)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a style" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="cinematic">Cinematic</SelectItem>
              <SelectItem value="minimal">Minimal</SelectItem>
              <SelectItem value="vibrant">Vibrant</SelectItem>
              <SelectItem value="documentary">Documentary</SelectItem>
              <SelectItem value="animated">Animated</SelectItem>
              <SelectItem value="artistic">Artistic</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Transition Speed</CardTitle>
          <CardDescription>Adjust the pace of scene transitions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Slider
              value={[styles.transitionSpeed]}
              onValueChange={([value]) => updateStyle("transitionSpeed", value)}
              min={0.5}
              max={2}
              step={0.1}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Slow</span>
              <span>{styles.transitionSpeed.toFixed(1)}x</span>
              <span>Fast</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Music Volume</CardTitle>
          <CardDescription>Set the background music level</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Slider
              value={[styles.musicVolume]}
              onValueChange={([value]) => updateStyle("musicVolume", value)}
              min={0}
              max={100}
              step={5}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Off</span>
              <span>{styles.musicVolume}%</span>
              <span>Max</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between pt-6">
        <Button
          variant="outline"
          onClick={onBack}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Button
          onClick={() => onConfirm(styles)}
          className="gap-2 bg-brand-primary hover:bg-brand-primary-hover text-white"
        >
          Continue to Review
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}