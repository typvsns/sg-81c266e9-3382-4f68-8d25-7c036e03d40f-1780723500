import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Smartphone, Monitor, Square, Youtube, Instagram, Music2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { generateImage } from "@/services/imageGenerationService";
import { createProject, updateProjectAnalysis } from "@/services/projectService";
import { analyzeVideo } from "@/services/videoAnalysis";

interface VideoUrlInputProps {
  onAnalysisComplete: (data: any) => void;
}

type Platform = "youtube" | "instagram" | "tiktok";
type AspectRatio = "9:16" | "16:9" | "1:1";

interface AnalysisProgress {
  stage: "analyzing" | "script" | "scenes" | "images" | "complete";
  message: string;
  progress: number;
}

export function VideoUrlInput({ onAnalysisComplete }: VideoUrlInputProps) {
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState<Platform>("youtube");
  const [aspectRatio, setAspectRatio] = useState<"9:16" | "16:9" | "1:1">("9:16");
  const [imageStyle, setImageStyle] = useState<string>("cinematic");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState<AnalysisProgress>({
    stage: "analyzing",
    message: "Initializing...",
    progress: 0
  });
  const [error, setError] = useState("");

  const detectPlatform = (url: string): Platform => {
    if (url.includes("youtube.com") || url.includes("youtu.be")) {
      return "youtube";
    } else if (url.includes("instagram.com")) {
      return "instagram";
    } else if (url.includes("tiktok.com")) {
      return "tiktok";
    }
    return platform;
  };

  const handleUrlChange = (value: string) => {
    setUrl(value);
    setError("");
    const detectedPlatform = detectPlatform(value);
    setPlatform(detectedPlatform);
  };

  const handleAnalyze = async () => {
    if (!url.trim()) {
      setError("Please enter a video URL");
      return;
    }

    setIsAnalyzing(true);
    setError("");

    try {
      // Create project in database first
      const project = await createProject(url, platform);

      // Stage 1: Analyzing Video (0-25%)
      setAnalysisProgress({
        stage: "analyzing",
        message: "Fetching video and extracting audio...",
        progress: 10
      });

      // Stage 2: Transcribing Audio (25-40%)
      setAnalysisProgress({
        stage: "analyzing",
        message: "Converting speech to text with AI...",
        progress: 25
      });

      // Use the proper video analysis service that handles audio extraction
      const analysisData = await analyzeVideo({
        projectId: project.id,
        url,
        platform
      });

      setAnalysisProgress({
        stage: "script",
        message: "Transcription complete! Generating enhanced script...",
        progress: 40
      });

      // Stage 3: AI Script Enhancement (40-50%)
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setAnalysisProgress({
        stage: "script",
        message: "Script generated successfully!",
        progress: 50
      });

      // Stage 4: Generating Scenes (50-75%)
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setAnalysisProgress({
        stage: "scenes",
        message: "Breaking down script into scenes...",
        progress: 60
      });

      await new Promise((resolve) => setTimeout(resolve, 1500));
      setAnalysisProgress({
        stage: "scenes",
        message: "Analyzing scene transitions...",
        progress: 75
      });

      // Stage 5: Generating Images (75-100%)
      setAnalysisProgress({
        stage: "images",
        message: "Generating scene images...",
        progress: 76
      });

      const scenes = analysisData.scenes || [];
      const scenesWithImages = [];

      // Generate images in parallel with progress updates
      let completedImages = 0;
      const totalScenes = scenes.length;

      // Create an array of promises for image generation
      const imagePromises = scenes.map(async (scene: any, index: number) => {
        try {
          // Add a small delay for stagger effect to avoid rate limits
          await new Promise((resolve) => setTimeout(resolve, index * 500));

          const { imageUrl } = await generateImage({
            prompt: scene.visualDescription,
            aspectRatio
          });

          completedImages++;
          const currentProgress = 76 + Math.floor(completedImages / totalScenes * 20);

          setAnalysisProgress((prev) => ({
            ...prev,
            stage: "images",
            message: `Generating image ${completedImages} of ${totalScenes}...`,
            progress: Math.min(currentProgress, 95)
          }));

          return { ...scene, imageUrl };
        } catch (error) {
          console.error(`Failed to generate image for scene ${index + 1}:`, error);
          completedImages++;
          return scene; // Return scene without image on failure
        }
      });

      const processedScenes = await Promise.all(imagePromises);

      setAnalysisProgress({
        stage: "images",
        message: "Finalizing visual assets...",
        progress: 98
      });

      // Update project in database with analysis results
      await updateProjectAnalysis(
        project.id,
        analysisData.originalScript || "",
        analysisData.generatedScript || "",
        { scenes: processedScenes, aspectRatio }
      );

      // Complete
      await new Promise((resolve) => setTimeout(resolve, 500));
      setAnalysisProgress({
        stage: "complete",
        message: "Analysis complete!",
        progress: 100
      });

      // Wait a moment before transitioning
      await new Promise((resolve) => setTimeout(resolve, 800));

      onAnalysisComplete({
        originalScript: analysisData.originalScript,
        generatedScript: analysisData.generatedScript,
        projectId: project.id,
        scenes: processedScenes,
        videoUrl: url,
        platform,
        aspectRatio,
        imageStyle
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze video");
      setIsAnalyzing(false);
      console.error("Analysis error:", err);
    }
  };

  const getProgressColor = () => {
    switch (analysisProgress.stage) {
      case "analyzing":
        return "bg-blue-500";
      case "script":
        return "bg-purple-500";
      case "scenes":
        return "bg-cyan-500";
      case "images":
        return "bg-green-500";
      case "complete":
        return "bg-emerald-500";
      default:
        return "bg-purple-500";
    }
  };

  const getStageIcon = () => {
    switch (analysisProgress.stage) {
      case "analyzing":
        return "🎬";
      case "script":
        return "📝";
      case "scenes":
        return "🎞️";
      case "images":
        return "🖼️";
      case "complete":
        return "✅";
      default:
        return "⏳";
    }
  };

  return (
    <div className="space-y-8">
      {!isAnalyzing ?
      <>
          {/* Platform Selection */}
          <div className="space-y-4">
            <Label className="text-lg font-semibold">Select Platform</Label>
            <div className="grid grid-cols-3 gap-4">
              <Button
              variant={platform === "youtube" ? "default" : "outline"}
              className={`h-24 flex flex-col gap-2 ${
              platform === "youtube" ?
              "bg-red-600 hover:bg-red-700" :
              "hover:bg-red-50"}`
              }
              onClick={() => setPlatform("youtube")}>

                <Youtube className="w-8 h-8" />
                <span className="text-sm font-medium">YouTube</span>
              </Button>

              <Button
              variant={platform === "instagram" ? "default" : "outline"}
              className={`h-24 flex flex-col gap-2 ${
              platform === "instagram" ?
              "bg-gradient-to-br from-purple-600 via-pink-600 to-orange-600 hover:opacity-90" :
              "hover:bg-pink-50"}`
              }
              onClick={() => setPlatform("instagram")}>

                <Instagram className="w-8 h-8" />
                <span className="text-sm font-medium">Instagram</span>
              </Button>

              <Button
              variant={platform === "tiktok" ? "default" : "outline"}
              className={`h-24 flex flex-col gap-2 ${
              platform === "tiktok" ?
              "bg-black hover:bg-gray-800" :
              "hover:bg-gray-50"}`
              }
              onClick={() => setPlatform("tiktok")}>

                <Music2 className="w-8 h-8" />
                <span className="text-sm font-medium">TikTok</span>
              </Button>
            </div>
          </div>

          {/* Video URL Input */}
          <div className="space-y-4">
            <Label htmlFor="video-url" className="text-lg font-semibold">
              Video URL
            </Label>
            <Input
            id="video-url"
            type="url"
            placeholder="Paste your video URL here..."
            value={url}
            onChange={(e) => handleUrlChange(e.target.value)}
            className="h-12 text-base" />

            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>

          {/* Aspect Ratio Selection */}
          <div className="space-y-4">
            <Label className="text-lg font-semibold">Output Dimensions</Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
              variant={aspectRatio === "9:16" ? "default" : "outline"}
              className="h-32 flex flex-col gap-3"
              onClick={() => setAspectRatio("9:16")}>

                <Smartphone className="w-12 h-12 text-purple-900" />
                <div className="text-center">
                  <div className="font-semibold text-base">Vertical</div>
                  <div className="text-sm text-muted-foreground">9:16 (Stories)</div>
                </div>
              </Button>

              <Button
              variant={aspectRatio === "16:9" ? "default" : "outline"}
              className="h-32 flex flex-col gap-3"
              onClick={() => setAspectRatio("16:9")}>

                <Monitor className="w-12 h-12 text-purple-900" />
                <div className="text-center">
                  <div className="font-semibold text-base">Horizontal</div>
                  <div className="text-sm text-muted-foreground">16:9 (YouTube)</div>
                </div>
              </Button>

              <Button
              variant={aspectRatio === "1:1" ? "default" : "outline"}
              className="h-32 flex flex-col gap-3"
              onClick={() => setAspectRatio("1:1")}>

                <Square className="w-12 h-12 text-purple-900" />
                <div className="text-center">
                  <div className="font-semibold text-base">Square</div>
                  <div className="text-sm text-muted-foreground">1:1 (Feed)</div>
                </div>
              </Button>
            </div>
          </div>

          {/* Image Style Selection */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-white">
              Visual Aesthetic for Generated Scenes
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {[
                { value: "cinematic", label: "Cinematic", desc: "Film-like, dramatic" },
                { value: "minimal", label: "Minimal", desc: "Clean, simple" },
                { value: "vibrant", label: "Vibrant", desc: "Bold, colorful" },
                { value: "documentary", label: "Documentary", desc: "Realistic, authentic" },
                { value: "animated", label: "Animated", desc: "Illustrated, stylized" },
                { value: "artistic", label: "Artistic", desc: "Creative, abstract" },
              ].map((style) => (
                <button
                  key={style.value}
                  onClick={() => setImageStyle(style.value)}
                  className={`p-4 rounded-lg border-2 transition-all text-left ${
                    imageStyle === style.value
                      ? "border-cyan-400 bg-cyan-400/10"
                      : "border-white/20 bg-white/5 hover:border-white/40"
                  }`}
                >
                  <div className="font-medium text-white">{style.label}</div>
                  <div className="text-xs text-white/60 mt-1">{style.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Analyze Button */}
          <Button
          onClick={handleAnalyze}
          className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
          disabled={!url.trim() || isAnalyzing}>

            Analyze Video
          </Button>
        </> : (

      /* Analysis Progress */
      <Card className="p-8 space-y-6 bg-gradient-to-br from-slate-50 to-white border-2">
          <div className="text-center space-y-4">
            <div className="text-6xl animate-pulse">{getStageIcon()}</div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-cyan-600 bg-clip-text text-transparent">
              {analysisProgress.message}
            </h3>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-black">
                {analysisProgress.message}
              </span>
              <span className="text-sm text-black">
                {analysisProgress.progress}%
              </span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
              className="h-full bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${analysisProgress.progress}%` }} />

            </div>
            <p className="text-xs text-gray-600 italic">
              Stage: {analysisProgress.stage}
            </p>
          </div>

          {/* Stage Indicators */}
          <div className="grid grid-cols-4 gap-2 pt-4">
            <div
            className={`p-3 rounded-lg text-center transition-all ${
            ["analyzing", "script", "scenes", "images", "complete"].includes(
              analysisProgress.stage
            ) ?
            "bg-blue-100 border-2 border-blue-500" :
            "bg-gray-100"}`
            }>

              <div className="text-2xl mb-1">🎬</div>
              <div className="text-xs font-medium" style={{ color: "#000000" }}>Analyzing</div>
            </div>

            <div
            className={`p-3 rounded-lg text-center transition-all ${
            ["script", "scenes", "images", "complete"].includes(
              analysisProgress.stage
            ) ?
            "bg-purple-100 border-2 border-purple-500" :
            "bg-gray-100"}`
            }>

              <div className="text-2xl mb-1">📝</div>
              <div className="text-xs font-medium" style={{ color: "#000000" }}>Analyzing</div>
            </div>

            <div
            className={`p-3 rounded-lg text-center transition-all ${
            ["scenes", "images", "complete"].includes(analysisProgress.stage) ?
            "bg-cyan-100 border-2 border-cyan-500" :
            "bg-gray-100"}`
            }>

              <div className="text-2xl mb-1">🎞️</div>
              <div className="text-xs font-medium" style={{ color: "#000000" }}>Script</div>
            </div>

            <div
            className={`p-3 rounded-lg text-center transition-all ${
            ["images", "complete"].includes(analysisProgress.stage) ?
            "bg-green-100 border-2 border-green-500" :
            "bg-gray-100"}`
            }>

              <div className="text-2xl mb-1">🖼️</div>
              <div className="text-xs font-medium" style={{ color: "#000000" }}>Scenes</div>
            </div>
          </div>
        </Card>)
      }
    </div>);

}