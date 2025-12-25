import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Edit,
  FileEdit,
  Type
} from "lucide-react";
import type { Scene, StyleOptions, AspectRatio } from "@/types";

interface VideoPreviewProps {
  scenes: Scene[];
  styles: StyleOptions;
  aspectRatio: AspectRatio;
  voiceoverUrl?: string;
  musicUrl?: string;
  onEditScript: () => void;
  onEditVoiceMusic: () => void;
  onEditCaptions: () => void;
  onGenerateFinal: () => void;
  onBack: () => void;
}

export default function VideoPreview({
  scenes,
  styles,
  aspectRatio,
  voiceoverUrl,
  musicUrl,
  onEditScript,
  onEditVoiceMusic,
  onEditCaptions,
  onGenerateFinal,
  onBack,
}: VideoPreviewProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  
  const videoContainerRef = useRef<HTMLDivElement>(null);
  const voiceoverAudioRef = useRef<HTMLAudioElement | null>(null);
  const musicAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Calculate total duration from scenes
    const totalDuration = scenes.reduce((acc, scene) => acc + scene.duration, 0);
    setDuration(totalDuration);

    // Initialize audio elements
    if (voiceoverUrl) {
      voiceoverAudioRef.current = new Audio(voiceoverUrl);
      voiceoverAudioRef.current.volume = volume / 100;
    }
    if (musicUrl && styles.music !== "none") {
      musicAudioRef.current = new Audio(musicUrl);
      musicAudioRef.current.volume = (volume / 100) * 0.3; // Music at 30% of voice volume
      musicAudioRef.current.loop = true;
    }

    return () => {
      voiceoverAudioRef.current?.pause();
      musicAudioRef.current?.pause();
    };
  }, [scenes, voiceoverUrl, musicUrl, volume, styles.music]);

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        if (prev >= duration) {
          setIsPlaying(false);
          setCurrentTime(0);
          setCurrentSceneIndex(0);
          voiceoverAudioRef.current?.pause();
          musicAudioRef.current?.pause();
          return 0;
        }

        // Update current scene index
        let accumulated = 0;
        for (let i = 0; i < scenes.length; i++) {
          accumulated += scenes[i].duration;
          if (prev + 0.1 < accumulated) {
            setCurrentSceneIndex(i);
            break;
          }
        }

        return prev + 0.1;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, duration, scenes]);

  const handlePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
      voiceoverAudioRef.current?.pause();
      musicAudioRef.current?.pause();
    } else {
      setIsPlaying(true);
      voiceoverAudioRef.current?.play();
      musicAudioRef.current?.play();
    }
  };

  const handleSeek = (value: number[]) => {
    const newTime = value[0];
    setCurrentTime(newTime);
    
    if (voiceoverAudioRef.current) {
      voiceoverAudioRef.current.currentTime = newTime;
    }
    
    // Find which scene we're in
    let accumulated = 0;
    for (let i = 0; i < scenes.length; i++) {
      accumulated += scenes[i].duration;
      if (newTime < accumulated) {
        setCurrentSceneIndex(i);
        break;
      }
    }
  };

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0];
    setVolume(newVolume);
    setIsMuted(false);
    
    if (voiceoverAudioRef.current) {
      voiceoverAudioRef.current.volume = newVolume / 100;
    }
    if (musicAudioRef.current) {
      musicAudioRef.current.volume = (newVolume / 100) * 0.3;
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (voiceoverAudioRef.current) {
      voiceoverAudioRef.current.muted = !isMuted;
    }
    if (musicAudioRef.current) {
      musicAudioRef.current.muted = !isMuted;
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      videoContainerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getAspectRatioClass = () => {
    switch (aspectRatio) {
      case "9:16":
        return "aspect-[9/16]";
      case "16:9":
        return "aspect-video";
      case "1:1":
        return "aspect-square";
      case "4:5":
        return "aspect-[4/5]";
      case "4:3":
        return "aspect-[4/3]";
      default:
        return "aspect-video";
    }
  };

  const currentScene = scenes[currentSceneIndex];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
          Video Preview
        </h2>
        <p className="text-gray-300 mt-2">
          Preview your video before final generation
        </p>
      </div>

      {/* Video Player */}
      <Card className="bg-white/5 backdrop-blur-sm border-white/10 overflow-hidden">
        <div 
          ref={videoContainerRef}
          className="relative bg-black"
        >
          {/* Video Display Area */}
          <div className={`relative mx-auto ${getAspectRatioClass()} max-w-3xl bg-gradient-to-br from-purple-900/20 to-cyan-900/20`}>
            {currentScene && (
              <>
                {/* Scene Image/Video */}
                {currentScene.videoUrl ? (
                  <video
                    src={currentScene.videoUrl}
                    className="w-full h-full object-cover"
                    muted
                    loop
                    autoPlay
                  />
                ) : currentScene.imageUrl ? (
                  <img
                    src={currentScene.imageUrl}
                    alt={`Scene ${currentSceneIndex + 1}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center w-full h-full bg-gradient-to-br from-purple-500/20 to-cyan-500/20">
                    <div className="text-center text-white/60">
                      <p className="text-xl">Scene {currentSceneIndex + 1}</p>
                      <p className="text-sm">Image not generated</p>
                    </div>
                  </div>
                )}

                {/* Captions Overlay */}
                {currentScene.narration && styles.captionSettings && (
                  <div
                    className={`absolute inset-x-0 px-4 py-2 ${
                      styles.captionSettings.position === "top"
                        ? "top-4"
                        : styles.captionSettings.position === "center"
                        ? "top-1/2 -translate-y-1/2"
                        : "bottom-4"
                    }`}
                  >
                    <p
                      className="text-center"
                      style={{
                        fontFamily: styles.captionSettings.fontStyle === "clean-sans" ? "'Inter', sans-serif" :
                                   styles.captionSettings.fontStyle === "bold-impact" ? "'Impact', sans-serif" :
                                   styles.captionSettings.fontStyle === "classic-serif" ? "'Georgia', serif" :
                                   styles.captionSettings.fontStyle === "handwritten" ? "'Caveat', cursive" :
                                   styles.captionSettings.fontStyle === "comic" ? "'Comic Neue', cursive" :
                                   styles.captionSettings.fontStyle === "typewriter" ? "'Courier New', monospace" :
                                   styles.captionSettings.fontStyle === "script" ? "'Dancing Script', cursive" :
                                   "'Nunito', sans-serif",
                        fontSize: `${styles.captionSettings.fontSize}px`,
                        fontWeight: styles.captionSettings.fontWeight === "light" ? 300 :
                                   styles.captionSettings.fontWeight === "regular" ? 400 :
                                   styles.captionSettings.fontWeight === "medium" ? 500 :
                                   styles.captionSettings.fontWeight === "bold" ? 700 : 900,
                        color: styles.captionSettings.fontColor,
                        textShadow: styles.captionSettings.textShadow.enabled
                          ? `${styles.captionSettings.textShadow.offset}px ${styles.captionSettings.textShadow.offset}px ${styles.captionSettings.textShadow.blur}px ${styles.captionSettings.textShadow.color}`
                          : "none",
                        WebkitTextStroke: styles.captionSettings.stroke.enabled
                          ? `${styles.captionSettings.stroke.width}px ${styles.captionSettings.stroke.color}`
                          : "none",
                      }}
                    >
                      {currentScene.narration}
                    </p>
                  </div>
                )}

                {/* Scene Counter */}
                <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-sm px-3 py-1 rounded-full">
                  <p className="text-white text-sm">
                    Scene {currentSceneIndex + 1} of {scenes.length}
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Video Controls */}
          <div className="bg-black/90 backdrop-blur-sm p-4 space-y-3">
            {/* Progress Bar */}
            <div className="space-y-1">
              <Slider
                value={[currentTime]}
                onValueChange={handleSeek}
                max={duration}
                step={0.1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Control Buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={handlePlayPause}
                  className="text-white hover:bg-white/20"
                >
                  {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                </Button>

                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={toggleMute}
                    className="text-white hover:bg-white/20"
                  >
                    {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                  </Button>
                  <Slider
                    value={[volume]}
                    onValueChange={handleVolumeChange}
                    max={100}
                    step={1}
                    className="w-24"
                  />
                </div>
              </div>

              <Button
                size="icon"
                variant="ghost"
                onClick={toggleFullscreen}
                className="text-white hover:bg-white/20"
              >
                <Maximize className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Edit Options */}
      <Card className="p-6 bg-white/5 backdrop-blur-sm border-white/10">
        <div className="space-y-4">
          <p className="text-white text-center">
            Not quite right? Go back and edit:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Button
              variant="outline"
              onClick={onEditScript}
              className="bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border-purple-500/30"
            >
              <FileEdit className="w-4 h-4 mr-2" />
              Edit Script & Scenes
            </Button>
            <Button
              variant="outline"
              onClick={onEditVoiceMusic}
              className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border-cyan-500/30"
            >
              <Volume2 className="w-4 h-4 mr-2" />
              Edit Voice & Music
            </Button>
            <Button
              variant="outline"
              onClick={onEditCaptions}
              className="bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 border-pink-500/30"
            >
              <Type className="w-4 h-4 mr-2" />
              Edit Captions
            </Button>
          </div>
        </div>
      </Card>

      {/* Navigation */}
      <div className="flex gap-4 pt-6 border-t border-white/20">
        <Button
          variant="outline"
          onClick={onBack}
          className="flex-1 bg-white/5 hover:bg-white/10 text-white border-white/20"
        >
          ← Back to Customization
        </Button>
        <Button
          onClick={onGenerateFinal}
          className="flex-1 bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600"
        >
          Generate Final Video
        </Button>
      </div>
    </div>
  );
}