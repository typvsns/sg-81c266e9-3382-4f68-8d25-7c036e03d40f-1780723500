import { useState } from "react";
import Head from "next/head";
import { VideoUrlInput } from "@/components/VideoUrlInput";
import { ScriptEditor } from "@/components/ScriptEditor";
import { StyleCustomizer } from "@/components/StyleCustomizer";
import { VideoGenerator } from "@/components/VideoGenerator";
import { VideoProject, StyleOptions } from "@/types";
import { Sparkles } from "lucide-react";

export default function Home() {
  const [currentStep, setCurrentStep] = useState<"input" | "script" | "style" | "generate">("input");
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
    setProject({
      ...project,
      analysis: {
        id: Date.now().toString(),
        url,
        platform,
        originalScript: "Welcome to our channel! Today we're going to explore an amazing topic that will change your perspective. Let's dive right in and discover something incredible together. This journey is going to be fascinating, and I can't wait to share it with you.",
        generatedScript: "Hey there! Ready for something amazing? Today we're exploring a topic that'll blow your mind. Let's jump in and discover something incredible. This is going to be epic, and I'm so excited to share this journey with you!",
        metadata: {
          title: "Sample Video",
          duration: 60,
          thumbnail: "https://images.unsplash.com/photo-1611162616475-46b635cb6868?w=800",
        },
        createdAt: new Date(),
      },
    });

    setTimeout(() => {
      setCurrentStep("script");
    }, 2000);
  };

  const handleScriptUpdate = (script: string) => {
    if (project.analysis) {
      setProject({
        ...project,
        analysis: {
          ...project.analysis,
          generatedScript: script,
        },
      });
    }
  };

  const handleStyleChange = (styles: StyleOptions) => {
    setProject({ ...project, styles });
  };

  const handleGenerate = () => {
    setCurrentStep("generate");
    setProject({ ...project, status: "generating", progress: 0 });

    let progress = 0;
    const interval = setInterval(() => {
      progress += 5;
      setProject((prev) => ({ ...prev, progress }));

      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setProject((prev) => ({
            ...prev,
            status: "completed",
            outputUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
          }));
        }, 1000);
      }
    }, 200);
  };

  const handleReset = () => {
    setCurrentStep("input");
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
                { step: "input", label: "1. Input" },
                { step: "script", label: "2. Script" },
                { step: "style", label: "3. Style" },
                { step: "generate", label: "4. Generate" },
              ].map((item) => (
                <div
                  key={item.step}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                    currentStep === item.step
                      ? "bg-gradient-to-r from-purple-600 to-cyan-600 text-white"
                      : currentStep === "input" && item.step === "input"
                      ? "bg-purple-600/20 text-purple-400"
                      : currentStep === "script" && (item.step === "input" || item.step === "script")
                      ? "bg-purple-600/20 text-purple-400"
                      : currentStep === "style" && item.step !== "generate"
                      ? "bg-purple-600/20 text-purple-400"
                      : currentStep === "generate"
                      ? "bg-purple-600/20 text-purple-400"
                      : "bg-gray-800/40 text-gray-500"
                  }`}
                >
                  <span className="text-sm font-semibold">{item.label}</span>
                </div>
              ))}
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
                onContinue={() => setCurrentStep("style")}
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