import { useState, useEffect } from "react";
import Head from "next/head";
import { VideoUrlInput } from "@/components/VideoUrlInput";
import { ScriptEditor } from "@/components/ScriptEditor";
import { StyleCustomizer } from "@/components/StyleCustomizer";
import { VideoGenerator } from "@/components/VideoGenerator";
import type { VideoProject, StyleOptions, ImageStyle, VoiceoverStyle, MusicStyle, CaptionPosition, CaptionSize, CaptionStyle } from "@/types";
import { analyzeVideo } from "@/services/videoAnalysis";
import { generateVideo, pollGenerationStatus } from "@/services/videoGeneration";
import { createProject, updateProjectStyles } from "@/services/projectService";
import Link from "next/link";
import { User, FolderOpen } from "lucide-react";

type Step = "url" | "script" | "style" | "generate";

export default function Home() {
  const [currentStep, setCurrentStep] = useState<Step>("url");
  const [project, setProject] = useState<VideoProject | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [pollInterval, setPollInterval] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [pollInterval]);

  const handleUrlSubmit = async (url: string, platform: "youtube" | "instagram" | "tiktok") => {
    setIsAnalyzing(true);
    try {
      const newProject = await createProject(url, platform);
      setProject(newProject);

      const analysis = await analyzeVideo({
        projectId: newProject.id,
        url,
        platform,
      });

      setProject(prev => prev ? {
        ...prev,
        original_script: analysis.originalScript,
        generated_script: analysis.generatedScript,
        video_title: analysis.metadata?.title,
        video_description: analysis.metadata?.description,
        video_duration: analysis.metadata?.duration,
        video_thumbnail: analysis.metadata?.thumbnail,
      } : null);

      setCurrentStep("script");
    } catch (error) {
      console.error("Analysis error:", error);
      alert("Failed to analyze video. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleScriptConfirm = (editedScript: string) => {
    if (project) {
      setProject({ ...project, generated_script: editedScript });
      setCurrentStep("style");
    }
  };

  const handleStyleConfirm = async (styles: StyleOptions) => {
    if (!project) return;

    try {
      await updateProjectStyles(project.id, styles);
      
      setProject(prev => prev ? {
        ...prev,
        image_style: styles.imageStyle,
        voiceover_style: styles.voiceoverStyle,
        music_style: styles.music,
        caption_style: styles.captionStyle,
        caption_position: styles.captionPosition,
        caption_size: styles.captionSize,
      } : null);

      setCurrentStep("generate");
    } catch (error) {
      console.error("Error saving styles:", error);
      alert("Failed to save styles. Please try again.");
    }
  };

  const handleGenerateVideo = async () => {
    if (!project || !project.generated_script) return;

    setIsGenerating(true);
    try {
      const styles: StyleOptions = {
        imageStyle: (project.image_style as ImageStyle) || "cinematic",
        voiceoverStyle: (project.voiceover_style as VoiceoverStyle) || "professional",
        music: (project.music_style as MusicStyle) || "ambient",
        captionStyle: (project.caption_style as CaptionStyle) || "modern",
        captionPosition: (project.caption_position as CaptionPosition) || "bottom",
        captionSize: (project.caption_size as CaptionSize) || "medium",
      };

      const result = await generateVideo(project.id, project.generated_script, styles);
      
      const taskId = result.taskId;
      setProject(prev => prev ? { ...prev, generation_job_id: taskId } : null);

      const interval = setInterval(async () => {
        try {
          const status = await pollGenerationStatus(taskId);

          if (status.status === "succeeded" && status.videoUrl) {
            clearInterval(interval);
            setPollInterval(null);
            setProject(prev => prev ? { ...prev, output_url: status.videoUrl, status: "completed" } : null);
            setIsGenerating(false);
          } else if (status.status === "failed") {
            clearInterval(interval);
            setPollInterval(null);
            setIsGenerating(false);
            alert("Video generation failed. Please try again.");
          }
        } catch (error) {
          console.error("Polling error:", error);
        }
      }, 5000);

      setPollInterval(interval);
    } catch (error) {
      console.error("Generation error:", error);
      setIsGenerating(false);
      alert("Failed to generate video. Please try again.");
    }
  };

  const handleCreateAnother = () => {
    setProject(null);
    setCurrentStep("url");
    if (pollInterval) {
      clearInterval(pollInterval);
      setPollInterval(null);
    }
  };

  const getStepNumber = (step: Step): number => {
    const steps: Step[] = ["url", "script", "style", "generate"];
    return steps.indexOf(step) + 1;
  };

  return (
    <>
      <Head>
        <title>ClipPost - AI Video Transformation Platform</title>
        <meta name="description" content="Transform any video into engaging content with AI" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-500 to-cyan-400">
        {/* Header */}
        <header className="border-b border-white/10 bg-black/20 backdrop-blur-md">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-cyan-400 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">C</span>
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-300 to-cyan-300 bg-clip-text text-transparent font-['Outfit']">
                ClipPost
              </h1>
            </Link>
            
            <div className="flex items-center gap-2">
              <Link 
                href="/projects"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors backdrop-blur-sm"
              >
                <FolderOpen className="w-5 h-5 text-white" />
              </Link>
              <Link 
                href="/profile"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors backdrop-blur-sm"
              >
                <User className="w-5 h-5 text-white" />
              </Link>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-12">
          {/* Hero Section */}
          <div className="text-center mb-12 animate-fade-in">
            <h2 className="text-5xl md:text-6xl font-bold text-white mb-4 font-['Outfit']">
              Transform Videos with AI
            </h2>
            <p className="text-xl text-purple-100 max-w-2xl mx-auto font-['JetBrains_Mono']">
              Paste a video URL, get AI-generated scripts, and create stunning new content
            </p>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center justify-center mb-12 gap-2">
            {["URL", "Script", "Style", "Generate"].map((label, index) => (
              <div key={label} className="flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                    getStepNumber(currentStep) > index + 1
                      ? "bg-cyan-400 text-purple-900"
                      : getStepNumber(currentStep) === index + 1
                      ? "bg-white text-purple-900 scale-110"
                      : "bg-white/20 text-white/60"
                  }`}
                >
                  {index + 1}
                </div>
                {index < 3 && (
                  <div
                    className={`w-12 h-1 transition-all duration-300 ${
                      getStepNumber(currentStep) > index + 1
                        ? "bg-cyan-400"
                        : "bg-white/20"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Main Content */}
          <div className="max-w-4xl mx-auto">
            {currentStep === "url" && (
              <div className="animate-slide-in">
                <VideoUrlInput onSubmit={handleUrlSubmit} />
              </div>
            )}

            {currentStep === "script" && project && (
              <div className="animate-slide-in">
                <ScriptEditor
                  originalScript={project.original_script || ""}
                  generatedScript={project.generated_script || ""}
                  metadata={{
                    title: project.video_title || "Untitled Project",
                    description: project.video_description || "",
                    thumbnail: project.video_thumbnail || "",
                    platform: project.platform,
                    originalUrl: project.url
                  }}
                  onContinue={handleScriptConfirm}
                  onBack={() => setCurrentStep("url")}
                />
              </div>
            )}

            {currentStep === "style" && (
              <div className="animate-slide-in">
                <StyleCustomizer
                  onGenerate={handleStyleConfirm}
                  onBack={() => setCurrentStep("script")}
                />
              </div>
            )}

            {currentStep === "generate" && project && (
              <div className="animate-slide-in">
                <VideoGenerator
                  projectId={project.id}
                  onComplete={() => {
                    // Handle completion logic if needed, e.g., refreshing project status
                  }}
                  onStartOver={handleCreateAnother}
                />
              </div>
            )}
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-white/10 bg-black/20 backdrop-blur-md mt-20">
          <div className="container mx-auto px-4 py-6 text-center text-purple-100">
            <p className="font-['JetBrains_Mono']">© 2025 ClipPost. AI-Powered Video Transformation.</p>
          </div>
        </footer>
      </div>

      <style jsx global>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slide-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
        .animate-slide-in {
          animation: slide-in 0.5s ease-out;
        }
      `}</style>
    </>
  );
}