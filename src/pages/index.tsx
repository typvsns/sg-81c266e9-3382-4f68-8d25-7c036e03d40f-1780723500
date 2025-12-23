import { useState, useEffect } from "react";
import Head from "next/head";
import { VideoUrlInput } from "@/components/VideoUrlInput";
import { ScriptEditor } from "@/components/ScriptEditor";
import { StyleCustomizer } from "@/components/StyleCustomizer";
import { VideoGenerator } from "@/components/VideoGenerator";
import { Button } from "@/components/ui/button";
import { User, FolderOpen } from "lucide-react";
import Link from "next/link";
import { analyzeVideo } from "@/services/videoAnalysis";
import { generateVideo, pollGenerationStatus } from "@/services/videoGeneration";
import { 
  createProject, 
  updateProjectScript, 
  updateProjectStyles,
  getProject 
} from "@/services/projectService";
import type { VideoProject, StyleOptions } from "@/types";
import { useRouter } from "next/router";

type Step = "input" | "script" | "style" | "generate";

export default function Home() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<Step>("input");
  const [projectId, setProjectId] = useState<string | null>(null);
  const [project, setProject] = useState<VideoProject | null>(null);
  
  // Load project from URL if present
  useEffect(() => {
    const loadProject = async () => {
      const { project: projectIdParam } = router.query;
      if (projectIdParam && typeof projectIdParam === "string") {
        try {
          const loadedProject = await getProject(projectIdParam);
          if (loadedProject) {
            setProject(loadedProject);
            setProjectId(loadedProject.id);
            
            // Set appropriate step based on project status
            if (loadedProject.status === "completed" || loadedProject.status === "generating") {
              setCurrentStep("generate");
            } else if (loadedProject.image_style) {
              setCurrentStep("style");
            } else if (loadedProject.generated_script) {
              setCurrentStep("script");
            } else {
              setCurrentStep("input");
            }
          }
        } catch (error) {
          console.error("Failed to load project:", error);
        }
      }
    };

    if (router.isReady) {
      loadProject();
    }
  }, [router.isReady, router.query]);

  const handleVideoSubmit = async (data: { url: string; platform: "youtube" | "instagram" | "tiktok" }) => {
    try {
      // Create project
      const newProject = await createProject(data.url, data.platform);
      setProjectId(newProject.id);
      setProject(newProject);

      // Analyze video
      const analysis = await analyzeVideo({
        url: data.url, 
        platform: data.platform, 
        projectId: newProject.id
      });
      
      setProject(prev => prev ? {
        ...prev,
        original_script: analysis.originalScript,
        generated_script: analysis.generatedScript,
        metadata: analysis.metadata,
        status: "analyzed"
      } : null);

      setCurrentStep("script");
    } catch (error) {
      console.error("Analysis failed:", error);
      throw error;
    }
  };

  const handleScriptChange = async (script: string) => {
    if (!projectId) return;
    
    try {
      await updateProjectScript(projectId, script);
      setProject(prev => prev ? { ...prev, generated_script: script } : null);
    } catch (error) {
      console.error("Failed to update script:", error);
    }
  };

  const handleStyleChange = async (styles: StyleOptions) => {
    if (!projectId) return;
    
    try {
      await updateProjectStyles(projectId, styles);
      setProject(prev => prev ? {
        ...prev,
        image_style: styles.imageStyle,
        voiceover_style: styles.voiceoverStyle,
        music: styles.music,
        caption_style: styles.captionStyle
      } : null);
    } catch (error) {
      console.error("Failed to update styles:", error);
    }
  };

  const handleGenerate = async (styles: StyleOptions) => {
    if (!projectId || !project?.generated_script) return;

    try {
      await handleStyleChange(styles);
      
      // Match signature: projectId, script, styles
      const result = await generateVideo(
        projectId,
        project.generated_script,
        styles
      );

      const taskId = result.taskId;

      setProject(prev => prev ? {
        ...prev,
        generation_job_id: taskId,
        status: "generating"
      } : null);

      // Poll for status
      // We can use a loop or just let the VideoGenerator component handle polling via a hook or prop
      // But based on the existing pattern, let's wait here or update state
      
      const pollInterval = setInterval(async () => {
        try {
          const status = await pollGenerationStatus(taskId);
          
          if (status.status === "success" || status.status === "completed") {
            clearInterval(pollInterval);
            setProject(prev => prev ? {
              ...prev,
              output_url: status.videoUrl,
              status: "completed"
            } : null);
          } else if (status.status === "failed") {
            clearInterval(pollInterval);
            setProject(prev => prev ? { ...prev, status: "failed" } : null);
          }
        } catch (e) {
          console.error("Polling error", e);
          clearInterval(pollInterval);
        }
      }, 5000);

    } catch (error) {
      console.error("Generation failed:", error);
      setProject(prev => prev ? { ...prev, status: "failed" } : null);
    }
  };

  const handleReset = () => {
    setCurrentStep("input");
    setProjectId(null);
    setProject(null);
    router.push("/", undefined, { shallow: true });
  };

  const goToStep = (step: Step) => {
    const stepOrder: Step[] = ["input", "script", "style", "generate"];
    const currentIndex = stepOrder.indexOf(currentStep);
    const targetIndex = stepOrder.indexOf(step);
    
    // Only allow going back to completed steps
    if (targetIndex < currentIndex) {
      setCurrentStep(step);
    }
  };

  const steps = [
    { id: "input", label: "Input", icon: "1" },
    { id: "script", label: "Script", icon: "2" },
    { id: "style", label: "Style", icon: "3" },
    { id: "generate", label: "Generate", icon: "4" }
  ];

  const getStepStatus = (stepId: Step) => {
    const stepOrder: Step[] = ["input", "script", "style", "generate"];
    const currentIndex = stepOrder.indexOf(currentStep);
    const stepIndex = stepOrder.indexOf(stepId);
    
    if (stepIndex < currentIndex) return "completed";
    if (stepIndex === currentIndex) return "active";
    return "upcoming";
  };

  return (
    <>
      <Head>
        <title>ClipPost - AI Video Transformation</title>
        <meta name="description" content="Transform videos with AI-powered script generation and styling" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        {/* Navigation */}
        <nav className="border-b bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-cyan-600 bg-clip-text text-transparent">
              ClipPost
            </h1>
            <div className="flex items-center gap-3">
              <Link href="/projects">
                <Button variant="outline" size="sm">
                  <FolderOpen className="w-4 h-4 mr-2" />
                  Projects
                </Button>
              </Link>
              <Link href="/profile">
                <Button variant="outline" size="sm">
                  <User className="w-4 h-4 mr-2" />
                  Profile
                </Button>
              </Link>
            </div>
          </div>
        </nav>

        <div className="container mx-auto px-4 py-12 max-w-6xl">
          {/* Step Indicator */}
          <div className="mb-12">
            <div className="flex items-center justify-between">
              {steps.map((step, index) => {
                const status = getStepStatus(step.id as Step);
                const isClickable = status === "completed";
                
                return (
                  <div key={step.id} className="flex items-center flex-1">
                    <button
                      onClick={() => isClickable && goToStep(step.id as Step)}
                      disabled={!isClickable}
                      className={`
                        flex flex-col items-center gap-2 transition-all
                        ${isClickable ? "cursor-pointer hover:scale-105" : "cursor-not-allowed"}
                      `}
                    >
                      <div className={`
                        w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all
                        ${status === "active" 
                          ? "bg-gradient-to-r from-purple-600 to-cyan-600 text-white shadow-lg scale-110" 
                          : status === "completed"
                          ? "bg-purple-600 text-white shadow-md hover:shadow-lg"
                          : "bg-gray-200 dark:bg-gray-700 text-gray-400"
                        }
                      `}>
                        {step.icon}
                      </div>
                      <span className={`
                        text-sm font-medium transition-colors
                        ${status === "active" 
                          ? "text-purple-600 dark:text-purple-400" 
                          : status === "completed"
                          ? "text-purple-600 dark:text-purple-400"
                          : "text-gray-400"
                        }
                      `}>
                        {step.label}
                      </span>
                    </button>
                    {index < steps.length - 1 && (
                      <div className={`
                        flex-1 h-1 mx-4 rounded-full transition-colors
                        ${getStepStatus(steps[index + 1].id as Step) === "completed" || getStepStatus(steps[index + 1].id as Step) === "active"
                          ? "bg-gradient-to-r from-purple-600 to-cyan-600"
                          : "bg-gray-200 dark:bg-gray-700"
                        }
                      `} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step Content */}
          <div className="max-w-4xl mx-auto">
            {currentStep === "input" && (
              <VideoUrlInput onSubmit={handleVideoSubmit} />
            )}

            {currentStep === "script" && project?.original_script && project?.generated_script && (
              <ScriptEditor
                originalScript={project.original_script}
                generatedScript={project.generated_script}
                onScriptChange={handleScriptChange}
                onNext={() => setCurrentStep("style")}
              />
            )}

            {currentStep === "style" && (
              <StyleCustomizer
                onStyleChange={handleStyleChange}
                onGenerate={() => handleGenerate({
                  imageStyle: project?.image_style || "cinematic",
                  voiceoverStyle: project?.voiceover_style || "professional",
                  music: project?.music || "none",
                  captionStyle: project?.caption_style || { style: "modern", position: "bottom", size: "medium" }
                })}
                styles={project ? {
                  imageStyle: project.image_style || "cinematic",
                  voiceoverStyle: project.voiceover_style || "professional",
                  music: project.music || "none",
                  captionStyle: project.caption_style || { style: "modern", position: "bottom", size: "medium" }
                } : {
                  imageStyle: "cinematic",
                  voiceoverStyle: "professional",
                  music: "none",
                  captionStyle: { style: "modern", position: "bottom", size: "medium" }
                }}
              />
            )}

            {currentStep === "generate" && project && (
              <VideoGenerator
                status={project.status === "completed" ? "completed" : project.status === "failed" ? "error" : "generating"}
                progress={project.progress || 0}
                outputUrl={project.output_url}
                error={project.status === "failed" ? "Generation failed" : undefined}
                onReset={handleReset}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}