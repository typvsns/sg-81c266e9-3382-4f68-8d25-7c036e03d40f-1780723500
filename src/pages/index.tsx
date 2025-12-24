import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { VideoUrlInput } from "@/components/VideoUrlInput";
import { ScriptEditor } from "@/components/ScriptEditor";
import { StyleCustomizer } from "@/components/StyleCustomizer";
import { ReviewConfirmation } from "@/components/ReviewConfirmation";
import { VideoGenerator } from "@/components/VideoGenerator";
import type { VideoProject, StyleOptions, Scene, AspectRatio } from "@/types";
import { pollGenerationStatus } from "@/services/videoGeneration";
import { createProject, updateProjectStyles, updateProjectScript } from "@/services/projectService";

type Step = "url" | "script" | "style" | "review" | "generate";

const STEPS: Step[] = ["url", "script", "style", "review", "generate"];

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
    aspectRatio: "9:16"
  });
  const [pollInterval, setPollInterval] = useState<NodeJS.Timeout | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Set<Step>>(new Set(["url"]));

  useEffect(() => {
    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [pollInterval]);

  const getCurrentStepIndex = () => STEPS.indexOf(currentStep);

  const handleAnalysisComplete = async (data: any) => {
    const { videoUrl, platform, aspectRatio, scenes, originalScript, generatedScript, metadata, projectId } = data;

    console.log("🎯 INDEX.TSX - handleAnalysisComplete called");
    console.log("📊 Received data keys:", Object.keys(data));
    console.log("📝 originalScript length:", originalScript?.length || 0);
    console.log("📝 originalScript preview:", originalScript?.substring(0, 100));
    console.log("✨ generatedScript length:", generatedScript?.length || 0);
    console.log("✨ generatedScript preview:", generatedScript?.substring(0, 100));
    console.log("🎬 scenes count:", scenes?.length || 0);

    setSelectedAspectRatio(aspectRatio);
    setSelectedStyles((prev) => ({ ...prev, aspectRatio }));

    // Project is already created in the component, we just need to set state
    // If projectId is passed, we fetch the fresh project data or just construct it
    const mappedScenes: Scene[] = (scenes || []).map((scene: any, index: number) => ({
      id: `scene-${index + 1}-${Date.now()}`,
      description: scene.visualDescription,
      duration: scene.duration,
      movement: scene.cameraAngle || "Smooth cinematic movement",
      imageUrl: scene.imageUrl,
      narration: scene.narration
    }));

    setProject({
      id: projectId,
      url: videoUrl,
      platform,
      status: "analyzed",
      original_script: originalScript,
      generated_script: generatedScript,
      scenes: mappedScenes, // Note: scenes are not stored in DB main columns usually, handled via updateProjectAnalysis
      metadata: {
        ...metadata,
        title: metadata?.title,
        description: metadata?.description,
        duration: metadata?.duration,
        thumbnail: metadata?.thumbnail
      },
      aspect_ratio: aspectRatio,
      created_at: new Date().toISOString()
    } as VideoProject);

    setEditedScript(generatedScript);
    setEditedScenes(mappedScenes);

    setCompletedSteps((prev) => new Set([...prev, "script"]));
    setCurrentStep("script");
  };

  const handleScriptConfirm = async (script: string, scenes: Scene[]) => {
    setEditedScript(script);
    setEditedScenes(scenes);
    if (project) {
      try {
        await updateProjectScript(project.id, script);
        setProject({ ...project, generated_script: script });
        setCompletedSteps((prev) => new Set([...prev, "style"]));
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

      setCompletedSteps((prev) => new Set([...prev, "review"]));
      setCurrentStep("review");
    } catch (error) {
      console.error("Error saving styles:", error);
      alert("Failed to save styles. Please try again.");
    }
  };

  const handleGenerateVideo = async () => {
    if (!project) return;

    setCompletedSteps((prev) => new Set([...prev, "generate"]));
    setCurrentStep("generate");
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

  const renderCurrentStep = () => {
    switch (currentStep) {
      case "url":
        return <VideoUrlInput onAnalysisComplete={handleAnalysisComplete} />;
      case "script":
        return (
          <ScriptEditor
            script={editedScript}
            scenes={editedScenes}
            onConfirm={handleScriptConfirm}
            onBack={() => setCurrentStep("url")}
            originalScript={project?.original_script}
            aspectRatio={selectedAspectRatio}
          />
        );


      case "style":
        return (
          <StyleCustomizer
            initialStyles={selectedStyles}
            onConfirm={handleStyleConfirm}
            onBack={() => setCurrentStep("script")} />);


      case "review":
        return (
          <ReviewConfirmation
            project={project!}
            script={editedScript}
            scenes={editedScenes}
            styles={selectedStyles}
            onConfirm={handleGenerateVideo}
            onBack={() => setCurrentStep("style")} />);


      case "generate":
        return (
          <VideoGenerator
            projectId={project!.id}
            script={editedScript}
            scenes={editedScenes}
            styles={selectedStyles}
            onComplete={() => {}}
            onCreateAnother={handleCreateAnother} />);


      default:
        return null;
    }
  };

  return (
    <>
      <Head>
        <title>ClipPost - AI Video Transformation Platform</title>
        <meta name="description" content="Transform any video into engaging content with AI" />
      </Head>

      <div className="min-h-screen pb-24">
        {/* Header */}
        <header className="border-b border-white/20 bg-white/10 backdrop-blur-md sticky top-0 z-20">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <span className="font-bold text-2xl text-white font-['Outfit']" style={{ color: "#000000" }}>
                ClipPost
              </span>
            </Link>
            <div className="flex gap-2">
              <Link href="/projects">
                <Button variant="ghost" className="text-white hover:bg-white/10" style={{ color: "#000000" }}>
                  My Projects
                </Button>
              </Link>
              <Link href="/profile">
                <Button variant="ghost" className="text-white hover:bg-white/10" style={{ color: "#000000" }}>My Projects

                </Button>
              </Link>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Header */}
            <div className="text-center space-y-4">
              <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-cyan-600 bg-clip-text text-transparent font-['Outfit']" style={{ color: "#ffffff" }}>
                ClipPost
              </h1>
              <p className="text-xl text-gray-600" style={{ color: "#ffffff" }}>ClipPost

              </p>
            </div>

            {/* Step Indicator */}
            <div className="flex items-center justify-center gap-4">
              {[1, 2, 3, 4].map((stepNum) => {
                const currentIndex = getCurrentStepIndex();
                const stepIndex = stepNum - 1; // 0-based index for logic
                // Adjust mapping: 1=url(0), 2=script(1), 3=style(2), 4=review(3)/generate(4)

                let isActive = false;
                let isCompleted = false;

                if (stepNum === 1) {// URL
                  isActive = currentIndex === 0;
                  isCompleted = currentIndex > 0;
                } else if (stepNum === 2) {// Script
                  isActive = currentIndex === 1;
                  isCompleted = currentIndex > 1;
                } else if (stepNum === 3) {// Style
                  isActive = currentIndex === 2;
                  isCompleted = currentIndex > 2;
                } else if (stepNum === 4) {// Review/Generate
                  isActive = currentIndex >= 3;
                  isCompleted = false; // Last step
                }

                return (
                  <div key={stepNum} className="flex items-center gap-2">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all duration-300 ${
                      isActive ?
                      "bg-gradient-to-r from-purple-500 to-cyan-500 text-white scale-110 shadow-lg" :
                      isCompleted ?
                      "bg-green-500 text-white" :
                      "bg-gray-200 text-gray-500"}`
                      }>

                      {isCompleted ? "✓" : stepNum}
                    </div>
                    {stepNum < 4 &&
                    <div
                      className={`w-12 h-1 rounded transition-all duration-300 ${
                      isCompleted ?
                      "bg-green-500" :
                      "bg-gray-200"}`
                      } />

                    }
                  </div>);

              })}
            </div>

            {/* Content */}
            <div className="transition-all duration-300 ease-in-out">
              {renderCurrentStep()}
            </div>
          </div>
        </div>

        {/* Footer - Anchored at bottom */}
        <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-t border-gray-200 py-4 z-10">
          <div className="container mx-auto px-4 text-center text-sm text-gray-600">
            © {new Date().getFullYear()} ClipPost. Transform videos with AI.
          </div>
        </footer>
      </div>
    </>);

}