import { useState, useEffect } from "react";
import Head from "next/head";
import { VideoUrlInput } from "@/components/VideoUrlInput";
import { ScriptEditor } from "@/components/ScriptEditor";
import { StyleCustomizer } from "@/components/StyleCustomizer";
import { VideoGenerator } from "@/components/VideoGenerator";
import { VideoProject, StyleOptions } from "@/types";
import { analyzeVideo } from "@/services/videoAnalysis";
import { generateVideo, checkGenerationStatus } from "@/services/videoGeneration";
import { createProject, updateProjectScript, updateProjectStyles } from "@/services/projectService";
import { Sparkles } from "lucide-react";

type Step = "input" | "script" | "style" | "generate";

export default function Home() {
  const [currentStep, setCurrentStep] = useState<Step>("input");
  const [completedSteps, setCompletedSteps] = useState<Set<Step>>(new Set(["input"]));
  const [project, setProject] = useState<Partial<VideoProject>>({
    styles: {
      imageStyle: "cinematic",
      voiceoverStyle: "professional",
      music: "upbeat",
      captionStyle: {
        style: "modern",
        position: "bottom",
        size: "medium",
      },
    },
  });

  const handleAnalyze = async (url: string, platform: "youtube" | "instagram" | "tiktok") => {
    setProject({ ...project, status: "analyzing" });

    try {
      // Create project in Supabase
      const newProject = await createProject(url, platform);
      
      // Analyze video
      const result = await analyzeVideo({ 
        url, 
        platform,
        projectId: newProject.id!
      });

      setProject({
        ...project,
        id: newProject.id,
        analysis: {
          id: result.id,
          url,
          platform,
          originalScript: result.originalScript,
          generatedScript: result.generatedScript,
          metadata: result.metadata,
          createdAt: new Date(),
        },
        status: "analyzed",
      });

      setCompletedSteps(new Set(["input", "script"]));
      setCurrentStep("script");
    } catch (error) {
      console.error("Analysis failed:", error);
      setProject({ ...project, status: "error" });
    }
  };

  const handleScriptUpdate = async (script: string) => {
    if (project.analysis && project.id) {
      try {
        // Update script in Supabase
        await updateProjectScript(project.id, script);
        
        setProject({
          ...project,
          analysis: {
            ...project.analysis,
            generatedScript: script,
          },
        });
      } catch (error) {
        console.error("Script update failed:", error);
      }
    }
  };

  const handleStyleChange = async (styles: StyleOptions) => {
    if (project.id) {
      try {
        // Update styles in Supabase
        await updateProjectStyles(project.id, styles);
        setProject({ ...project, styles });
      } catch (error) {
        console.error("Style update failed:", error);
      }
    } else {
      setProject({ ...project, styles });
    }
  };

  const handleGenerate = async () => {
    if (!project.analysis || !project.styles || !project.id) return;

    setCurrentStep("generate");
    setCompletedSteps(new Set(["input", "script", "style", "generate"]));
    setProject({ ...project, status: "generating", progress: 0 });

    try {
      const result = await generateVideo({
        script: project.analysis.generatedScript,
        styles: project.styles,
        projectId: project.id,
      });

      setProject(prev => ({ ...prev, generationJobId: result.jobId }));
    } catch (error) {
      console.error("Generation failed:", error);
      setProject({ ...project, status: "error" });
    }
  };

  // Poll for generation status
  useEffect(() => {
    if (!project.generationJobId || !project.id || project.status === "completed" || project.status === "error") {
      return;
    }

    const interval = setInterval(async () => {
      try {
        const status = await checkGenerationStatus(project.generationJobId!, project.id!);

        setProject((prev) => ({
          ...prev,
          progress: status.progress,
          status: status.status === "completed" ? "completed" : "generating",
          outputUrl: status.outputUrl,
        }));

        if (status.status === "completed" || status.status === "failed") {
          clearInterval(interval);
        }
      } catch (error) {
        console.error("Status check failed:", error);
        clearInterval(interval);
        setProject((prev) => ({ ...prev, status: "error" }));
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [project.generationJobId, project.id, project.status]);

  const handleReset = () => {
    setCurrentStep("input");
    setCompletedSteps(new Set(["input"]));
    setProject({
      styles: {
        imageStyle: "cinematic",
        voiceoverStyle: "professional",
        music: "upbeat",
        captionStyle: {
          style: "modern",
          position: "bottom",
          size: "medium",
        },
      },
    });
  };

  const handleStepClick = (step: Step) => {
    if (completedSteps.has(step)) {
      setCurrentStep(step);
    }
  };

  const getStepStatus = (step: Step) => {
    if (currentStep === step) {
      return "active";
    }
    if (completedSteps.has(step)) {
      return "completed";
    }
    return "locked";
  };

  return (
    <>
      <Head>
        <title>ClipPost - AI Video Transformation Platform</title>
        <meta name="description" content="Transform any video into engaging content with AI" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-950 to-gray-900">
        <div className="container mx-auto px-4 py-12">
          <header className="text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Sparkles className="w-10 h-10 text-cyan-400" />
              <h1 className="text-5xl font-extrabold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                ClipPost
              </h1>
            </div>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Transform videos from any platform into engaging new content with AI-powered script analysis and customizable styling
            </p>
          </header>

          <div className="max-w-5xl mx-auto space-y-8">
            <div className="flex justify-center gap-4 mb-8">
              {[
                { step: "input" as Step, label: "1. Input" },
                { step: "script" as Step, label: "2. Script" },
                { step: "style" as Step, label: "3. Style" },
                { step: "generate" as Step, label: "4. Generate" },
              ].map((item) => {
                const status = getStepStatus(item.step);
                return (
                  <button
                    key={item.step}
                    onClick={() => handleStepClick(item.step)}
                    disabled={status === "locked"}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                      status === "active"
                        ? "bg-gradient-to-r from-purple-600 to-cyan-600 text-white shadow-lg scale-105"
                        : status === "completed"
                        ? "bg-purple-600/20 text-purple-400 hover:bg-purple-600/30 cursor-pointer"
                        : "bg-gray-800/40 text-gray-500 cursor-not-allowed opacity-50"
                    }`}
                  >
                    <span className="text-sm font-semibold">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {currentStep === "input" && (
              <VideoUrlInput
                onAnalyze={handleAnalyze}
                isAnalyzing={project.status === "analyzing"}
              />
            )}

            {currentStep === "script" && project.analysis && (
              <ScriptEditor
                originalScript={project.analysis.originalScript}
                generatedScript={project.analysis.generatedScript}
                onScriptUpdate={handleScriptUpdate}
                onContinue={() => {
                  setCompletedSteps(new Set(["input", "script", "style"]));
                  setCurrentStep("style");
                }}
              />
            )}

            {currentStep === "style" && project.styles && (
              <StyleCustomizer
                styles={project.styles}
                onStyleChange={handleStyleChange}
                onGenerate={handleGenerate}
              />
            )}

            {currentStep === "generate" && (
              <VideoGenerator
                progress={project.progress || 0}
                status={project.status || "generating"}
                outputUrl={project.outputUrl}
                onReset={handleReset}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}