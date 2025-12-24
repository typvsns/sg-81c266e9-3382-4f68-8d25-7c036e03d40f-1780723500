import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Download, Loader2, CheckCircle2, XCircle, Sparkles } from "lucide-react";
import type { StyleOptions } from "@/types";

interface VideoGeneratorProps {
  projectId: string;
  script: string;
  scenes: Array<{
    id: string;
    description: string;
    duration: number;
    movement: string;
    narration: string;
    imageUrl?: string;
  }>;
  styles: StyleOptions;
  onComplete: () => void;
  onCreateAnother: () => void;
}

export function VideoGenerator({
  styles,
  onComplete,
  onCreateAnother,
}: VideoGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState("Analyzing script...");
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error] = useState<string | null>(null);

  const simulateGeneration = useCallback(async () => {
    const steps = [
      { text: "Analyzing script with AI...", duration: 2000 },
      { text: "Generating visual assets...", duration: 3000 },
      { text: "Creating voiceover...", duration: 2500 },
      { text: "Adding music and captions...", duration: 2000 },
      { text: "Rendering final video...", duration: 3000 },
      { text: "Processing complete!", duration: 1000 },
    ];

    let currentProgress = 0;
    const progressIncrement = 100 / steps.length;

    for (const step of steps) {
      setCurrentStep(step.text);
      await new Promise((resolve) => setTimeout(resolve, step.duration));
      currentProgress += progressIncrement;
      setProgress(Math.min(currentProgress, 100));
    }

    setIsGenerating(false);
    setVideoUrl("/mock-video.mp4");
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    simulateGeneration();
  }, [simulateGeneration]);

  const handleDownload = () => {
    if (videoUrl) {
      const link = document.createElement("a");
      link.href = videoUrl;
      link.download = "clippost-video.mp4";
      link.click();
    }
  };

  // Map aspect ratio to Tailwind classes
  const getAspectRatioClass = (ratio: string) => {
    switch (ratio) {
      case "16:9":
        return "aspect-video"; // 16:9
      case "9:16":
        return "aspect-[9/16]"; // 9:16 (vertical)
      case "1:1":
        return "aspect-square"; // 1:1
      case "4:3":
        return "aspect-[4/3]"; // 4:3
      case "3:4":
        return "aspect-[3/4]"; // 3:4
      default:
        return "aspect-video";
    }
  };

  if (error) {
    return (
      <div className="w-full max-w-3xl mx-auto">
        <div className="bg-red-500/10 border-2 border-red-500/30 rounded-2xl p-8 text-center backdrop-blur-sm">
          <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-white mb-3">Generation Failed</h3>
          <p className="text-red-200 mb-6">{error}</p>
          <Button
            onClick={onCreateAnother}
            className="bg-white/10 hover:bg-white/20 text-white border-2 border-white/20"
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* Generation Progress */}
      {isGenerating && (
        <div className="bg-white/95 border-2 border-white/50 rounded-2xl p-8 backdrop-blur-sm shadow-2xl">
          <div className="flex items-center justify-center mb-6">
            <Loader2 className="w-12 h-12 text-cyan-500 animate-spin" />
          </div>
          
          <h3 className="text-2xl font-bold text-gray-900 text-center mb-4">
            Generating Your Video
          </h3>
          
          <p className="text-gray-700 text-center mb-6 text-lg">
            {currentStep}
          </p>

          {/* Progress Bar */}
          <div className="space-y-3">
            <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-500 ease-out rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-center text-gray-900 font-bold text-lg">
              {Math.round(progress)}%
            </p>
          </div>

          {/* Generation Steps */}
          <div className="mt-8 space-y-3">
            {[
              "Analyzing script with AI",
              "Generating visual assets",
              "Creating voiceover",
              "Adding music and captions",
              "Rendering final video",
            ].map((step, index) => {
              const stepProgress = (index + 1) * 20;
              const isComplete = progress >= stepProgress;
              const isCurrent = progress < stepProgress && progress >= (index) * 20;
              
              return (
                <div
                  key={step}
                  className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                    isCurrent
                      ? "bg-cyan-50 border-2 border-cyan-400"
                      : isComplete
                      ? "bg-green-50 border-2 border-green-400"
                      : "bg-gray-50 border-2 border-gray-200"
                  }`}
                >
                  {isComplete ? (
                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                  ) : isCurrent ? (
                    <Loader2 className="w-5 h-5 text-cyan-500 animate-spin flex-shrink-0" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-gray-300 flex-shrink-0" />
                  )}
                  <span
                    className={`text-base ${
                      isComplete
                        ? "text-green-700 font-medium"
                        : isCurrent
                        ? "text-cyan-700 font-semibold"
                        : "text-gray-500"
                    }`}
                  >
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Completion & Preview */}
      {!isGenerating && videoUrl && (
        <div className="space-y-6">
          <div className="bg-white/95 border-2 border-white/50 rounded-2xl p-8 backdrop-blur-sm text-center shadow-2xl">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-400 to-cyan-500 rounded-full mb-6 shadow-lg">
              <CheckCircle2 className="w-12 h-12 text-white" />
            </div>
            
            <h3 className="text-3xl font-bold text-gray-900 mb-3">
              Video Generated Successfully!
            </h3>
            <p className="text-gray-700 text-lg mb-8">
              Your video is ready to download and share
            </p>

            {/* Video Preview */}
            <div className="bg-gray-900 rounded-xl overflow-hidden mb-6 border-2 border-gray-200 shadow-lg">
              <div className={`${getAspectRatioClass(styles.aspectRatio)} flex items-center justify-center bg-gradient-to-br from-purple-900/50 to-cyan-900/50`}>
                <Sparkles className="w-24 h-24 text-white/30" />
                <p className="absolute text-white/50 text-lg font-medium">Video Preview</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={handleDownload}
                className="btn-primary text-lg px-8 py-6 rounded-xl shadow-xl"
              >
                <Download className="w-5 h-5 mr-2" />
                Download Video
              </Button>
              
              <Button
                onClick={onCreateAnother}
                variant="outline"
                className="btn-secondary text-lg px-8 py-6 rounded-xl"
              >
                Create Another Video
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}