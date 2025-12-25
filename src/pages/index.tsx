import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { VideoUrlInput } from "@/components/VideoUrlInput";
import { HookScriptSelector } from "@/components/HookScriptSelector";
import { ScriptEditor } from "@/components/ScriptEditor";
import StyleCustomizer from "@/components/StyleCustomizer";
import { ReviewConfirmation } from "@/components/ReviewConfirmation";
import { VideoGenerator } from "@/components/VideoGenerator";
import type { VideoProject, StyleOptions, Scene, AspectRatio, VideoAnalysisResult, HookScriptSelection } from "@/types";
import { updateProjectStyles, updateProjectScript } from "@/services/projectService";
import Image from "next/image";

type Step = "url" | "hook-script" | "script" | "style" | "review" | "generate";

const STEPS: Step[] = ["url", "hook-script", "script", "style", "review", "generate"];

export default function Home() {
  const [currentStep, setCurrentStep] = useState<Step>("url");
  const [project, setProject] = useState<VideoProject | null>(null);
  const [analysisResult, setAnalysisResult] = useState<VideoAnalysisResult | null>(null);
  const [editedScript, setEditedScript] = useState("");
  const [editedScenes, setEditedScenes] = useState<Scene[]>([]);
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<AspectRatio>("9:16");
  const [selectedStyles, setSelectedStyles] = useState<StyleOptions>({
    theme: "system",
    imageStyle: "cinematic",
    voiceoverStyle: "professional",
    voiceId: "alloy",
    music: "ambient",
    transitionSpeed: 1.0,
    musicVolume: 50,
    captionStyle: "modern",
    captionPosition: "bottom",
    captionSize: "medium",
    aspectRatio: "9:16"
  });
  const [pollInterval, setPollInterval] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [pollInterval]);

  const getCurrentStepIndex = () => STEPS.indexOf(currentStep);

  const handleAnalysisComplete = async (data: VideoAnalysisResult) => {
    setAnalysisResult(data);
    setSelectedAspectRatio(data.aspectRatio);
    setCurrentStep("hook-script");
  };

  const handleHookScriptConfirm = async (selection: HookScriptSelection) => {
    if (!analysisResult) return;

    const combinedScript = `${selection.hook}\n\n${selection.script}`;
    
    const mockScenes: Scene[] = [
      {
        id: "scene-1",
        description: "Opening scene based on hook",
        duration: 3,
        movement: "Dynamic camera movement",
        narration: selection.hook,
      },
      {
        id: "scene-2", 
        description: "Main content scene",
        duration: 5,
        movement: "Smooth pan",
        narration: selection.script.slice(0, 100),
      },
    ];

    setEditedScript(combinedScript);
    setEditedScenes(mockScenes);

    const projectData: VideoProject = {
      id: analysisResult.projectId,
      url: analysisResult.videoUrl,
      platform: analysisResult.platform,
      status: "analyzed",
      original_script: analysisResult.originalScript || analysisResult.transcript,
      generated_script: combinedScript,
      scenes: mockScenes,
      aspect_ratio: analysisResult.aspectRatio,
      image_style: analysisResult.imageStyle,
      created_at: new Date().toISOString()
    };

    setProject(projectData);
    setCurrentStep("script");
  };

  const handleScriptConfirm = async (script: string, scenes: Scene[]) => {
    setEditedScript(script);
    setEditedScenes(scenes);
    if (project) {
      try {
        await updateProjectScript(project.id, script);
        setProject({ ...project, generated_script: script });
        setCurrentStep("style");
      } catch (error) {
        console.error("Failed to update script:", error);
      }
    }
  };

  const handleStyleConfirm = async (styles: StyleOptions) => {
    if (!project) return;

    try {
      const stylesWithAspectRatio = { ...styles, aspectRatio: selectedAspectRatio };
      await updateProjectStyles(project.id, stylesWithAspectRatio);
      setSelectedStyles(stylesWithAspectRatio);

      setProject((prev) => prev ? {
        ...prev,
        image_style: styles.imageStyle,
        voiceover_style: styles.voiceoverStyle,
        music_style: styles.music,
        caption_style: styles.captionStyle,
        caption_position: styles.captionPosition,
        caption_size: styles.captionSize,
        aspect_ratio: selectedAspectRatio
      } : null);

      setCurrentStep("review");
    } catch (error) {
      console.error("Error saving styles:", error);
      alert("Failed to save styles. Please try again.");
    }
  };

  const handleGenerateVideo = async () => {
    if (!project) return;

    setCurrentStep("generate");
  };

  const handleCreateAnother = () => {
    setProject(null);
    setEditedScript("");
    setEditedScenes([]);
    setSelectedAspectRatio("9:16");
    setCurrentStep("url");
    if (pollInterval) {
      clearInterval(pollInterval);
      setPollInterval(null);
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case "url":
        return <VideoUrlInput onAnalysisComplete={handleAnalysisComplete} />;
      case "hook-script":
        if (!analysisResult) return null;
        return (
          <HookScriptSelector
            platform={analysisResult.platform}
            aspectRatio={analysisResult.aspectRatio}
            imageStyle={analysisResult.imageStyle as any}
            videoType={analysisResult.videoType || "fun-facts"}
            videoTone={analysisResult.videoTone || "friendly"}
            targetDuration={analysisResult.targetDuration || 60}
            originalScript={analysisResult.originalScript || analysisResult.transcript || ""}
            hookOptions={analysisResult.hookOptions || []}
            scriptOptions={analysisResult.scriptOptions || []}
            onConfirm={handleHookScriptConfirm}
            onBack={() => setCurrentStep("url")}
          />
        );
      case "script":
        return (
          <ScriptEditor
            script={editedScript}
            scenes={editedScenes}
            onConfirm={handleScriptConfirm}
            onBack={() => setCurrentStep("hook-script")}
            originalScript={project?.original_script}
            aspectRatio={selectedAspectRatio}
            projectId={project?.id}
          />
        );
      case "style":
        return (
          <StyleCustomizer
            initialStyles={selectedStyles}
            onConfirm={handleStyleConfirm}
            onBack={() => setCurrentStep("script")}
          />
        );
      case "review":
        if (!project) return null;
        return (
          <ReviewConfirmation
            project={project}
            script={editedScript}
            scenes={editedScenes}
            styles={selectedStyles}
            onConfirm={handleGenerateVideo}
            onBack={() => setCurrentStep("style")}
          />
        );
      case "generate":
        if (!project) return null;
        return (
          <VideoGenerator
            projectId={project.id}
            script={editedScript}
            scenes={editedScenes}
            styles={selectedStyles}
            onComplete={() => {}}
            onCreateAnother={handleCreateAnother}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <div className="min-h-screen pb-24" style={{ backgroundImage: "linear-gradient(135deg, #481286 0%, #000000 100%)", backgroundColor: "transparent" }}>
        {/* Header */}
        <header className="border-b border-white/20 bg-white/10 backdrop-blur-md sticky top-0 z-20" style={{ backgroundColor: "#171717" }}>
          <div className="container mx-auto px-4 py-4 flex items-center justify-between" style={{ backgroundColor: "#171717" }}>
            <Link href="/" className="flex items-center space-x-2">
              <Image src="/revidifylogov2.png" alt="Revidify" width={120} height={32} className="h-8 w-auto" priority />
            </Link>
            <div className="flex gap-2">
              <Link href="/projects">
                <Button variant="ghost" className="text-white hover:bg-white/10" style={{ color: "#ffffff" }}>
                  My Projects
                </Button>
              </Link>
              <Link href="/profile">
                <Button variant="ghost" className="text-white hover:bg-white/10" style={{ color: "#ffffff" }}>
                  Profile
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Hero Section */}
            <div className="container mx-auto px-4 pt-5 pb-0">
              <div className="text-center space-y-6 max-w-4xl mx-auto">
                <Image
                  src="/revidifylogov2.png"
                  alt="Revidify Logo"
                  width={400}
                  height={400}
                  className="mx-auto"
                  priority
                />
                <p className="text-[36px] text-neutral-400 font-light">
                  Paste. Remix. Post!
                </p>
              </div>
            </div>

            {/* Step Indicator */}
            <div className="flex items-center justify-center gap-4">
              {[1, 2, 3, 4].map((stepNum) => {
                const currentIndex = getCurrentStepIndex();

                let isActive = false;
                let isCompleted = false;

                if (stepNum === 1) {
                  isActive = currentIndex === 0;
                  isCompleted = currentIndex > 0;
                } else if (stepNum === 2) {
                  isActive = currentIndex === 1;
                  isCompleted = currentIndex > 1;
                } else if (stepNum === 3) {
                  isActive = currentIndex === 2;
                  isCompleted = currentIndex > 2;
                } else if (stepNum === 4) {
                  isActive = currentIndex >= 3;
                  isCompleted = false;
                }

                return (
                  <div key={stepNum} className="flex items-center gap-2">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all duration-300 ${
                        isActive
                          ? "bg-gradient-to-r from-purple-500 to-cyan-500 text-white scale-110 shadow-lg"
                          : isCompleted
                          ? "bg-green-500 text-white"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {isCompleted ? "✓" : stepNum}
                    </div>
                    {stepNum < 4 && (
                      <div
                        className={`w-12 h-1 rounded transition-all duration-300 ${
                          isCompleted ? "bg-green-500" : "bg-gray-200"
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Content */}
            <div className="transition-all duration-300 ease-in-out">
              {renderCurrentStep()}
            </div>
          </div>
        </div>

        {/* Footer - Anchored at bottom */}
        <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-t border-gray-200 py-4 z-10" style={{ backgroundColor: "#171717", opacity: "1" }}>
          <div className="container mx-auto px-4 text-center text-sm text-gray-600" style={{ backgroundColor: "#00000000" }}>
            © {new Date().getFullYear()} ClipPost. Transform videos with AI.
          </div>
        </footer>
      </div>
    </>
  );
}