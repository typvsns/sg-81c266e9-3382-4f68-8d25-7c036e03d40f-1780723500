import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Loader2, Play, Download, RotateCcw, CheckCircle2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface VideoGeneratorProps {
  status: "generating" | "completed" | "error";
  progress: number;
  outputUrl?: string;
  error?: string;
  onReset: () => void;
}

export function VideoGenerator({ 
  status, 
  progress, 
  outputUrl, 
  error,
  onReset 
}: VideoGeneratorProps) {
  const [localProgress, setLocalProgress] = useState(progress);

  // Smooth progress animation
  useEffect(() => {
    setLocalProgress(progress);
  }, [progress]);

  return (
    <Card className="p-8 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm border-2">
      <div className="space-y-8 text-center">
        {status === "generating" && (
          <div className="space-y-6">
            <div className="relative w-32 h-32 mx-auto">
              <div className="absolute inset-0 border-4 border-gray-200 dark:border-gray-700 rounded-full" />
              <div className="absolute inset-0 border-4 border-purple-600 rounded-full border-t-transparent animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-purple-600 animate-pulse" />
              </div>
            </div>
            
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-cyan-600 bg-clip-text text-transparent mb-2">
                Generating Your Video
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                AI is weaving together your script, visuals, and voiceover...
              </p>
            </div>

            <div className="max-w-md mx-auto space-y-2">
              <Progress value={localProgress} className="h-2" />
              <p className="text-sm text-gray-500 font-medium">{localProgress}% Complete</p>
            </div>
          </div>
        )}

        {status === "completed" && outputUrl && (
          <div className="space-y-6 animate-in fade-in zoom-in duration-500">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto text-green-600 dark:text-green-400">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Video Ready!
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Your masterpiece has been successfully created.
              </p>
            </div>

            <div className="aspect-video w-full max-w-2xl mx-auto rounded-xl overflow-hidden shadow-2xl bg-black">
              <video 
                src={outputUrl} 
                controls 
                className="w-full h-full object-contain"
                poster="/og-image.png"
              >
                Your browser does not support the video tag.
              </video>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button 
                asChild
                className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white px-8"
              >
                <a href={outputUrl} download="clippost-video.mp4" target="_blank" rel="noopener noreferrer">
                  <Download className="w-4 h-4 mr-2" />
                  Download Video
                </a>
              </Button>
              <Button variant="outline" onClick={onReset}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Create Another
              </Button>
            </div>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-6">
            <div className="w-20 h-20 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto text-red-600 dark:text-red-400">
              <AlertCircle className="w-10 h-10" />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-2">
                Generation Failed
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                {error || "Something went wrong while generating your video."}
              </p>
            </div>

            <Alert variant="destructive" className="max-w-md mx-auto">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error Details</AlertTitle>
              <AlertDescription>
                Please check your script and settings, then try again.
              </AlertDescription>
            </Alert>

            <Button variant="outline" onClick={onReset} className="mt-4">
              <RotateCcw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}