import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Play, Pause, Volume2, Wand2 } from "lucide-react";
import type { StyleOptions, CaptionFontStyle, FontWeight, StillMotionEffect, TransitionEffect, CaptionPosition } from "@/types";

interface StyleCustomizerProps {
  initialStyles: StyleOptions;
  onConfirm: (styles: StyleOptions) => void;
  onBack: () => void;
}

interface Voice {
  id: string;
  name: string;
  gender: "Male" | "Female";
  accent: string;
  description: string;
  previewUrl: string;
}

interface MusicGenre {
  id: string;
  name: string;
  description: string;
  previewUrl: string;
}

const VOICES: Voice[] = [
  { id: "rachel", name: "Rachel", gender: "Female", accent: "American", description: "Warm, conversational", previewUrl: "/audio/voices/rachel.mp3" },
  { id: "emily", name: "Emily", gender: "Female", accent: "American", description: "Calm, soothing", previewUrl: "/audio/voices/emily.mp3" },
  { id: "domi", name: "Domi", gender: "Female", accent: "American", description: "Strong, confident", previewUrl: "/audio/voices/domi.mp3" },
  { id: "ethan", name: "Ethan", gender: "Male", accent: "American", description: "Engaging narrator", previewUrl: "/audio/voices/ethan.mp3" },
  { id: "bella", name: "Bella", gender: "Female", accent: "American", description: "Soft, gentle", previewUrl: "/audio/voices/bella.mp3" },
  { id: "george", name: "George", gender: "Male", accent: "British", description: "British, warm", previewUrl: "/audio/voices/george.mp3" },
  { id: "antoni", name: "Antoni", gender: "Male", accent: "American", description: "Well-rounded, clear", previewUrl: "/audio/voices/antoni.mp3" },
  { id: "lily", name: "Lily", gender: "Female", accent: "British", description: "British, authoritative", previewUrl: "/audio/voices/lily.mp3" },
  { id: "elli", name: "Elli", gender: "Female", accent: "American", description: "Young, expressive", previewUrl: "/audio/voices/elli.mp3" },
  { id: "charlotte", name: "Charlotte", gender: "Female", accent: "American", description: "Seductive, video game", previewUrl: "/audio/voices/charlotte.mp3" },
  { id: "josh", name: "Josh", gender: "Male", accent: "American", description: "Deep, authoritative", previewUrl: "/audio/voices/josh.mp3" },
  { id: "matilda", name: "Matilda", gender: "Female", accent: "British", description: "Warm, audiobook", previewUrl: "/audio/voices/matilda.mp3" },
  { id: "arnold", name: "Arnold", gender: "Male", accent: "American", description: "Crisp, articulate", previewUrl: "/audio/voices/arnold.mp3" },
  { id: "james", name: "James", gender: "Male", accent: "Australian", description: "Australian, calm", previewUrl: "/audio/voices/james.mp3" },
  { id: "adam", name: "Adam", gender: "Male", accent: "American", description: "Deep, narrative", previewUrl: "/audio/voices/adam.mp3" },
  { id: "joseph", name: "Joseph", gender: "Male", accent: "British", description: "British, articulate", previewUrl: "/audio/voices/joseph.mp3" },
  { id: "sam", name: "Sam", gender: "Male", accent: "American", description: "Raspy, authentic", previewUrl: "/audio/voices/sam.mp3" },
  { id: "michael", name: "Michael", gender: "Male", accent: "American", description: "Older, audiobook", previewUrl: "/audio/voices/michael.mp3" },
  { id: "nicole", name: "Nicole", gender: "Female", accent: "American", description: "Whisper, ASMR", previewUrl: "/audio/voices/nicole.mp3" },
  { id: "mimi", name: "Mimi", gender: "Female", accent: "American", description: "Childish, animated", previewUrl: "/audio/voices/mimi.mp3" },
  { id: "glinda", name: "Glinda", gender: "Female", accent: "American", description: "Character, witch-like", previewUrl: "/audio/voices/glinda.mp3" },
  { id: "patrick", name: "Patrick", gender: "Male", accent: "American", description: "Energetic, shouty", previewUrl: "/audio/voices/patrick.mp3" },
  { id: "clyde", name: "Clyde", gender: "Male", accent: "American", description: "Gruff, veteran", previewUrl: "/audio/voices/clyde.mp3" },
  { id: "ryan", name: "Ryan", gender: "Male", accent: "American", description: "Commanding, soldier", previewUrl: "/audio/voices/ryan.mp3" },
  { id: "serena", name: "Serena", gender: "Female", accent: "American", description: "Pleasant, middle-aged", previewUrl: "/audio/voices/serena.mp3" },
];

const MUSIC_GENRES: MusicGenre[] = [
  { id: "none", name: "None", description: "No background music", previewUrl: "" },
  { id: "cinematic-epic", name: "Cinematic Epic", description: "Dramatic orchestral", previewUrl: "/audio/music/cinematic-epic.mp3" },
  { id: "ambient-atmospheric", name: "Ambient Atmospheric", description: "Ethereal, spacey", previewUrl: "/audio/music/ambient-atmospheric.mp3" },
  { id: "upbeat-pop", name: "Upbeat Pop", description: "Energetic, modern", previewUrl: "/audio/music/upbeat-pop.mp3" },
  { id: "retro-synthwave", name: "Retro Synthwave", description: "80s nostalgia", previewUrl: "/audio/music/retro-synthwave.mp3" },
  { id: "chill-lofi", name: "Chill Lo-Fi", description: "Relaxed, study vibes", previewUrl: "/audio/music/chill-lofi.mp3" },
  { id: "inspirational-piano", name: "Inspirational Piano", description: "Emotional, uplifting", previewUrl: "/audio/music/inspirational-piano.mp3" },
  { id: "corporate-motivational", name: "Corporate Motivational", description: "Business", previewUrl: "/audio/music/corporate-motivational.mp3" },
  { id: "action-sports", name: "Action/Sports", description: "Intense, driving", previewUrl: "/audio/music/action-sports.mp3" },
  { id: "suspense-thriller", name: "Suspense/Thriller", description: "Tense, mysterious", previewUrl: "/audio/music/suspense-thriller.mp3" },
  { id: "comedy-quirky", name: "Comedy/Quirky", description: "Playful, fun", previewUrl: "/audio/music/comedy-quirky.mp3" },
  { id: "acoustic-folk", name: "Acoustic Folk", description: "Warm, organic guitar", previewUrl: "/audio/music/acoustic-folk.mp3" },
  { id: "news-documentary", name: "News/Documentary", description: "Serious, informational", previewUrl: "/audio/music/news-documentary.mp3" },
  { id: "electronic-dance", name: "Electronic Dance", description: "High energy EDM", previewUrl: "/audio/music/electronic-dance.mp3" },
  { id: "hip-hop-beat", name: "Hip Hop Beat", description: "Modern urban groove", previewUrl: "/audio/music/hip-hop-beat.mp3" },
  { id: "orchestral-drama", name: "Orchestral Drama", description: "Classical emotional", previewUrl: "/audio/music/orchestral-drama.mp3" },
  { id: "ai-generate", name: "AI Generate Custom Music", description: "Create your own custom track", previewUrl: "" },
];

const STILL_MOTION_EFFECTS: Array<{ id: StillMotionEffect; name: string; description: string }> = [
  { id: "none", name: "None", description: "Static image" },
  { id: "bounce-zoom", name: "Bounce Zoom", description: "Gentle in/out breathing" },
  { id: "zoom-in", name: "Zoom In", description: "Slow zoom toward center" },
  { id: "cinematic", name: "Cinematic", description: "Slow zoom with drift" },
  { id: "pan-left", name: "Pan Left", description: "Right to left" },
  { id: "pan-right", name: "Pan Right", description: "Left to right" },
  { id: "pan-up", name: "Pan Up", description: "Bottom to top" },
  { id: "pan-down", name: "Pan Down", description: "Top to bottom" },
  { id: "pan-up-left", name: "Pan Up-Left", description: "Diagonal upper-left" },
  { id: "pan-down-right", name: "Pan Down-Right", description: "Diagonal lower-right" },
];

const TRANSITIONS: Array<{ id: TransitionEffect; name: string; description: string }> = [
  { id: "none", name: "None", description: "Hard cut" },
  { id: "slide", name: "Slide", description: "Slides in from left (moving right)" },
  { id: "cube", name: "Cube", description: "3D cube rotation (rotating right)" },
  { id: "fade", name: "Fade", description: "Cross-fade dissolve" },
  { id: "flip", name: "Flip", description: "3D card flip (flipping right)" },
  { id: "wipe", name: "Wipe", description: "Wipes from left to right" },
];

const CAPTION_FONTS: Array<{ id: CaptionFontStyle; name: string; css: string; style: string }> = [
  { id: "clean-sans", name: "Clean Sans", css: "'Inter', sans-serif", style: "Modern, minimal" },
  { id: "bold-impact", name: "Bold Impact", css: "'Impact', sans-serif", style: "Attention-grabbing" },
  { id: "classic-serif", name: "Classic Serif", css: "'Georgia', serif", style: "Traditional, elegant" },
  { id: "handwritten", name: "Handwritten", css: "'Caveat', cursive", style: "Personal, casual" },
  { id: "comic", name: "Comic", css: "'Comic Neue', cursive", style: "Fun, playful" },
  { id: "typewriter", name: "Typewriter", css: "'Courier New', monospace", style: "Retro, journalistic" },
  { id: "script", name: "Script", css: "'Dancing Script', cursive", style: "Fancy, decorative" },
  { id: "rounded", name: "Rounded", css: "'Nunito', sans-serif", style: "Friendly, soft" },
];

const FONT_WEIGHTS: Array<{ id: FontWeight; name: string; value: number }> = [
  { id: "light", name: "Light", value: 300 },
  { id: "regular", name: "Regular", value: 400 },
  { id: "medium", name: "Medium", value: 500 },
  { id: "bold", name: "Bold", value: 700 },
  { id: "extra-bold", name: "Extra Bold", value: 900 },
];

// Helper function to get Supabase Storage URL
function getStylePreviewUrl(styleId: string): string {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) {
    return `/style-${styleId}.png`; // Fallback to local
  }
  return `${supabaseUrl}/storage/v1/object/public/general/style-previews/style-${styleId}.png`;
}

export default function StyleCustomizer({ initialStyles, onConfirm, onBack }: StyleCustomizerProps) {
  const [styles, setStyles] = useState<StyleOptions>(initialStyles);
  const [activeTab, setActiveTab] = useState<"voiceover" | "music" | "motion" | "captions">("voiceover");
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const [playingMusic, setPlayingMusic] = useState<string | null>(null);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  const [showAIMusic, setShowAIMusic] = useState(false);
  const [aiMusicPrompt, setAiMusicPrompt] = useState("");
  const [generatingMusic, setGeneratingMusic] = useState(false);
  const [generatedMusicUrl, setGeneratedMusicUrl] = useState<string | null>(null);

  const [captionSettings, setCaptionSettings] = useState({
    fontStyle: "clean-sans" as CaptionFontStyle,
    fontSize: 24,
    fontWeight: "bold" as FontWeight,
    fontColor: "#FFFFFF",
    position: "bottom" as CaptionPosition,
    textShadow: {
      enabled: true,
      color: "#000000",
      blur: 4,
      offset: 2,
    },
    stroke: {
      enabled: true,
      color: "#000000",
      width: 2,
    },
  });

  useEffect(() => {
    if (initialStyles.captionSettings) {
      setCaptionSettings(initialStyles.captionSettings);
    }
  }, [initialStyles]);

  useEffect(() => {
    return () => {
      if (audioElement) {
        audioElement.pause();
        audioElement.src = "";
      }
    };
  }, [audioElement]);

  const handleVoicePlay = (voiceId: string, previewUrl: string) => {
    if (playingVoice === voiceId) {
      audioElement?.pause();
      setPlayingVoice(null);
      return;
    }

    if (audioElement) {
      audioElement.pause();
    }

    const audio = new Audio(previewUrl);
    audio.onended = () => setPlayingVoice(null);
    audio.play();
    setAudioElement(audio);
    setPlayingVoice(voiceId);
  };

  const handleMusicPlay = (musicId: string, previewUrl: string) => {
    if (!previewUrl) return;

    if (playingMusic === musicId) {
      audioElement?.pause();
      setPlayingMusic(null);
      return;
    }

    if (audioElement) {
      audioElement.pause();
    }

    const audio = new Audio(previewUrl);
    audio.onended = () => setPlayingMusic(null);
    audio.play();
    setAudioElement(audio);
    setPlayingMusic(musicId);
  };

  const handleGenerateMusic = async () => {
    if (!aiMusicPrompt.trim()) {
      alert("Please describe the music you want");
      return;
    }

    setGeneratingMusic(true);
    try {
      const response = await fetch("/api/replicate/generate-music", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiMusicPrompt }),
      });

      const data = await response.json();
      if (data.audioUrl) {
        setGeneratedMusicUrl(data.audioUrl);
        setStyles({ ...styles, customMusicPrompt: aiMusicPrompt, customMusicUrl: data.audioUrl });
      } else {
        alert("Failed to generate music");
      }
    } catch (error) {
      console.error("Music generation error:", error);
      alert("Error generating music");
    } finally {
      setGeneratingMusic(false);
    }
  };

  const handleConfirm = () => {
    onConfirm({
      ...styles,
      captionSettings,
    });
  };

  const getCaptionStyle = () => {
    const font = CAPTION_FONTS.find(f => f.id === captionSettings.fontStyle);
    const weight = FONT_WEIGHTS.find(w => w.id === captionSettings.fontWeight);
    
    return {
      fontFamily: font?.css || "'Inter', sans-serif",
      fontSize: `${captionSettings.fontSize}px`,
      fontWeight: weight?.value || 700,
      color: captionSettings.fontColor,
      textShadow: captionSettings.textShadow.enabled
        ? `${captionSettings.textShadow.offset}px ${captionSettings.textShadow.offset}px ${captionSettings.textShadow.blur}px ${captionSettings.textShadow.color}`
        : "none",
      WebkitTextStroke: captionSettings.stroke.enabled
        ? `${captionSettings.stroke.width}px ${captionSettings.stroke.color}`
        : "none",
    };
  };

  return (
    <div className="space-y-6">
      {/* Navigation Tabs */}
      <div className="flex gap-2 border-b border-white/20">
        {[
          { id: "voiceover", label: "Voiceover" },
          { id: "music", label: "Music" },
          { id: "motion", label: "Motion & Transitions" },
          { id: "captions", label: "Captions" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === tab.id
                ? "text-cyan-400 border-b-2 border-cyan-400"
                : "text-gray-400 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Voiceover Tab */}
      {activeTab === "voiceover" && (
        <div className="space-y-4">
          <div>
            <h3 className="text-xl font-semibold text-white mb-2">Select Voiceover</h3>
            <p className="text-gray-400 text-sm">Choose the voice for your video narration</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {VOICES.map((voice) => (
              <Card
                key={voice.id}
                className={`p-4 cursor-pointer transition-all ${
                  styles.voiceId === voice.id
                    ? "bg-cyan-500/20 border-cyan-400"
                    : "bg-white/5 border-white/10 hover:bg-white/10"
                }`}
                onClick={() => setStyles({ ...styles, voiceId: voice.id })}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={styles.voiceId === voice.id}
                        onChange={() => setStyles({ ...styles, voiceId: voice.id })}
                        className="accent-cyan-400"
                      />
                      <span className="font-medium text-white">{voice.name}</span>
                    </div>
                  </div>
                  <div className="text-xs text-gray-400">
                    {voice.gender} • {voice.accent}
                  </div>
                  <div className="text-xs text-gray-400">{voice.description}</div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full mt-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleVoicePlay(voice.id, voice.previewUrl);
                    }}
                  >
                    {playingVoice === voice.id ? (
                      <>
                        <Pause className="w-3 h-3 mr-1" /> Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 mr-1" /> Play Sample
                      </>
                    )}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Music Tab */}
      {activeTab === "music" && (
        <div className="space-y-4">
          <div>
            <h3 className="text-xl font-semibold text-white mb-2">Background Music</h3>
            <p className="text-gray-400 text-sm">Select a music genre or generate custom music</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {MUSIC_GENRES.map((genre) => (
              <Card
                key={genre.id}
                className={`p-4 cursor-pointer transition-all ${
                  genre.id === "ai-generate"
                    ? "bg-purple-500/20 border-purple-400"
                    : styles.music === genre.id
                    ? "bg-cyan-500/20 border-cyan-400"
                    : "bg-white/5 border-white/10 hover:bg-white/10"
                }`}
                onClick={() => {
                  if (genre.id === "ai-generate") {
                    setShowAIMusic(true);
                  } else {
                    setStyles({ ...styles, music: genre.id as any });
                    setShowAIMusic(false);
                  }
                }}
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    {genre.id === "ai-generate" ? (
                      <Wand2 className="w-4 h-4 text-purple-400" />
                    ) : (
                      <input
                        type="radio"
                        checked={styles.music === genre.id}
                        onChange={() => setStyles({ ...styles, music: genre.id as any })}
                        className="accent-cyan-400"
                      />
                    )}
                    <span className="font-medium text-white">{genre.name}</span>
                  </div>
                  <div className="text-xs text-gray-400">{genre.description}</div>
                  {genre.previewUrl && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full mt-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMusicPlay(genre.id, genre.previewUrl);
                      }}
                    >
                      {playingMusic === genre.id ? (
                        <>
                          <Pause className="w-3 h-3 mr-1" /> Pause
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3 mr-1" /> Play Sample
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>

          {showAIMusic && (
            <Card className="p-6 bg-purple-500/10 border-purple-400/50">
              <div className="space-y-4">
                <div>
                  <Label className="text-white">Describe the music you want:</Label>
                  <Textarea
                    value={aiMusicPrompt}
                    onChange={(e) => setAiMusicPrompt(e.target.value)}
                    placeholder='e.g., "upbeat tropical house with steel drums"'
                    className="mt-2 bg-white/5 border-white/10 text-white"
                    rows={3}
                  />
                </div>
                <Button
                  onClick={handleGenerateMusic}
                  disabled={generatingMusic}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                >
                  {generatingMusic ? "Generating..." : generatedMusicUrl ? "Regenerate Music" : "Generate Music"}
                </Button>
                {generatedMusicUrl && (
                  <div className="mt-4">
                    <audio controls className="w-full">
                      <source src={generatedMusicUrl} type="audio/mpeg" />
                    </audio>
                  </div>
                )}
              </div>
            </Card>
          )}

          <Card className="p-4 bg-white/5 border-white/10">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-white flex items-center gap-2">
                  <Volume2 className="w-4 h-4" />
                  Music Volume
                </Label>
                <span className="text-cyan-400 font-medium">{styles.musicVolume}%</span>
              </div>
              <Slider
                value={[styles.musicVolume]}
                onValueChange={([value]) => setStyles({ ...styles, musicVolume: value })}
                min={0}
                max={100}
                step={5}
                className="w-full"
              />
            </div>
          </Card>
        </div>
      )}

      {/* Motion & Transitions Tab */}
      {activeTab === "motion" && (
        <div className="space-y-6">
          {/* Still Image Motion */}
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-semibold text-white mb-2">Still Image Motion</h3>
              <p className="text-gray-400 text-sm">Add subtle motion to static images (Ken Burns effect). Does not apply to animated scenes.</p>
            </div>

            <Select
              value={styles.stillMotion || "zoom-in"}
              onValueChange={(value) => setStyles({ ...styles, stillMotion: value as StillMotionEffect })}
            >
              <SelectTrigger className="w-full bg-white/5 border-white/10 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STILL_MOTION_EFFECTS.map((effect) => (
                  <SelectItem key={effect.id} value={effect.id}>
                    {effect.name} - {effect.description}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Scene Transitions */}
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-semibold text-white mb-2">Transitions</h3>
              <p className="text-gray-400 text-sm">Transition effect between scenes. Applies to stills and animated clips. All directional transitions move RIGHT.</p>
            </div>

            <Select
              value={styles.transition || "fade"}
              onValueChange={(value) => setStyles({ ...styles, transition: value as TransitionEffect })}
            >
              <SelectTrigger className="w-full bg-white/5 border-white/10 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TRANSITIONS.map((transition) => (
                  <SelectItem key={transition.id} value={transition.id}>
                    {transition.name} - {transition.description}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {/* Captions Tab */}
      {activeTab === "captions" && (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold text-white mb-2">Caption Style</h3>
            <p className="text-gray-400 text-sm">Customize how captions appear in your video</p>
          </div>

          {/* Font Style */}
          <div className="space-y-3">
            <Label className="text-white">Font Style</Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {CAPTION_FONTS.map((font) => (
                <Card
                  key={font.id}
                  className={`p-3 cursor-pointer transition-all ${
                    captionSettings.fontStyle === font.id
                      ? "bg-cyan-500/20 border-cyan-400"
                      : "bg-white/5 border-white/10 hover:bg-white/10"
                  }`}
                  onClick={() => setCaptionSettings({ ...captionSettings, fontStyle: font.id })}
                >
                  <div className="space-y-1">
                    <div className="font-medium text-white text-sm">{font.name}</div>
                    <div className="text-xs text-gray-400">{font.style}</div>
                    <div className="text-xs text-gray-500" style={{ fontFamily: font.css }}>
                      Sample Text
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Font Size */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-white">Font Size</Label>
              <span className="text-cyan-400 font-medium">{captionSettings.fontSize}px</span>
            </div>
            <Slider
              value={[captionSettings.fontSize]}
              onValueChange={([value]) => setCaptionSettings({ ...captionSettings, fontSize: value })}
              min={12}
              max={48}
              step={1}
            />
          </div>

          {/* Font Weight */}
          <div className="space-y-3">
            <Label className="text-white">Font Weight</Label>
            <div className="flex gap-2">
              {FONT_WEIGHTS.map((weight) => (
                <Button
                  key={weight.id}
                  variant={captionSettings.fontWeight === weight.id ? "default" : "outline"}
                  onClick={() => setCaptionSettings({ ...captionSettings, fontWeight: weight.id })}
                  className={captionSettings.fontWeight === weight.id ? "bg-cyan-600" : ""}
                >
                  {weight.name}
                </Button>
              ))}
            </div>
          </div>

          {/* Font Color */}
          <div className="space-y-2">
            <Label className="text-white">Font Color</Label>
            <div className="flex gap-2 items-center">
              <input
                type="color"
                value={captionSettings.fontColor}
                onChange={(e) => setCaptionSettings({ ...captionSettings, fontColor: e.target.value })}
                className="h-10 w-20 cursor-pointer"
              />
              <input
                type="text"
                value={captionSettings.fontColor}
                onChange={(e) => setCaptionSettings({ ...captionSettings, fontColor: e.target.value })}
                className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded text-white"
              />
            </div>
          </div>

          {/* Position */}
          <div className="space-y-3">
            <Label className="text-white">Position</Label>
            <div className="flex gap-2">
              {(["top", "center", "bottom"] as CaptionPosition[]).map((pos) => (
                <Button
                  key={pos}
                  variant={captionSettings.position === pos ? "default" : "outline"}
                  onClick={() => setCaptionSettings({ ...captionSettings, position: pos })}
                  className={captionSettings.position === pos ? "bg-cyan-600" : ""}
                >
                  {pos.charAt(0).toUpperCase() + pos.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          {/* Text Shadow */}
          <Card className="p-4 bg-white/5 border-white/10">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-white">Text Shadow</Label>
                <Switch
                  checked={captionSettings.textShadow.enabled}
                  onCheckedChange={(checked) =>
                    setCaptionSettings({
                      ...captionSettings,
                      textShadow: { ...captionSettings.textShadow, enabled: checked },
                    })
                  }
                />
              </div>
              {captionSettings.textShadow.enabled && (
                <>
                  <div className="space-y-2">
                    <Label className="text-white text-sm">Shadow Color</Label>
                    <input
                      type="color"
                      value={captionSettings.textShadow.color}
                      onChange={(e) =>
                        setCaptionSettings({
                          ...captionSettings,
                          textShadow: { ...captionSettings.textShadow, color: e.target.value },
                        })
                      }
                      className="h-8 w-full cursor-pointer"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-white text-sm">Blur</Label>
                      <span className="text-cyan-400 text-sm">{captionSettings.textShadow.blur}px</span>
                    </div>
                    <Slider
                      value={[captionSettings.textShadow.blur]}
                      onValueChange={([value]) =>
                        setCaptionSettings({
                          ...captionSettings,
                          textShadow: { ...captionSettings.textShadow, blur: value },
                        })
                      }
                      min={0}
                      max={20}
                      step={1}
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-white text-sm">Offset</Label>
                      <span className="text-cyan-400 text-sm">{captionSettings.textShadow.offset}px</span>
                    </div>
                    <Slider
                      value={[captionSettings.textShadow.offset]}
                      onValueChange={([value]) =>
                        setCaptionSettings({
                          ...captionSettings,
                          textShadow: { ...captionSettings.textShadow, offset: value },
                        })
                      }
                      min={0}
                      max={10}
                      step={1}
                    />
                  </div>
                </>
              )}
            </div>
          </Card>

          {/* Stroke */}
          <Card className="p-4 bg-white/5 border-white/10">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-white">Stroke</Label>
                <Switch
                  checked={captionSettings.stroke.enabled}
                  onCheckedChange={(checked) =>
                    setCaptionSettings({
                      ...captionSettings,
                      stroke: { ...captionSettings.stroke, enabled: checked },
                    })
                  }
                />
              </div>
              {captionSettings.stroke.enabled && (
                <>
                  <div className="space-y-2">
                    <Label className="text-white text-sm">Stroke Color</Label>
                    <input
                      type="color"
                      value={captionSettings.stroke.color}
                      onChange={(e) =>
                        setCaptionSettings({
                          ...captionSettings,
                          stroke: { ...captionSettings.stroke, color: e.target.value },
                        })
                      }
                      className="h-8 w-full cursor-pointer"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-white text-sm">Width</Label>
                      <span className="text-cyan-400 text-sm">{captionSettings.stroke.width}px</span>
                    </div>
                    <Slider
                      value={[captionSettings.stroke.width]}
                      onValueChange={([value]) =>
                        setCaptionSettings({
                          ...captionSettings,
                          stroke: { ...captionSettings.stroke, width: value },
                        })
                      }
                      min={0}
                      max={5}
                      step={0.5}
                    />
                  </div>
                </>
              )}
            </div>
          </Card>

          {/* Live Preview */}
          <Card className="p-6 bg-white/5 border-white/10">
            <div className="space-y-2">
              <Label className="text-white">Live Preview</Label>
              <div
                className="relative bg-gradient-to-br from-purple-900 to-blue-900 rounded-lg overflow-hidden"
                style={{ aspectRatio: "16/9" }}
              >
                <div
                  className={`absolute inset-x-0 ${
                    captionSettings.position === "top"
                      ? "top-8"
                      : captionSettings.position === "center"
                      ? "top-1/2 -translate-y-1/2"
                      : "bottom-8"
                  } text-center px-8`}
                >
                  <p style={getCaptionStyle()}>This is how your captions will look</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-4 pt-6 border-t border-white/20">
        <Button
          variant="outline"
          onClick={onBack}
          className="flex-1 bg-transparent border-white/20 text-white hover:bg-white/10"
        >
          ← Back to Scene Editor
        </Button>
        <Button
          onClick={handleConfirm}
          className="flex-1 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white"
        >
          Preview Video
        </Button>
      </div>
    </div>
  );
}