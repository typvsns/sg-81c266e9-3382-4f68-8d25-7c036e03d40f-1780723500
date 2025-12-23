import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { StyleOptions } from "@/types";

interface StyleCustomizerProps {
  onGenerate: (styles: StyleOptions) => void;
  onBack: () => void;
}

export function StyleCustomizer({ onGenerate, onBack }: StyleCustomizerProps) {
  const [styles, setStyles] = useState<StyleOptions>({
    imageStyle: "cinematic",
    voiceoverStyle: "professional",
    music: "upbeat",
    captionStyle: "modern",
    captionPosition: "bottom",
    captionSize: "medium",
    aspectRatio: "9:16",
  });

  const imageStyles = [
    { id: "cinematic", name: "Cinematic", desc: "Dramatic, film-like visuals" },
    { id: "minimal", name: "Minimal", desc: "Clean, simple aesthetics" },
    { id: "vibrant", name: "Vibrant", desc: "Bold, colorful imagery" },
    { id: "documentary", name: "Documentary", desc: "Realistic, authentic look" },
    { id: "animated", name: "Animated", desc: "Motion graphics style" },
    { id: "artistic", name: "Artistic", desc: "Creative, expressive visuals" },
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

  const aspectRatios = [
    { id: "16:9", name: "16:9", desc: "YouTube Landscape", platform: "YouTube" },
    { id: "9:16", name: "9:16", desc: "TikTok / Instagram Reels", platform: "TikTok/IG" },
    { id: "1:1", name: "1:1", desc: "Instagram Feed Square", platform: "Instagram" },
    { id: "4:5", name: "4:5", desc: "Instagram Feed Portrait", platform: "Instagram" },
    { id: "4:3", name: "4:3", desc: "Classic / Facebook", platform: "Classic" },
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
        <h3 className="text-lg font-bold text-white">Aspect Ratio</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {aspectRatios.map((ratio) => (
            <button
              key={ratio.id}
              onClick={() => setStyles({ ...styles, aspectRatio: ratio.id as any })}
              className={`
                card-enhanced p-4 rounded-xl text-left transition-all relative overflow-hidden
                ${styles.aspectRatio === ratio.id 
                  ? "ring-2 ring-cyan-400 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 shadow-lg shadow-cyan-500/25" 
                  : "hover:bg-[#2d2240] hover:ring-1 hover:ring-purple-400/50"}
              `}
            >
              {styles.aspectRatio === ratio.id && (
                <div className="absolute top-2 right-2">
                  <svg className="w-5 h-5 text-cyan-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
              <div className="font-bold text-white text-xl mb-1">{ratio.name}</div>
              <div className="text-sm text-gray-300 mb-1">{ratio.desc}</div>
              <div className="text-xs text-cyan-300 font-semibold">{ratio.platform}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Image Style */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white">Image Style</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {imageStyles.map((style) => (
            <button
              key={style.id}
              onClick={() => setStyles({ ...styles, imageStyle: style.id as any })}
              className={`
                card-enhanced p-4 rounded-xl text-left transition-all relative overflow-hidden
                ${styles.imageStyle === style.id 
                  ? "ring-2 ring-cyan-400 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 shadow-lg shadow-cyan-500/25" 
                  : "hover:bg-[#2d2240] hover:ring-1 hover:ring-purple-400/50"}
              `}
            >
              {styles.imageStyle === style.id && (
                <div className="absolute top-2 right-2">
                  <svg className="w-5 h-5 text-cyan-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
              <div className="font-semibold text-white mb-1">{style.name}</div>
              <div className="text-sm text-gray-400">{style.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Voiceover Style */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white">Voiceover Style</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {voiceStyles.map((style) => (
            <button
              key={style.id}
              onClick={() => setStyles({ ...styles, voiceoverStyle: style.id as any })}
              className={`
                card-enhanced p-4 rounded-xl text-left transition-all relative overflow-hidden
                ${styles.voiceoverStyle === style.id 
                  ? "ring-2 ring-cyan-400 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 shadow-lg shadow-cyan-500/25" 
                  : "hover:bg-[#2d2240] hover:ring-1 hover:ring-purple-400/50"}
              `}
            >
              {styles.voiceoverStyle === style.id && (
                <div className="absolute top-2 right-2">
                  <svg className="w-5 h-5 text-cyan-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
              <div className="font-semibold text-white mb-1">{style.name}</div>
              <div className="text-sm text-gray-400">{style.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Background Music */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white">Background Music</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {musicOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => setStyles({ ...styles, music: option.id as any })}
              className={`
                card-enhanced p-4 rounded-xl text-left transition-all relative overflow-hidden
                ${styles.music === option.id 
                  ? "ring-2 ring-cyan-400 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 shadow-lg shadow-cyan-500/25" 
                  : "hover:bg-[#2d2240] hover:ring-1 hover:ring-purple-400/50"}
              `}
            >
              {styles.music === option.id && (
                <div className="absolute top-2 right-2">
                  <svg className="w-5 h-5 text-cyan-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
              <div className="font-semibold text-white mb-1">{option.name}</div>
              <div className="text-sm text-gray-400">{option.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Caption Settings */}
      <div className="card-enhanced rounded-xl p-6 space-y-6">
        <h3 className="text-lg font-bold text-white">Caption Settings</h3>
        
        {/* Caption Style */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-white">Style</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {captionStyles.map((style) => (
              <button
                key={style.id}
                onClick={() => setStyles({ ...styles, captionStyle: style.id as any })}
                className={`
                  p-3 rounded-lg border-2 transition-all relative overflow-hidden
                  ${styles.captionStyle === style.id 
                    ? "border-cyan-400 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 shadow-lg shadow-cyan-500/25" 
                    : "border-purple-700/40 bg-[#2a1f3f] hover:border-purple-500/60"}
                `}
              >
                {styles.captionStyle === style.id && (
                  <div className="absolute top-1 right-1">
                    <svg className="w-4 h-4 text-cyan-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
                <div className="font-semibold text-white text-sm mb-1">{style.name}</div>
                <div className="text-xs text-gray-400">{style.preview}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Position */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-white">Position</label>
          <div className="grid grid-cols-3 gap-3">
            {positions.map((pos) => (
              <button
                key={pos.id}
                onClick={() => setStyles({ ...styles, captionPosition: pos.id as any })}
                className={`
                  p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 relative overflow-hidden
                  ${styles.captionPosition === pos.id 
                    ? "border-cyan-400 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 shadow-lg shadow-cyan-500/25" 
                    : "border-purple-700/40 bg-[#2a1f3f] hover:border-purple-500/60"}
                `}
              >
                {styles.captionPosition === pos.id && (
                  <div className="absolute top-1 right-1">
                    <svg className="w-4 h-4 text-cyan-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
                <span className="text-2xl">{pos.icon}</span>
                <span className="text-sm font-semibold text-white">{pos.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Size */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-white">Size</label>
          <div className="grid grid-cols-3 gap-3">
            {sizes.map((size) => (
              <button
                key={size.id}
                onClick={() => setStyles({ ...styles, captionSize: size.id as any })}
                className={`
                  p-4 rounded-lg border-2 transition-all relative overflow-hidden
                  ${styles.captionSize === size.id 
                    ? "border-cyan-400 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 shadow-lg shadow-cyan-500/25" 
                    : "border-purple-700/40 bg-[#2a1f3f] hover:border-purple-500/60"}
                `}
              >
                {styles.captionSize === size.id && (
                  <div className="absolute top-1 right-1">
                    <svg className="w-4 h-4 text-cyan-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
                <span className="text-sm font-semibold text-white">{size.name}</span>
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
          onClick={() => onGenerate(styles)}
          className="btn-primary flex-1 py-6 text-base"
        >
          Generate Video
          <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </Button>
      </div>
    </div>
  );
}