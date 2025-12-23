import { useState, useEffect } from "react";
import Head from "next/head";
import { VideoUrlInput } from "@/components/VideoUrlInput";
import { ScriptEditor } from "@/components/ScriptEditor";
import { StyleCustomizer } from "@/components/StyleCustomizer";
import { ReviewConfirmation } from "@/components/ReviewConfirmation";
import { VideoGenerator } from "@/components/VideoGenerator";
import type { VideoProject, StyleOptions, Scene, SceneDescription, ImageStyle, VoiceoverStyle, MusicStyle, CaptionPosition, CaptionSize, CaptionStyle, AspectRatio } from "@/types";
import { analyzeVideo } from "@/services/videoAnalysis";
import { generateVideo, pollGenerationStatus } from "@/services/videoGeneration";
import { createProject, updateProjectStyles } from "@/services/projectService";
import { generateImage } from "@/services/imageGenerationService";
import Link from "next/link";
import { User, FolderOpen, FileText } from "lucide-react";

type Step = "url" | "script" | "style" | "review" | "generate";

export default function Home() {
  const [currentStep, setCurrentStep] = useState<Step>("url");
  const [project, setProject] = useState<VideoProject | null>(null);
  const [editedScript, setEditedScript] = useState("");
  const [editedScenes, setEditedScenes] = useState<Scene[]>([]);
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<AspectRatio>("9:16");
  const [selectedStyles, setSelectedStyles] = useState<StyleOptions>({
    imageStyle: "cinematic",
    voiceoverStyle: "professional",
    music: "ambient",
    captionStyle: "modern",
    captionPosition: "bottom",
    captionSize: "medium",
    aspectRatio: "9:16",
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [pollInterval, setPollInterval] = useState<NodeJS.Timeout | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Set<Step>>(new Set(["url"]));

  useEffect(() => {
    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [pollInterval]);

  const handleUrlSubmit = async (url: string, platform: "youtube" | "instagram" | "tiktok", aspectRatio: AspectRatio) => {
    setIsAnalyzing(true);
    setSelectedAspectRatio(aspectRatio);
    setSelectedStyles(prev => ({ ...prev, aspectRatio }));
    
    try {
      const newProject = await createProject(url, platform);
      setProject(newProject);

      const analysis = await analyzeVideo({
        projectId: newProject.id,
        url,
        platform,
      });

      // Map SceneDescription to Scene format
      const mappedScenes: Scene[] = (analysis.scenes || []).map((sceneDesc: SceneDescription, index: number) => ({
        id: `scene-${index + 1}-${Date.now()}`,
        description: sceneDesc.visualDescription,
        duration: sceneDesc.duration,
        movement: sceneDesc.cameraAngle || "Smooth cinematic movement",
        imageUrl: undefined,
      }));

      setProject(prev => prev ? {
        ...prev,
        original_script: analysis.originalScript,
        generated_script: analysis.generatedScript,
        scenes: analysis.scenes,
        video_title: analysis.metadata?.title,
        video_description: analysis.metadata?.description,
        video_duration: analysis.metadata?.duration,
        video_thumbnail: analysis.metadata?.thumbnail,
        aspect_ratio: aspectRatio,
      } : null);

      setEditedScript(analysis.generatedScript);
      setEditedScenes(mappedScenes);

      // Generate images for all scenes automatically with selected aspect ratio
      await generateImagesForScenes(mappedScenes, aspectRatio);

      setCompletedSteps(prev => new Set([...prev, "script"]));
      setCurrentStep("script");
    } catch (error) {
      console.error("Analysis error:", error);
      alert("Failed to analyze video. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const generateImagesForScenes = async (scenes: Scene[], aspectRatio: AspectRatio) => {
    const updatedScenes = [...scenes];
    
    for (let i = 0; i < updatedScenes.length; i++) {
      try {
        const imageUrl = await generateImage({
          prompt: updatedScenes[i].description,
          aspectRatio,
        });
        
        updatedScenes[i] = {
          ...updatedScenes[i],
          imageUrl,
        };
        
        setEditedScenes([...updatedScenes]);
      } catch (error) {
        console.error(`Failed to generate image for scene ${i + 1}:`, error);
      }
    }
  };

  const handleScriptConfirm = (script: string, scenes: Scene[]) => {
    setEditedScript(script);
    setEditedScenes(scenes);
    if (project) {
      setProject({ ...project, generated_script: script });
      setCompletedSteps(prev => new Set([...prev, "style"]));
      setCurrentStep("style");
    }
  };

  const handleStyleConfirm = async (styles: StyleOptions) => {
    if (!project) return;

    try {
      // Keep the aspect ratio that was selected upfront
      const stylesWithAspectRatio = { ...styles, aspectRatio: selectedAspectRatio };
      await updateProjectStyles(project.id, stylesWithAspectRatio);
      setSelectedStyles(stylesWithAspectRatio);
      
      setProject(prev => prev ? {
        ...prev,
        image_style: styles.imageStyle,
        voiceover_style: styles.voiceoverStyle,
        music_style: styles.music,
        caption_style: styles.captionStyle,
        caption_position: styles.captionPosition,
        caption_size: styles.captionSize,
        aspect_ratio: selectedAspectRatio,
      } : null);

      setCompletedSteps(prev => new Set([...prev, "review"]));
      setCurrentStep("review");
    } catch (error) {
      console.error("Error saving styles:", error);
      alert("Failed to save styles. Please try again.");
    }
  };

  const handleGenerateVideo = async () => {
    if (!project || !editedScript) return;

    setIsGenerating(true);
    setCompletedSteps(prev => new Set([...prev, "generate"]));
    setCurrentStep("generate");

    try {
      const result = await generateVideo(
        project.id,
        editedScript,
        editedScenes,
        selectedStyles
      );
      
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
    setEditedScript("");
    setEditedScenes([]);
    setSelectedAspectRatio("9:16");
    setCurrentStep("url");
    setCompletedSteps(new Set(["url"]));
    if (pollInterval) {
      clearInterval(pollInterval);
      setPollInterval(null);
    }
  };

  const handleStepClick = (step: Step) => {
    if (completedSteps.has(step)) {
      setCurrentStep(step);
    }
  };

  const isStepClickable = (step: Step): boolean => {
    return completedSteps.has(step);
  };

  const steps: Step[] = ["url", "script", "style", "review", "generate"];

  return (
    <>
      <Head>
        <title>ClipPost - AI Video Transformation Platform</title>
        <meta name="description" content="Transform any video into engaging content with AI" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-[#39077e] to-[#6a0aef]">
        {/* Header */}
        <header className="border-b border-gray-300 shadow" style={{ backgroundColor: "#bbbbbb" }}>
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">ClipPost</h1>
            <div className="flex items-center gap-4">
              <button className="flex items-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg transition-colors">
                <FileText size={20} />
                <span>Projects</span>
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg transition-colors">
                <User size={20} />
                <span>Profile</span>
              </button>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-12">
          {/* Hero Section */}
          <div className="text-center mb-12 animate-fade-in">
            <h2 className="text-5xl md:text-6xl font-bold text-white mb-4 font-['Outfit'] drop-shadow-2xl">
              Transform Videos with AI
            </h2>
            <p className="text-xl text-white/90 max-w-2xl mx-auto font-['JetBrains_Mono'] drop-shadow-lg">
              Paste a video URL, get AI-generated scripts with scene breakdowns, and create stunning new content
            </p>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center justify-center mb-12 gap-2">
            {steps.map((step, index) => {
              const isCompleted = completedSteps.has(step);
              const isCurrent = currentStep === step;
              const isClickable = isStepClickable(step);
              
              return (
                <div key={step} className="flex items-center">
                  <button
                    onClick={() => handleStepClick(step)}
                    disabled={!isClickable}
                    className={`
                      w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 shadow-lg
                      ${isCurrent
                        ? "bg-cyan-400 text-white scale-110 shadow-cyan-400/50"
                        : isCompleted
                        ? "bg-white text-purple-700 hover:scale-105 cursor-pointer"
                        : "bg-white/30 text-white/60 cursor-not-allowed"}
                    `}
                  >
                    {index + 1}
                  </button>
                  {index < steps.length - 1 && (
                    <div
                      className={`w-12 h-1 transition-all duration-300 ${
                        steps.indexOf(currentStep) > index
                          ? "bg-white"
                          : "bg-white/30"
                      }`}
                    />
                  )}
                </div>
              );
            })}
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
                  generatedScript={editedScript}
                  scenes={editedScenes}
                  aspectRatio={selectedAspectRatio}
                  onScriptChange={setEditedScript}
                  onScenesChange={setEditedScenes}
                  onNext={() => handleScriptConfirm(editedScript, editedScenes)}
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

            {currentStep === "review" && project && (
              <div className="animate-slide-in">
                <ReviewConfirmation
                  project={project}
                  script={editedScript}
                  scenes={editedScenes}
                  styles={selectedStyles}
                  onGenerate={handleGenerateVideo}
                  onBack={() => setCurrentStep("style")}
                />
              </div>
            )}

            {currentStep === "generate" && project && (
              <div className="animate-slide-in">
                <VideoGenerator
                  projectId={project.id}
                  onComplete={() => {
                    // Handle completion logic if needed
                  }}
                  onStartOver={handleCreateAnother}
                />
              </div>
            )}
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-gray-300 py-8 mt-16 shadow-inner" style={{ backgroundColor: "#bbbbbb" }}>
          <div className="container mx-auto px-4 text-center text-gray-700">
            <p>&copy; {new Date().getFullYear()} ClipPost. All rights reserved.</p>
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
        .aspect-ratio-btn {
          background: rgba(255, 255, 255, 0.9);
          border: 2px solid rgba(255, 255, 255, 0.3);
          transition: all 0.3s ease;
        }
        .aspect-ratio-btn:hover {
          background: rgba(255, 255, 255, 1);
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
        }
        .aspect-ratio-btn.selected {
          background: white;
          border-color: #22d3ee;
          box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.3);
        }
        .platform-btn {
          background: rgba(255, 255, 255, 0.9);
          border: 2px solid rgba(255, 255, 255, 0.3);
          transition: all 0.3s ease;
        }
        .platform-btn:hover {
          background: rgba(255, 255, 255, 1);
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
        }
        .platform-btn.selected {
          background: white;
          border-color: #22d3ee;
          box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.3);
        }
        .input-enhanced {
          background: rgba(255, 255, 255, 0.95);
          border: 2px solid rgba(255, 255, 255, 0.5);
          transition: all 0.3s ease;
        }
        .input-enhanced:focus {
          outline: none;
          border-color: #22d3ee;
          box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.3);
        }
        .btn-primary {
          background: linear-gradient(135deg, #22d3ee 0%, #06b6d4 100%);
          border: none;
          color: white;
          font-weight: 600;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(34, 211, 238, 0.4);
        }
        .btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(34, 211, 238, 0.5);
        }
        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>
    </>
  );
}