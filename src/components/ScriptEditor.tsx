import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Copy, Check, Sparkles, Image as ImageIcon, RefreshCw, Languages, Film, Play } from "lucide-react";
import { TokenApprovalDialog } from "@/components/TokenApprovalDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import type { Scene } from "@/types";

interface ScriptEditorProps {
  script: string;
  scenes: Scene[];
  onConfirm: (script: string, scenes: Scene[]) => void;
  onBack: () => void;
  originalScript?: string;
  aspectRatio?: string;
  projectId?: string;
}

interface SceneRegenerationCount {
  [sceneId: string]: number;
}

export function ScriptEditor({
  script,
  scenes,
  onConfirm,
  onBack,
  originalScript,
  aspectRatio = "9:16",
  projectId,
}: ScriptEditorProps) {
  const [editedScript, setEditedScript] = useState(script);
  const [editedScenes, setEditedScenes] = useState<Scene[]>(scenes);
  const [copied, setCopied] = useState(false);
  const [generatingImages, setGeneratingImages] = useState<Record<string, boolean>>({});
  const [animatingScenes, setAnimatingScenes] = useState<Record<string, boolean>>({});
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [isGeneratingAllAnimations, setIsGeneratingAllAnimations] = useState(false);
  const [showTokenApproval, setShowTokenApproval] = useState(false);
  const [showAnimationTokenApproval, setShowAnimationTokenApproval] = useState(false);
  const [showUpdateConfirmation, setShowUpdateConfirmation] = useState(false);
  const [isUpdatingScript, setIsUpdatingScript] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("");
  const [scriptHasChanges, setScriptHasChanges] = useState(false);
  const [regenerationCounts, setRegenerationCounts] = useState<SceneRegenerationCount>({});
  const [animationDurations, setAnimationDurations] = useState<Record<string, number>>({});
  const [animationPrompts, setAnimationPrompts] = useState<Record<string, string>>({});
  const [showOriginalScript, setShowOriginalScript] = useState(false);
  const [pendingAnimationSceneId, setPendingAnimationSceneId] = useState<string | null>(null);
  const [allAnimationTokenCost, setAllAnimationTokenCost] = useState(0);

  useEffect(() => {
    setEditedScript(script);
  }, [script]);

  useEffect(() => {
    setEditedScenes(scenes);
    // Initialize animation durations and prompts for each scene
    const durations: Record<string, number> = {};
    const prompts: Record<string, string> = {};
    scenes.forEach((scene) => {
      durations[scene.id] = 5; // Default 5 seconds
      prompts[scene.id] = generateAnimationPrompt(scene);
    });
    setAnimationDurations(durations);
    setAnimationPrompts(prompts);
  }, [scenes]);

  useEffect(() => {
    setScriptHasChanges(editedScript !== script);
  }, [editedScript, script]);

  const generateAnimationPrompt = (scene: Scene): string => {
    return `Camera slowly pans across the scene. ${scene.description}`;
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(editedScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUpdateScriptClick = () => {
    setShowUpdateConfirmation(true);
  };

  const handleUpdateScriptConfirm = async () => {
    setShowUpdateConfirmation(false);
    setIsUpdatingScript(true);

    try {
      const response = await fetch("/api/ai/analyze-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: editedScript,
          projectId: projectId,
          regenerateScenes: true,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to regenerate scenes");
      }

      const data = await response.json();
      const newScenes = data.scenes || [];
      setEditedScenes(newScenes);
      
      // Reset regeneration counts and clear all images
      setRegenerationCounts({});
      const updatedScenes = newScenes.map((scene: Scene) => ({ ...scene, imageUrl: undefined, videoUrl: undefined }));
      setEditedScenes(updatedScenes);
      
      setScriptHasChanges(false);
      alert("Scene breakdown has been successfully regenerated based on your updated script!");
    } catch (error) {
      console.error("Error updating script:", error);
      alert("Failed to regenerate scenes. Please try again.");
    } finally {
      setIsUpdatingScript(false);
    }
  };

  const handleTranslateScript = async () => {
    if (!selectedLanguage) {
      alert("Please select a language to translate to.");
      return;
    }

    setIsTranslating(true);

    try {
      const response = await fetch("/api/ai/translate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          script: editedScript,
          targetLanguage: selectedLanguage,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to translate script");
      }

      const data = await response.json();
      setEditedScript(data.translatedScript);
      alert(`Script successfully translated to ${selectedLanguage}!`);
    } catch (error) {
      console.error("Error translating script:", error);
      alert("Failed to translate script. Please try again.");
    } finally {
      setIsTranslating(false);
    }
  };

  const getImageRegenerationCost = (sceneId: string): number => {
    const count = regenerationCounts[sceneId] || 0;
    return count === 0 ? 0 : 5;
  };

  const getAnimationCost = (duration: number): number => {
    return duration === 5 ? 30 : 60;
  };

  const handleGenerateAllImagesClick = () => {
    const scenesWithoutImages = editedScenes.filter((scene) => !scene.imageUrl);
    if (scenesWithoutImages.length === 0) {
      alert("All scenes already have images!");
      return;
    }
    setShowTokenApproval(true);
  };

  const handleTokenApproval = async () => {
    setShowTokenApproval(false);
    await handleGenerateAllImages();
  };

  const handleGenerateAllImages = async () => {
    setIsGeneratingAll(true);
    try {
      const scenesWithoutImages = editedScenes.filter((scene) => !scene.imageUrl);

      const prompts = scenesWithoutImages.map((scene) => scene.description);

      const results = await Promise.all(
        prompts.map(async (prompt) => {
          const response = await fetch("/api/replicate/generate-image", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              prompt: prompt,
              aspectRatio: aspectRatio,
            }),
          });

          if (!response.ok) throw new Error("Failed to generate image");
          const data = await response.json();

          const imageUrl = typeof data.imageUrl === "string" ? data.imageUrl : data.imageUrl?.url || data.url;

          return { imageUrl };
        })
      );

      setEditedScenes((prev) =>
        prev.map((scene) => {
          if (scene.imageUrl) return scene;

          const sceneIndex = scenesWithoutImages.findIndex((s) => s.id === scene.id);
          if (sceneIndex !== -1 && results[sceneIndex]?.imageUrl) {
            return { ...scene, imageUrl: results[sceneIndex].imageUrl };
          }
          return scene;
        })
      );
    } catch (error) {
      console.error("Error generating images:", error);
      alert("Failed to generate images. Please try again.");
    } finally {
      setIsGeneratingAll(false);
    }
  };

  const handleRegenerateAllImages = async () => {
    const totalCost = editedScenes.reduce((sum, scene) => {
      return sum + getImageRegenerationCost(scene.id);
    }, 0);

    if (totalCost > 0) {
      const confirmed = window.confirm(
        `Regenerating all images will cost ${totalCost} tokens. Continue?`
      );
      if (!confirmed) return;
    }

    setIsGeneratingAll(true);
    try {
      const results = await Promise.all(
        editedScenes.map(async (scene) => {
          const response = await fetch("/api/replicate/generate-image", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              prompt: scene.description,
              aspectRatio: aspectRatio,
            }),
          });

          if (!response.ok) throw new Error("Failed to generate image");
          const data = await response.json();

          const imageUrl = typeof data.imageUrl === "string" ? data.imageUrl : data.imageUrl?.url || data.url;

          return { sceneId: scene.id, imageUrl };
        })
      );

      setEditedScenes((prev) =>
        prev.map((scene) => {
          const result = results.find((r) => r.sceneId === scene.id);
          return result ? { ...scene, imageUrl: result.imageUrl } : scene;
        })
      );

      // Update regeneration counts
      const newCounts = { ...regenerationCounts };
      editedScenes.forEach((scene) => {
        newCounts[scene.id] = (newCounts[scene.id] || 0) + 1;
      });
      setRegenerationCounts(newCounts);
    } catch (error) {
      console.error("Error regenerating images:", error);
      alert("Failed to regenerate images. Please try again.");
    } finally {
      setIsGeneratingAll(false);
    }
  };

  const handleRegenerateImage = async (sceneId: string) => {
    const cost = getImageRegenerationCost(sceneId);
    const count = regenerationCounts[sceneId] || 0;

    if (cost > 0) {
      const confirmed = window.confirm(
        `This is regeneration #${count + 1}. It will cost ${cost} tokens. Continue?`
      );
      if (!confirmed) return;
    }

    setGeneratingImages((prev) => ({ ...prev, [sceneId]: true }));

    try {
      const scene = editedScenes.find((s) => s.id === sceneId);
      if (!scene) return;

      const response = await fetch("/api/replicate/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: scene.description,
          aspectRatio: aspectRatio,
        }),
      });

      if (!response.ok) throw new Error("Failed to regenerate image");

      const data = await response.json();

      const imageUrl = typeof data.imageUrl === "string" ? data.imageUrl : data.imageUrl?.url || data.url;

      if (!imageUrl) {
        throw new Error("Invalid image URL received");
      }

      setEditedScenes((prev) =>
        prev.map((s) =>
          s.id === sceneId ? { ...s, imageUrl: imageUrl } : s
        )
      );

      setRegenerationCounts((prev) => ({
        ...prev,
        [sceneId]: (prev[sceneId] || 0) + 1,
      }));
    } catch (error) {
      console.error("Error regenerating image:", error);
      alert("Failed to regenerate image. Please try again.");
    } finally {
      setGeneratingImages((prev) => ({ ...prev, [sceneId]: false }));
    }
  };

  const handleAnimateSceneClick = (sceneId: string) => {
    setPendingAnimationSceneId(sceneId);
    setShowAnimationTokenApproval(true);
  };

  const handleAnimationTokenApproval = async () => {
    setShowAnimationTokenApproval(false);
    if (pendingAnimationSceneId) {
      await handleAnimateScene(pendingAnimationSceneId);
      setPendingAnimationSceneId(null);
    }
  };

  const handleAnimateScene = async (sceneId: string) => {
    const scene = editedScenes.find((s) => s.id === sceneId);
    if (!scene || !scene.imageUrl) {
      alert("Please generate an image for this scene first.");
      return;
    }

    const duration = animationDurations[sceneId] || 5;
    const prompt = animationPrompts[sceneId] || generateAnimationPrompt(scene);

    setAnimatingScenes((prev) => ({ ...prev, [sceneId]: true }));

    try {
      const response = await fetch("/api/runwayml/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: scene.imageUrl,
          prompt: prompt,
          duration: duration,
        }),
      });

      if (!response.ok) throw new Error("Failed to animate scene");

      const data = await response.json();
      const taskId = data.taskId;

      // Poll for completion
      const pollAnimation = async () => {
        const statusResponse = await fetch(`/api/runwayml/check-status?taskId=${taskId}`);
        if (!statusResponse.ok) throw new Error("Failed to check animation status");

        const statusData = await statusResponse.json();

        if (statusData.status === "SUCCEEDED" && statusData.videoUrl) {
          setEditedScenes((prev) =>
            prev.map((s) =>
              s.id === sceneId ? { ...s, videoUrl: statusData.videoUrl } : s
            )
          );
          setAnimatingScenes((prev) => ({ ...prev, [sceneId]: false }));
        } else if (statusData.status === "FAILED") {
          throw new Error("Animation generation failed");
        } else {
          // Still processing, poll again
          setTimeout(pollAnimation, 3000);
        }
      };

      setTimeout(pollAnimation, 3000);
    } catch (error) {
      console.error("Error animating scene:", error);
      alert("Failed to animate scene. Please try again.");
      setAnimatingScenes((prev) => ({ ...prev, [sceneId]: false }));
    }
  };

  const handleGenerateAllAnimationsClick = () => {
    const scenesWithImages = editedScenes.filter((scene) => scene.imageUrl);
    if (scenesWithImages.length === 0) {
      alert("Please generate images first before animating.");
      return;
    }

    const totalCost = scenesWithImages.reduce((sum, scene) => {
      const duration = animationDurations[scene.id] || 5;
      return sum + getAnimationCost(duration);
    }, 0);

    setAllAnimationTokenCost(totalCost);
    setShowAnimationTokenApproval(true);
    setPendingAnimationSceneId(null);
  };

  const handleGenerateAllAnimations = async () => {
    setIsGeneratingAllAnimations(true);
    try {
      const scenesWithImages = editedScenes.filter((scene) => scene.imageUrl);

      for (const scene of scenesWithImages) {
        const duration = animationDurations[scene.id] || 5;
        const prompt = animationPrompts[scene.id] || generateAnimationPrompt(scene);

        setAnimatingScenes((prev) => ({ ...prev, [scene.id]: true }));

        const response = await fetch("/api/runwayml/generate-video", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageUrl: scene.imageUrl,
            prompt: prompt,
            duration: duration,
          }),
        });

        if (!response.ok) {
          console.error(`Failed to animate scene ${scene.id}`);
          setAnimatingScenes((prev) => ({ ...prev, [scene.id]: false }));
          continue;
        }

        const data = await response.json();
        const taskId = data.taskId;

        // Poll for this scene's completion
        const pollAnimation = async () => {
          const statusResponse = await fetch(`/api/runwayml/check-status?taskId=${taskId}`);
          if (!statusResponse.ok) {
            setAnimatingScenes((prev) => ({ ...prev, [scene.id]: false }));
            return;
          }

          const statusData = await statusResponse.json();

          if (statusData.status === "SUCCEEDED" && statusData.videoUrl) {
            setEditedScenes((prev) =>
              prev.map((s) =>
                s.id === scene.id ? { ...s, videoUrl: statusData.videoUrl } : s
              )
            );
            setAnimatingScenes((prev) => ({ ...prev, [scene.id]: false }));
          } else if (statusData.status === "FAILED") {
            setAnimatingScenes((prev) => ({ ...prev, [scene.id]: false }));
          } else {
            setTimeout(pollAnimation, 3000);
          }
        };

        setTimeout(pollAnimation, 3000);
      }
    } catch (error) {
      console.error("Error generating animations:", error);
      alert("Failed to generate all animations. Some may have succeeded.");
    } finally {
      setIsGeneratingAllAnimations(false);
    }
  };

  const handleSceneDescriptionChange = (sceneId: string, newDescription: string) => {
    setEditedScenes((prev) =>
      prev.map((scene) =>
        scene.id === sceneId ? { ...scene, description: newDescription } : scene
      )
    );
  };

  const handleAnimationDurationChange = (sceneId: string, duration: number) => {
    setAnimationDurations((prev) => ({ ...prev, [sceneId]: duration }));
  };

  const handleAnimationPromptChange = (sceneId: string, prompt: string) => {
    setAnimationPrompts((prev) => ({ ...prev, [sceneId]: prompt }));
  };

  const handleConfirm = () => {
    onConfirm(editedScript, editedScenes);
  };

  const hasAnyImages = editedScenes.some((s) => s.imageUrl);
  const allImagesGenerated = editedScenes.every((s) => s.imageUrl);
  const scenesWithoutImages = editedScenes.filter((s) => !s.imageUrl);

  return (
    <>
      <Card className="border-2 border-purple-200 shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-cyan-600 bg-clip-text text-transparent">
            Review & Edit Script
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Tabs defaultValue="script" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="script">Your Script</TabsTrigger>
              <TabsTrigger value="scenes">Scenes</TabsTrigger>
            </TabsList>

            <TabsContent value="script" className="space-y-4 mt-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Full Script
                </label>
                <div className="relative">
                  <Textarea
                    value={editedScript}
                    onChange={(e) => setEditedScript(e.target.value)}
                    className="min-h-[400px] font-mono text-sm resize-none"
                    placeholder="Your enhanced script will appear here..."
                  />
                  <Button
                    onClick={handleCopy}
                    size="sm"
                    variant="ghost"
                    className="absolute top-2 right-2"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              {scriptHasChanges && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-sm text-amber-800 mb-3">
                    <strong>Script changes detected.</strong> Click "Update Script" to regenerate scene breakdown based on your edits.
                  </p>
                  <Button
                    onClick={handleUpdateScriptClick}
                    disabled={isUpdatingScript}
                    className="bg-gradient-to-r from-purple-500 to-cyan-500 text-white hover:from-purple-600 hover:to-cyan-600"
                  >
                    {isUpdatingScript ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Update Script
                      </>
                    )}
                  </Button>
                </div>
              )}

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Sparkles className="h-4 w-4 text-purple-500" />
                <span>AI-enhanced script ready for your review</span>
              </div>

              <div className="border-t pt-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Languages className="h-4 w-4 text-purple-500" />
                  <span>Translate Script</span>
                </div>
                <div className="flex gap-3">
                  <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Spanish">Spanish</SelectItem>
                      <SelectItem value="French">French</SelectItem>
                      <SelectItem value="German">German</SelectItem>
                      <SelectItem value="Italian">Italian</SelectItem>
                      <SelectItem value="Portuguese">Portuguese</SelectItem>
                      <SelectItem value="Chinese">Chinese (Simplified)</SelectItem>
                      <SelectItem value="Japanese">Japanese</SelectItem>
                      <SelectItem value="Korean">Korean</SelectItem>
                      <SelectItem value="Arabic">Arabic</SelectItem>
                      <SelectItem value="Hindi">Hindi</SelectItem>
                      <SelectItem value="Russian">Russian</SelectItem>
                      <SelectItem value="Dutch">Dutch</SelectItem>
                      <SelectItem value="Polish">Polish</SelectItem>
                      <SelectItem value="Turkish">Turkish</SelectItem>
                      <SelectItem value="Vietnamese">Vietnamese</SelectItem>
                      <SelectItem value="Thai">Thai</SelectItem>
                      <SelectItem value="Tagalog">Tagalog</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={handleTranslateScript}
                    disabled={isTranslating || !selectedLanguage}
                    className="bg-gradient-to-r from-purple-500 to-cyan-500 text-white hover:from-purple-600 hover:to-cyan-600"
                  >
                    {isTranslating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Translating...
                      </>
                    ) : (
                      <>
                        <Languages className="mr-2 h-4 w-4" />
                        Translate
                      </>
                    )}
                  </Button>
                </div>
                <p className="text-xs text-gray-500">
                  Translate your script to reach a global audience while maintaining context and nuance
                </p>
              </div>

              <div className="border-t pt-4">
                <button
                  onClick={() => setShowOriginalScript(!showOriginalScript)}
                  className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                >
                  {showOriginalScript ? "Hide" : "Show"} Original Script
                </button>
                {showOriginalScript && (
                  <div className="mt-3">
                    <textarea
                      value={originalScript}
                      readOnly
                      className="w-full h-48 p-4 bg-gray-50 rounded-lg resize-none font-mono text-sm border border-gray-300"
                    />
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="scenes" className="space-y-4 mt-4">
              <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <ImageIcon className="h-4 w-4 text-purple-500" />
                  <span>
                    {allImagesGenerated
                      ? "All scene visuals generated"
                      : hasAnyImages
                      ? `${editedScenes.filter((s) => s.imageUrl).length}/${editedScenes.length} scenes have visuals`
                      : "No visuals generated yet"}
                  </span>
                </div>
                <div className="flex gap-2">
                  {!allImagesGenerated ? (
                    <Button
                      onClick={handleGenerateAllImagesClick}
                      disabled={isGeneratingAll}
                      className="bg-gradient-to-r from-purple-500 to-cyan-500 text-white"
                    >
                      {isGeneratingAll ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-4 w-4" />
                          Generate All Images
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button
                      onClick={handleRegenerateAllImages}
                      disabled={isGeneratingAll}
                      variant="outline"
                    >
                      {isGeneratingAll ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Regenerating...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="mr-2 h-4 w-4" />
                          Regenerate All
                        </>
                      )}
                    </Button>
                  )}
                  {hasAnyImages && (
                    <Button
                      onClick={handleGenerateAllAnimationsClick}
                      disabled={isGeneratingAllAnimations}
                      className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white"
                    >
                      {isGeneratingAllAnimations ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Animating...
                        </>
                      ) : (
                        <>
                          <Film className="mr-2 h-4 w-4" />
                          Generate All Animations
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid gap-4">
                {editedScenes.map((scene, index) => {
                  const isAnimating = animatingScenes[scene.id];
                  const hasVideo = !!scene.videoUrl;
                  const cost = getImageRegenerationCost(scene.id);
                  const animDuration = animationDurations[scene.id] || 5;
                  const animCost = getAnimationCost(animDuration);

                  return (
                    <Card key={scene.id} className="border-purple-100">
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center justify-between">
                          <span>Scene {index + 1}</span>
                          <span className="text-sm font-normal text-gray-500">{scene.duration}s</span>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="space-y-3">
                            {hasVideo ? (
                              <div className="space-y-2">
                                <div className={`relative w-full ${
                                  aspectRatio === "9:16" ? "aspect-[9/16]" :
                                  aspectRatio === "1:1" ? "aspect-square" :
                                  "aspect-video"
                                }`}>
                                  <video
                                    src={scene.videoUrl}
                                    className="rounded-lg shadow-md object-cover w-full h-full"
                                    autoPlay
                                    loop
                                    muted
                                    playsInline
                                  />
                                  <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                                    <Play className="h-3 w-3 inline mr-1" />
                                    Animated
                                  </div>
                                </div>
                                <Button
                                  onClick={() => handleAnimateSceneClick(scene.id)}
                                  disabled={isAnimating}
                                  variant="outline"
                                  className="w-full"
                                >
                                  {isAnimating ? (
                                    <>
                                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                      Regenerating...
                                    </>
                                  ) : (
                                    <>
                                      <Film className="mr-2 h-4 w-4" />
                                      Regenerate Animation ({animCost} tokens)
                                    </>
                                  )}
                                </Button>
                              </div>
                            ) : scene.imageUrl ? (
                              <div className="space-y-2">
                                <div className={`relative w-full ${
                                  aspectRatio === "9:16" ? "aspect-[9/16]" :
                                  aspectRatio === "1:1" ? "aspect-square" :
                                  "aspect-video"
                                }`}>
                                  <Image
                                    src={scene.imageUrl}
                                    alt={`Scene ${index + 1}`}
                                    fill
                                    className="rounded-lg shadow-md object-cover"
                                    sizes="(max-width: 768px) 100vw, 50vw"
                                  />
                                </div>
                                <div className="flex gap-2">
                                  <Button
                                    onClick={() => handleRegenerateImage(scene.id)}
                                    disabled={generatingImages[scene.id]}
                                    variant="outline"
                                    className="flex-1"
                                  >
                                    {generatingImages[scene.id] ? (
                                      <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Regenerating...
                                      </>
                                    ) : (
                                      <>
                                        <RefreshCw className="mr-2 h-4 w-4" />
                                        Regenerate {cost > 0 ? `(${cost} tokens)` : "(Free)"}
                                      </>
                                    )}
                                  </Button>
                                  <Button
                                    onClick={() => handleAnimateSceneClick(scene.id)}
                                    disabled={isAnimating}
                                    className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 text-white"
                                  >
                                    {isAnimating ? (
                                      <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Animating...
                                      </>
                                    ) : (
                                      <>
                                        <Film className="mr-2 h-4 w-4" />
                                        Animate Scene
                                      </>
                                    )}
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <div className={`${
                                aspectRatio === "9:16" ? "aspect-[9/16]" :
                                aspectRatio === "1:1" ? "aspect-square" :
                                "aspect-video"
                              } bg-gray-100 rounded-lg flex items-center justify-center`}>
                                <span className="text-gray-400">No image yet</span>
                              </div>
                            )}

                            {scene.imageUrl && !hasVideo && (
                              <div className="space-y-3 p-3 bg-gray-50 rounded-lg">
                                <div>
                                  <Label className="text-sm font-medium mb-2 block">
                                    Animation Duration
                                  </Label>
                                  <RadioGroup
                                    value={animDuration.toString()}
                                    onValueChange={(val) => handleAnimationDurationChange(scene.id, parseInt(val))}
                                    className="flex gap-4"
                                  >
                                    <div className="flex items-center space-x-2">
                                      <RadioGroupItem value="5" id={`${scene.id}-5s`} />
                                      <Label htmlFor={`${scene.id}-5s`} className="cursor-pointer">
                                        5s (30 tokens)
                                      </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      <RadioGroupItem value="10" id={`${scene.id}-10s`} />
                                      <Label htmlFor={`${scene.id}-10s`} className="cursor-pointer">
                                        10s (60 tokens)
                                      </Label>
                                    </div>
                                  </RadioGroup>
                                </div>
                                <div>
                                  <Label className="text-sm font-medium mb-2 block">
                                    Animation Prompt
                                  </Label>
                                  <Textarea
                                    value={animationPrompts[scene.id] || ""}
                                    onChange={(e) => handleAnimationPromptChange(scene.id, e.target.value)}
                                    placeholder="Describe how you want this scene to animate..."
                                    className="text-sm resize-none"
                                    rows={2}
                                  />
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="space-y-3">
                            <div>
                              <p className="text-sm font-semibold text-gray-700 mb-2">
                                Scene Text:
                              </p>
                              <p className="text-sm text-gray-600 italic mb-3">
                                "{scene.narration}"
                              </p>
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-gray-700 mb-2">
                                Visual Description:
                              </p>
                              <Textarea
                                value={scene.description}
                                onChange={(e) =>
                                  handleSceneDescriptionChange(scene.id, e.target.value)
                                }
                                className="text-sm resize-none"
                                rows={4}
                              />
                              <p className="text-xs text-gray-500 mt-1">
                                {scene.description.length} characters
                              </p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex gap-3 pt-4 border-t">
            <Button
              onClick={onBack}
              variant="outline"
              className="flex-1"
            >
              ← Back to Script Selection
            </Button>
            <Button
              onClick={handleConfirm}
              className="flex-1 bg-gradient-to-r from-purple-500 to-cyan-500 text-white hover:from-purple-600 hover:to-cyan-600"
            >
              Continue to Customization
            </Button>
          </div>
        </CardContent>
      </Card>

      <TokenApprovalDialog
        open={showTokenApproval}
        onOpenChange={setShowTokenApproval}
        tokenCost={scenesWithoutImages.length * 5}
        actionDescription={`Generate images for ${scenesWithoutImages.length} scenes`}
        onApprove={handleTokenApproval}
        onCancel={() => setShowTokenApproval(false)}
      />

      <AlertDialog open={showAnimationTokenApproval} onOpenChange={setShowAnimationTokenApproval}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Film className="h-5 w-5 text-cyan-500" />
              Confirm Animation Generation
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              {pendingAnimationSceneId ? (
                <>
                  <p className="text-base text-gray-700">
                    Animating this scene will cost <strong>{getAnimationCost(animationDurations[pendingAnimationSceneId] || 5)} tokens</strong>.
                  </p>
                  <p className="text-sm text-gray-600">
                    Duration: {animationDurations[pendingAnimationSceneId] || 5} seconds
                  </p>
                </>
              ) : (
                <>
                  <p className="text-base text-gray-700">
                    Animating all scenes will cost <strong>{allAnimationTokenCost} tokens</strong>.
                  </p>
                  <p className="text-sm text-gray-600">
                    This will generate animations for all scenes with images.
                  </p>
                </>
              )}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> Animation generation may take several minutes per scene.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingAnimationSceneId(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={pendingAnimationSceneId ? handleAnimationTokenApproval : () => {
                setShowAnimationTokenApproval(false);
                handleGenerateAllAnimations();
              }}
              className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600"
            >
              Confirm & Generate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showUpdateConfirmation} onOpenChange={setShowUpdateConfirmation}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-purple-500" />
              Regenerate Scene Breakdown?
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p className="text-base text-gray-700">
                This will analyze your updated script and regenerate the scene breakdown with new descriptions and timing.
              </p>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-sm text-amber-800">
                  <strong>Warning:</strong> All scene images and animations will be cleared. You'll need to regenerate them.
                </p>
              </div>
              <p className="text-sm text-gray-600">
                Do you want to continue with scene regeneration?
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleUpdateScriptConfirm}
              className="bg-gradient-to-r from-purple-500 to-cyan-500 text-white hover:from-purple-600 hover:to-cyan-600"
            >
              Yes, Regenerate Scenes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}