import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Play, Pause } from "lucide-react";
import type { StyleOptions } from "@/types";

interface StyleCustomizerProps {
  initialStyles: StyleOptions;
  onConfirm: (styles: StyleOptions) => Promise<void>;
  onBack: () => void;
}

export function StyleCustomizer({ initialStyles, onConfirm, onBack }: StyleCustomizerProps) {
  const [styles, setStyles] = useState<StyleOptions>(initialStyles);
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const [playingMusic, setPlayingMusic] = useState<string | null>(null);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const musicAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setStyles(initialStyles);
  }, [initialStyles]);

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

  const handleVoicePreview = (voiceId: string) => {
    // Stop any playing music
    if (musicAudioRef.current) {
      musicAudioRef.current.pause();
      setPlayingMusic(null);
    }

    // If clicking the same voice, toggle play/pause
    if (playingVoice === voiceId) {
      if (voiceAudioRef.current) {
        voiceAudioRef.current.pause();
        setPlayingVoice(null);
      }
      return;
    }

    // Stop previous voice if playing
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
    }

    // Create and play new audio
    // TODO: Replace with actual voice sample URLs from your voice API
    const audio = new Audio(`/samples/voice-${voiceId}.mp3`);
    audio.onended = () => setPlayingVoice(null);
    audio.onerror = () => {
      console.error("Failed to load voice sample");
      setPlayingVoice(null);
    };
    
    audio.play().catch(err => {
      console.error("Failed to play voice sample:", err);
      setPlayingVoice(null);
    });

    voiceAudioRef.current = audio;
    setPlayingVoice(voiceId);
  };

  const handleMusicPreview = (musicId: string) => {
    // Stop any playing voice
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      setPlayingVoice(null);
    }

    // If clicking the same music, toggle play/pause
    if (playingMusic === musicId) {
      if (musicAudioRef.current) {
        musicAudioRef.current.pause();
        setPlayingMusic(null);
      }
      return;
    }

    // Stop previous music if playing
    if (musicAudioRef.current) {
      musicAudioRef.current.pause();
    }

    // Create and play new audio
    // TODO: Replace with actual music sample URLs
    const audio = new Audio(`/samples/music-${musicId}.mp3`);
    audio.onended = () => setPlayingMusic(null);
    audio.onerror = () => {
      console.error("Failed to load music sample");
      setPlayingMusic(null);
    };
    
    audio.play().catch(err => {
      console.error("Failed to play music sample:", err);
      setPlayingMusic(null);
    });

    musicAudioRef.current = audio;
    setPlayingMusic(musicId);
  };

  const imageStyles = [
    { id: "cinematic", name: "Cinematic", desc: "Dramatic, film-like visuals" },
    { id: "minimal", name: "Minimal", desc: "Clean, simple aesthetics" },
    { id: "vibrant", name: "Vibrant", desc: "Bold, colorful imagery" },
    { id: "documentary", name: "Documentary", desc: "Realistic, authentic look" },
    { id: "animated", name: "Animated", desc: "Motion graphics style" },
    { id: "artistic", name: "Artistic", desc: "Creative, expressive visuals" },
  ];

  const aspectRatios = [
    { id: "16:9", name: "16:9", desc: "Landscape (YouTube)" },
    { id: "9:16", name: "9:16", desc: "Portrait (TikTok/Reels)" },
    { id: "1:1", name: "1:1", desc: "Square (Instagram)" },
  ];

  const voiceStyles = [
    { id: "professional", name: "Professional", desc: "Clear, authoritative tone" },
    { id: "energetic", name: "Energetic", desc: "High energy, exciting" },
    { id: "calm", name: "Calm", desc: "Soothing, relaxed delivery" },
    { id: "dramatic", name: "Dramatic", desc: "Intense, emotional" },
    { id: "casual", name: "Casual", desc: "Friendly, conversational" },
    { id: "authoritative", name: "Authoritative", desc: "Confident, commanding" },
  ];

  const musicOptions = [
    { id: "upbeat", name: "Upbeat", desc: "Positive, energetic music" },
    { id: "ambient", name: "Ambient", desc: "Atmospheric background" },
    { id: "epic", name: "Epic", desc: "Grand, cinematic sound" },
    { id: "chill", name: "Chill", desc: "Relaxed, laid-back vibes" },
    { id: "corporate", name: "Corporate", desc: "Professional background" },
    { id: "none", name: "No Music", desc: "Silent background" },
  ];

  const captionStyles = [
    { id: "modern", name: "Modern", preview: "Bold sans-serif" },
    { id: "classic", name: "Classic", preview: "Traditional serif" },
    { id: "minimal", name: "Minimal", preview: "Clean, simple" },
    { id: "bold", name: "Bold", preview: "Heavy, impactful" },
  ];

  const positions = [
    { id: "top", name: "Top", icon: "⬆️" },
    { id: "center", name: "Center", icon: "◼️" },
    { id: "bottom", name: "Bottom", icon: "⬇️" },
  ];

  const sizes = [
    { id: "small", name: "Small" },
    { id: "medium", name: "Medium" },
    { id: "large", name: "Large" },
  ];

  return (
    <div className="w-full space-y-8">
      {/* Aspect Ratio Selection */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white drop-shadow">Aspect Ratio</h3>
        <div className="grid grid-cols-3 gap-3">
          {aspectRatios.map((ratio) => (
            <button
              key={ratio.id}
              onClick={() => setStyles({ ...styles, aspectRatio: ratio.id as any })}
              className={`
                card-enhanced p-4 rounded-xl text-left transition-all relative overflow-hidden
                ${styles.aspectRatio === ratio.id 
                  ? "ring-2 ring-cyan-400 shadow-xl shadow-cyan-400/30" 
                  : "hover:shadow-xl hover:ring-1 hover:ring-white/50"}
              `}
            >
              {styles.aspectRatio === ratio.id && (
                <div className="absolute top-2 right-2">
                  <svg className="w-5 h-5 text-cyan-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
              <div className="font-semibold text-gray-900 mb-1">{ratio.name}</div>
              <div className="text-sm text-gray-600">{ratio.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Image Style */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white drop-shadow">Image Style</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {imageStyles.map((style) => (
            <button
              key={style.id}
              onClick={() => setStyles({ ...styles, imageStyle: style.id as any })}
              className={`
                card-enhanced p-4 rounded-xl text-left transition-all relative overflow-hidden
                ${styles.imageStyle === style.id 
                  ? "ring-2 ring-cyan-400 shadow-xl shadow-cyan-400/30" 
                  : "hover:shadow-xl hover:ring-1 hover:ring-white/50"}
              `}
            >
              {styles.imageStyle === style.id && (
                <div className="absolute top-2 right-2">
                  <svg className="w-5 h-5 text-cyan-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
              <div className="font-semibold text-gray-900 mb-1">{style.name}</div>
              <div className="text-sm text-gray-600">{style.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Voiceover Style */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white drop-shadow">Voiceover Style</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {voiceStyles.map((style) => (
            <div
              key={style.id}
              className={`
                card-enhanced p-4 rounded-xl transition-all relative overflow-hidden
                ${styles.voiceoverStyle === style.id 
                  ? "ring-2 ring-cyan-400 shadow-xl shadow-cyan-400/30" 
                  : "hover:shadow-xl hover:ring-1 hover:ring-white/50"}
              `}
            >
              <div className="flex items-start justify-between gap-3">
                <button
                  onClick={() => setStyles({ ...styles, voiceoverStyle: style.id as any })}
                  className="flex-1 text-left"
                >
                  {styles.voiceoverStyle === style.id && (
                    <div className="absolute top-2 right-2">
                      <svg className="w-5 h-5 text-cyan-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                  <div className="font-semibold text-gray-900 mb-1">{style.name}</div>
                  <div className="text-sm text-gray-600">{style.desc}</div>
                </button>
                <button
                  onClick={() => handleVoicePreview(style.id)}
                  className="flex-shrink-0 p-2 rounded-lg bg-gray-900 hover:bg-gray-800 text-white transition-colors"
                  aria-label={playingVoice === style.id ? "Pause preview" : "Play preview"}
                >
                  {playingVoice === style.id ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Background Music */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white drop-shadow">Background Music</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {musicOptions.map((option) => (
            <div
              key={option.id}
              className={`
                card-enhanced p-4 rounded-xl transition-all relative overflow-hidden
                ${styles.music === option.id 
                  ? "ring-2 ring-cyan-400 shadow-xl shadow-cyan-400/30" 
                  : "hover:shadow-xl hover:ring-1 hover:ring-white/50"}
              `}
            >
              <div className="flex items-start justify-between gap-3">
                <button
                  onClick={() => setStyles({ ...styles, music: option.id as any })}
                  className="flex-1 text-left"
                >
                  {styles.music === option.id && (
                    <div className="absolute top-2 right-2">
                      <svg className="w-5 h-5 text-cyan-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                  <div className="font-semibold text-gray-900 mb-1">{option.name}</div>
                  <div className="text-sm text-gray-600">{option.desc}</div>
                </button>
                {option.id !== "none" && (
                  <button
                    onClick={() => handleMusicPreview(option.id)}
                    className="flex-shrink-0 p-2 rounded-lg bg-gray-900 hover:bg-gray-800 text-white transition-colors"
                    aria-label={playingMusic === option.id ? "Pause preview" : "Play preview"}
                  >
                    {playingMusic === option.id ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Caption Settings */}
      <div className="card-enhanced rounded-xl p-6 space-y-6">
        <h3 className="text-lg font-bold text-gray-900">Caption Settings</h3>
        
        {/* Caption Style */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-gray-900">Style</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {captionStyles.map((style) => (
              <button
                key={style.id}
                onClick={() => setStyles({ ...styles, captionStyle: style.id as any })}
                className={`
                  p-3 rounded-lg border-2 transition-all relative overflow-hidden
                  ${styles.captionStyle === style.id 
                    ? "border-cyan-400 bg-cyan-50 shadow-lg shadow-cyan-400/30" 
                    : "border-gray-300 bg-white hover:border-cyan-300"}
                `}
              >
                {styles.captionStyle === style.id && (
                  <div className="absolute top-1 right-1">
                    <svg className="w-4 h-4 text-cyan-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
                <div className="font-semibold text-gray-900 text-sm mb-1">{style.name}</div>
                <div className="text-xs text-gray-600">{style.preview}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Position */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-gray-900">Position</label>
          <div className="grid grid-cols-3 gap-3">
            {positions.map((pos) => (
              <button
                key={pos.id}
                onClick={() => setStyles({ ...styles, captionPosition: pos.id as any })}
                className={`
                  p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 relative overflow-hidden
                  ${styles.captionPosition === pos.id 
                    ? "border-cyan-400 bg-cyan-50 shadow-lg shadow-cyan-400/30" 
                    : "border-gray-300 bg-white hover:border-cyan-300"}
                `}
              >
                {styles.captionPosition === pos.id && (
                  <div className="absolute top-1 right-1">
                    <svg className="w-4 h-4 text-cyan-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
                <span className="text-2xl">{pos.icon}</span>
                <span className="text-sm font-semibold text-gray-900">{pos.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Size */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-gray-900">Size</label>
          <div className="grid grid-cols-3 gap-3">
            {sizes.map((size) => (
              <button
                key={size.id}
                onClick={() => setStyles({ ...styles, captionSize: size.id as any })}
                className={`
                  p-4 rounded-lg border-2 transition-all relative overflow-hidden
                  ${styles.captionSize === size.id 
                    ? "border-cyan-400 bg-cyan-50 shadow-lg shadow-cyan-400/30" 
                    : "border-gray-300 bg-white hover:border-cyan-300"}
                `}
              >
                {styles.captionSize === size.id && (
                  <div className="absolute top-1 right-1">
                    <svg className="w-4 h-4 text-cyan-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
                <span className="text-sm font-semibold text-gray-900">{size.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4">
        <Button
          variant="outline"
          onClick={onBack}
          className="btn-secondary flex-1 py-6 text-base"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </Button>
        <Button
          onClick={() => onConfirm(styles)}
          className="btn-primary flex-1 py-6 text-base"
        >
          Continue to Review
          <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Button>
      </div>
    </div>
  );
}