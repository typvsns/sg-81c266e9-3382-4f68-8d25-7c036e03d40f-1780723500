import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Download, FileVideo, FolderOpen, Home } from "lucide-react";
import type { VideoGenerationProgress, VideoExportSpecs } from "@/types";

interface VideoGeneratorProps {
  projectId: string;
  onStartNew: () => void;
  onViewProjects: () => void;
  onComplete?: (url: string) => void;
}

const GENERATION_STEPS = [
  "Applying still image motion",
  "Combining scenes",
  "Adding transitions",
  "Overlaying voiceover",
  "Mixing background music",
  "Burning in captions",
  "Encoding at 1080p",
  "Optimizing for export",
];

export default function VideoGenerator({
  projectId,
  onStartNew,
  onViewProjects,
  onComplete,
}: VideoGeneratorProps) {
  const router = useRouter();
  const [generationStatus, setGenerationStatus] = useState<VideoGenerationProgress>({
    status: "processing",
    progress: 0,
    currentStep: GENERATION_STEPS[0],
  });
  const [videoSpecs, setVideoSpecs] = useState<VideoExportSpecs | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    pollGenerationStatus();
  }, [projectId]);

  const pollGenerationStatus = async () => {
    try {
      const response = await fetch(`/api/generate-video/status?projectId=${projectId}`);
      const data = await response.json();

      if (data.status === "completed") {
        setGenerationStatus({
          status: "completed",
          progress: 100,
          currentStep: "Complete!",
          videoUrl: data.videoUrl,
        });
        setVideoSpecs({
          resolution: "1080p",
          aspectRatio: data.aspectRatio || "16:9",
          format: "mp4",
          fileSize: data.fileSize,
          duration: data.duration,
        });
        if (data.videoUrl && onComplete) {
            onComplete(data.videoUrl);
        }
      } else if (data.status === "failed") {
        setGenerationStatus({
          status: "failed",
          progress: 0,
          currentStep: "Generation failed",
          error: data.error,
        });
      } else {
        setGenerationStatus({
          status: "processing",
          progress: data.progress || 0,
          currentStep: GENERATION_STEPS[Math.floor((data.progress || 0) / 12.5)] || GENERATION_STEPS[0],
          estimatedTimeRemaining: data.estimatedTime,
        });
        // Poll again in 2 seconds
        setTimeout(pollGenerationStatus, 2000);
      }
    } catch (error) {
      console.error("Error polling generation status:", error);
      setGenerationStatus({
        status: "failed",
        progress: 0,
        currentStep: "Error checking status",
        error: "Failed to check generation status",
      });
    }
  };

  const handleDownload = async () => {
    if (!generationStatus.videoUrl) return;

    setIsDownloading(true);
    try {
      const response = await fetch(generationStatus.videoUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `revidify-video-${projectId}.mp4`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Error downloading video:", error);
      alert("Failed to download video. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  const formatFileSize = (bytes?: string) => {
    if (!bytes) return "Unknown";
    const mb = parseFloat(bytes) / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  const formatDuration = (seconds?: string) => {
    if (!seconds) return "Unknown";
    const mins = Math.floor(parseFloat(seconds) / 60);
    const secs = Math.floor(parseFloat(seconds) % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
          {generationStatus.status === "completed" ? "Your Video is Ready!" : "Generating Your Video"}
        </h2>
        <p className="text-gray-300 mt-2">
          {generationStatus.status === "completed"
            ? "Download your transformed video"
            : "Please wait while we create your masterpiece"}
        </p>
      </div>

      {/* Generation Progress */}
      {generationStatus.status === "processing" && (
        <Card className="p-8 bg-white/5 backdrop-blur-sm border-white/10">
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between text-sm text-gray-300">
                <span>Generating Your Video</span>
                <span className="font-semibold">{generationStatus.progress}%</span>
              </div>
              <Progress value={generationStatus.progress} className="h-3" />
            </div>

            <div className="text-center space-y-2">
              <p className="text-white font-medium">{generationStatus.currentStep}</p>
              {generationStatus.estimatedTimeRemaining && (
                <p className="text-sm text-gray-400">
                  Estimated time remaining: {Math.ceil(generationStatus.estimatedTimeRemaining / 60)} minutes
                </p>
              )}
            </div>

            {/* Processing Steps */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4">
              {GENERATION_STEPS.map((step, index) => {
                const stepProgress = (index / GENERATION_STEPS.length) * 100;
                const isComplete = generationStatus.progress > stepProgress;
                const isCurrent = generationStatus.currentStep === step;

                return (
                  <div
                    key={index}
                    className={`p-3 rounded-lg text-sm text-center transition-colors ${
                      isComplete
                        ? "bg-gradient-to-br from-purple-500/30 to-cyan-500/30 text-white"
                        : isCurrent
                        ? "bg-white/10 text-white border border-cyan-500/50"
                        : "bg-white/5 text-gray-400"
                    }`}
                  >
                    {step}
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      )}

      {/* Generation Failed */}
      {generationStatus.status === "failed" && (
        <Card className="p-8 bg-red-500/10 backdrop-blur-sm border-red-500/30">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-red-500/20 flex items-center justify-center">
              <FileVideo className="w-8 h-8 text-red-400" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-white mb-2">Generation Failed</h3>
              <p className="text-gray-300">{generationStatus.error || "An error occurred during video generation"}</p>
            </div>
            <Button
              onClick={() => router.push(`/?project=${projectId}`)}
              className="bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600"
            >
              Try Again
            </Button>
          </div>
        </Card>
      )}

      {/* Video Ready */}
      {generationStatus.status === "completed" && generationStatus.videoUrl && (
        <>
          <Card className="p-6 bg-white/5 backdrop-blur-sm border-white/10">
            <div className="space-y-6">
              {/* Success Message */}
              <div className="text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center mb-4">
                  <FileVideo className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">✓ Your video is ready!</h3>
              </div>

              {/* Video Player */}
              <div className="relative bg-black rounded-lg overflow-hidden">
                <video
                  src={generationStatus.videoUrl}
                  controls
                  className="w-full"
                  style={{ maxHeight: "600px" }}
                />
              </div>

              {/* Download Button */}
              <div className="space-y-3">
                <Button
                  onClick={handleDownload}
                  disabled={isDownloading}
                  className="w-full bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 text-lg py-6"
                >
                  <Download className="w-5 h-5 mr-2" />
                  {isDownloading ? "Downloading..." : "Download Video (1080p MP4)"}
                </Button>

                {videoSpecs && (
                  <div className="flex justify-center gap-4 text-sm text-gray-400">
                    <span>File size: {formatFileSize(videoSpecs.fileSize)}</span>
                    <span>•</span>
                    <span>Duration: {formatDuration(videoSpecs.duration)}</span>
                    <span>•</span>
                    <span>Resolution: {videoSpecs.resolution}</span>
                    <span>•</span>
                    <span>Format: {videoSpecs.format.toUpperCase()}</span>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* What's Next */}
          <Card className="p-6 bg-white/5 backdrop-blur-sm border-white/10">
            <div className="space-y-4">
              <p className="text-white text-center font-medium">What's next?</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Button
                  onClick={onStartNew}
                  variant="outline"
                  className="bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border-purple-500/30 py-6"
                >
                  <Home className="w-5 h-5 mr-2" />
                  Start New Project
                </Button>
                <Button
                  onClick={onViewProjects}
                  variant="outline"
                  className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border-cyan-500/30 py-6"
                >
                  <FolderOpen className="w-5 h-5 mr-2" />
                  View My Projects
                </Button>
              </div>
            </div>
          </Card>
        </>
      )}

      {/* Output Specifications */}
      <Card className="p-6 bg-white/5 backdrop-blur-sm border-white/10">
        <div>
          <h4 className="text-white font-semibold mb-3">Output Specifications</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-gray-400">Resolution</p>
              <p className="text-white font-medium">1080p</p>
            </div>
            <div>
              <p className="text-gray-400">Format</p>
              <p className="text-white font-medium">MP4 (H.264)</p>
            </div>
            <div>
              <p className="text-gray-400">Audio</p>
              <p className="text-white font-medium">AAC</p>
            </div>
            <div>
              <p className="text-gray-400">Aspect Ratio</p>
              <p className="text-white font-medium">{videoSpecs?.aspectRatio || "As selected"}</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}