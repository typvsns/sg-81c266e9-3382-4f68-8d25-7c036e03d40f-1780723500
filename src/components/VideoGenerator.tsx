import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Video, Download, RefreshCw, CheckCircle2 } from "lucide-react";
import { VideoProject } from "@/types";

interface VideoGeneratorProps {
  progress: number;
  status: VideoProject["status"];
  outputUrl?: string;
  onReset: () => void;
}

export function VideoGenerator({ progress, status, outputUrl, onReset }: VideoGeneratorProps) {
  const [displayProgress, setDisplayProgress] = useState(0);

  useEffect(() => {
    if (progress > displayProgress) {
      const interval = setInterval(() => {
        setDisplayProgress((prev) => {
          if (prev >= progress) {
            clearInterval(interval);
            return progress;
          }
          return prev + 1;
        });
      }, 50);
      return () => clearInterval(interval);
    }
  }, [progress, displayProgress]);

  const statusConfig = {
    analyzing: {
      color: "bg-blue-500/20 text-blue-400 border-blue-500/50",
      label: "Analyzing",
    },
    editing: {
      color: "bg-purple-500/20 text-purple-400 border-purple-500/50",
      label: "Editing",
    },
    generating: {
      color: "bg-blue-500/20 text-blue-400 border-blue-500/50",
      label: "Generating",
    },
    completed: {
      color: "bg-green-500/20 text-green-400 border-green-500/50",
      label: "Complete",
    },
    error: {
      color: "bg-red-500/20 text-red-400 border-red-500/50",
      label: "Error",
    },
  };

  const currentStatus = statusConfig[status];
  const isProcessing = ["analyzing", "editing", "generating"].includes(status);

  return (
    <Card className="p-8 bg-gradient-to-br from-purple-950/20 to-cyan-950/20 border-purple-500/20">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Video className="w-6 h-6 text-cyan-400" />
            <h3 className="text-xl font-bold text-white">Video Generation</h3>
          </div>
          <Badge className={currentStatus.color}>{currentStatus.label}</Badge>
        </div>

        {isProcessing && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Processing your video...</span>
                <span className="text-white font-semibold">{displayProgress}%</span>
              </div>
              <Progress value={displayProgress} className="h-3" />
            </div>

            <div className="bg-black/40 border border-purple-500/30 rounded-lg p-4">
              <div className="space-y-2 text-sm text-gray-400">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${displayProgress >= 20 ? "bg-green-400" : "bg-gray-600"}`} />
                  <span>Analyzing script structure</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${displayProgress >= 40 ? "bg-green-400" : "bg-gray-600"}`} />
                  <span>Generating visual assets</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${displayProgress >= 60 ? "bg-green-400" : "bg-gray-600"}`} />
                  <span>Creating voiceover</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${displayProgress >= 80 ? "bg-green-400" : "bg-gray-600"}`} />
                  <span>Adding music and captions</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${displayProgress >= 100 ? "bg-green-400" : "bg-gray-600"}`} />
                  <span>Finalizing video</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {status === "completed" && outputUrl && (
          <div className="space-y-4">
            <div className="flex items-center justify-center py-8">
              <CheckCircle2 className="w-16 h-16 text-green-400" />
            </div>
            <div className="text-center space-y-2">
              <h4 className="text-lg font-semibold text-white">Your video is ready!</h4>
              <p className="text-gray-400 text-sm">Download or preview your generated video</p>
            </div>
            <div className="bg-black/40 border border-gray-700 rounded-lg overflow-hidden">
              <video
                src={outputUrl}
                controls
                className="w-full aspect-video"
              />
            </div>
            <div className="flex gap-3">
              <Button
                className="flex-1 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500"
                size="lg"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Video
              </Button>
              <Button
                onClick={onReset}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-800"
                size="lg"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Create Another
              </Button>
            </div>
          </div>
        )}

        {status === "error" && (
          <div className="text-center space-y-4 py-8">
            <div className="text-red-400 text-lg font-semibold">
              Something went wrong during generation
            </div>
            <p className="text-gray-400 text-sm">Please try again or contact support if the issue persists</p>
            <Button
              onClick={onReset}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}