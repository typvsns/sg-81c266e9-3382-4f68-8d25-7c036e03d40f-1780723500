import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Download, RefreshCw, CheckCircle2, Film, Wand2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { VideoProject } from "@/types";
import { cn } from "@/lib/utils";

interface VideoGeneratorProps {
  project: VideoProject;
  onGenerate: () => Promise<void>;
  isGenerating: boolean;
  onCreateAnother: () => void;
}

export function VideoGenerator({ project, onGenerate, isGenerating, onCreateAnother }: VideoGeneratorProps) {
  // Initialize progress if project has a job ID
  const [progress, setProgress] = useState(0);
  
  useEffect(() => {
    // If not generating and no output url, start generation
    if (!isGenerating && !project.output_url && !project.generation_job_id) {
      onGenerate();
    }
  }, []); // Run once on mount

  // Simulate progress when generating (since real API might not give % granularly)
  useEffect(() => {
    if (isGenerating && progress < 90) {
      const interval = setInterval(() => {
        setProgress(p => Math.min(p + (100 - p) * 0.1, 90));
      }, 2000);
      return () => clearInterval(interval);
    } else if (project.output_url) {
      setProgress(100);
    }
  }, [isGenerating, project.output_url]);

  const steps = [
    { id: "script", label: "Analyzing script", completed: true },
    { id: "voice", label: "Synthesizing voiceover", completed: progress > 30 },
    { id: "visuals", label: "Generating AI visuals", completed: progress > 60 },
    { id: "render", label: "Final rendering", completed: progress >= 100 },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Card className="bg-black/40 border-white/10 backdrop-blur-md text-white overflow-hidden shadow-2xl">
        <CardContent className="p-12 text-center">
          {!project.output_url ? (
            <div className="space-y-12">
              <div className="space-y-4">
                <div className="relative w-24 h-24 mx-auto">
                  <div className="absolute inset-0 bg-cyan-500/20 rounded-full animate-ping" />
                  <div className="relative bg-black/50 border border-cyan-500/50 rounded-full p-6 flex items-center justify-center">
                    <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
                  </div>
                </div>
                <h2 className="text-3xl font-bold font-['Outfit']">Creating Your Video</h2>
                <p className="text-purple-200 text-lg">Our AI is working its magic...</p>
              </div>

              <div className="max-w-lg mx-auto space-y-2">
                <Progress value={progress} className="h-2 bg-white/10" indicatorClassName="bg-gradient-to-r from-purple-500 to-cyan-400" />
                <div className="flex justify-between text-xs text-white/40 font-mono">
                  <span>START</span>
                  <span>{Math.round(progress)}%</span>
                  <span>COMPLETE</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
                {steps.map((step, i) => (
                  <div 
                    key={step.id} 
                    className={cn(
                      "p-4 rounded-xl border transition-all duration-500",
                      step.completed 
                        ? "bg-green-500/10 border-green-500/30 text-green-200" 
                        : i === 0 || steps[i-1]?.completed
                          ? "bg-white/10 border-white/20 text-white animate-pulse"
                          : "bg-white/5 border-white/5 text-white/30"
                    )}
                  >
                    <div className="mb-2">
                      {step.completed ? (
                        <CheckCircle2 className="w-6 h-6 mx-auto text-green-400" />
                      ) : (
                        <Wand2 className={cn("w-6 h-6 mx-auto", step.completed ? "" : "opacity-50")} />
                      )}
                    </div>
                    <span className="text-sm font-medium">{step.label}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in zoom-in duration-500">
              <div className="w-20 h-20 bg-green-500/20 text-green-400 rounded-full mx-auto flex items-center justify-center border border-green-500/50 shadow-lg shadow-green-500/20">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              
              <div className="space-y-2">
                <h2 className="text-4xl font-bold font-['Outfit'] bg-gradient-to-r from-green-400 to-emerald-500 bg-clip-text text-transparent">
                  Video Ready!
                </h2>
                <p className="text-white/60">Your masterpiece has been generated successfully.</p>
              </div>

              <div className="aspect-video w-full max-w-3xl mx-auto rounded-xl overflow-hidden shadow-2xl border border-white/10 bg-black">
                <video 
                  src={project.output_url} 
                  controls 
                  className="w-full h-full object-contain"
                  autoPlay
                />
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
                <Button 
                  onClick={() => window.open(project.output_url, "_blank")}
                  className="w-full sm:w-auto bg-white text-black hover:bg-gray-200 h-12 px-8 text-lg font-semibold shadow-xl"
                >
                  <Download className="w-5 h-5 mr-2" />
                  Download Video
                </Button>
                <Button 
                  variant="outline" 
                  onClick={onCreateAnother}
                  className="w-full sm:w-auto border-white/20 text-white hover:bg-white/10 h-12 px-8 text-lg"
                >
                  <RefreshCw className="w-5 h-5 mr-2" />
                  Create Another
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}