import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Copy, Check, Sparkles, Image as ImageIcon, RefreshCw, Languages, Film, Play, Coins, Zap, Video } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { canAffordOperation, deductImageRegenTokens, deductAnimationTokens, TOKEN_COSTS, getUserBalance } from "@/services/tokenService";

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
  const [generatingImages, setGeneratingImages] = useState<Set<string>>(new Set());
  const [generatingAnimations, setGeneratingAnimations] = useState<Set<string>>(new Set());
  const [tokenBalance, setTokenBalance] = useState(0);
  const [loadingBalance, setLoadingBalance] = useState(false);
  const { toast } = useToast();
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
    // Check if user can afford image regeneration
    const { canAfford, cost, currentBalance } = await canAffordOperation("image_regen");
    
    if (!canAfford) {
      toast({
        title: "Insufficient Tokens",
        description: `Image regeneration costs ${cost} tokens. You have ${currentBalance} tokens. Please purchase more tokens.`,
        variant: "destructive",
      });
      return;
    }

    setGeneratingImages(prev => new Set(prev).add(sceneId));
    
    try {
      const scene = editedScenes.find(s => s.id === sceneId);
      if (!scene) return;

      const response = await fetch("/api/ideogram/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: scene.description,
          aspectRatio: aspectRatio,
        }),
      });

      const data = await response.json();

      if (data.imageUrl) {
        // Deduct tokens after successful generation
        const result = await deductImageRegenTokens(sceneId, {
          prompt: scene.description,
          aspectRatio,
        });

        if (result.success) {
          setTokenBalance(result.newBalance);
          toast({
            title: "Image Regenerated",
            description: `New image generated successfully! ${cost} tokens used. Balance: ${result.newBalance} tokens`,
          });
        } else {
          console.error("Token deduction failed:", result.error);
        }

        handleSceneUpdate(sceneId, { imageUrl: data.imageUrl });
      } else {
        toast({
          title: "Generation Failed",
          description: "Failed to generate new image",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error regenerating image:", error);
      toast({
        title: "Error",
        description: "Failed to regenerate image",
        variant: "destructive",
      });
    } finally {
      setGeneratingImages(prev => {
        const next = new Set(prev);
        next.delete(sceneId);
        return next;
      });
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

  const handleGenerateAnimation = async (sceneId: string) => {
    const scene = editedScenes.find(s => s.id === sceneId);
    if (!scene || !scene.imageUrl) {
      toast({
        title: "No Image",
        description: "Generate an image first before creating animation",
        variant: "destructive",
      });
      return;
    }

    // Determine animation duration (default to 5 seconds)
    const duration = scene.duration || 5;
    
    // Check if user can afford animation
    const { canAfford, cost, currentBalance } = await canAffordOperation("animation", duration);
    
    if (!canAfford) {
      toast({
        title: "Insufficient Tokens",
        description: `Animation (${duration}s) costs ${cost} tokens. You have ${currentBalance} tokens. Please purchase more tokens.`,
        variant: "destructive",
      });
      return;
    }

    setGeneratingAnimations(prev => new Set(prev).add(sceneId));

    try {
      const response = await fetch("/api/runwayml/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: scene.imageUrl,
          prompt: scene.description,
          duration: duration,
        }),
      });

      const data = await response.json();

      if (data.taskId) {
        // Poll for completion
        const checkStatus = async (taskId: string) => {
          const statusResponse = await fetch(`/api/runwayml/check-status?taskId=${taskId}`);
          const statusData = await statusResponse.json();

          if (statusData.status === "SUCCEEDED" && statusData.videoUrl) {
            // Deduct tokens after successful generation
            const result = await deductAnimationTokens(sceneId, duration, {
              prompt: scene.description,
              imageUrl: scene.imageUrl,
            });

            if (result.success) {
              setTokenBalance(result.newBalance);
              toast({
                title: "Animation Complete",
                description: `Animation generated successfully! ${cost} tokens used. Balance: ${result.newBalance} tokens`,
              });
            } else {
              console.error("Token deduction failed:", result.error);
            }

            handleSceneUpdate(sceneId, { 
              animationUrl: statusData.videoUrl,
              movement: "animated"
            });
            setGeneratingAnimations(prev => {
              const next = new Set(prev);
              next.delete(sceneId);
              return next;
            });
          } else if (statusData.status === "FAILED") {
            toast({
              title: "Animation Failed",
              description: "Failed to generate animation",
              variant: "destructive",
            });
            setGeneratingAnimations(prev => {
              const next = new Set(prev);
              next.delete(sceneId);
              return next;
            });
          } else {
            // Still processing, check again
            setTimeout(() => checkStatus(taskId), 5000);
          }
        };

        checkStatus(data.taskId);
        toast({
          title: "Animation Started",
          description: `Generating ${duration}-second animation (costs ${cost} tokens)...`,
        });
      }
    } catch (error) {
      console.error("Error generating animation:", error);
      toast({
        title: "Error",
        description: "Failed to generate animation",
        variant: "destructive",
      });
      setGeneratingAnimations(prev => {
        const next = new Set(prev);
        next.delete(sceneId);
        return next;
      });
    }
  };

  const handleSceneUpdate = (sceneId: string, updates: Partial<Scene>) => {
    setEditedScenes((prev) =>
      prev.map((scene) =>
        scene.id === sceneId ? { ...scene, ...updates } : scene
      )
    );
  };

  const loadTokenBalance = async () => {
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header with Token Balance */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Edit Your Script & Scenes
            </h2>
            <p className="text-gray-300 mt-2">Customize your video scene by scene</p>
          </div>
          <Card className="px-4 py-2 bg-white/5 border-white/10">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-cyan-400" />
              <div className="text-sm">
                <span className="text-gray-400">Tokens:</span>{" "}
                <span className="text-white font-semibold">{tokenBalance}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Token Costs Info */}
        <Card className="p-4 bg-purple-500/10 border-purple-500/30">
          <div className="flex items-start gap-3">
            <Zap className="w-5 h-5 text-purple-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-white font-medium mb-2">Token Costs</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-gray-300">
                <div>
                  <span className="text-purple-400">Image Regen:</span> {TOKEN_COSTS.IMAGE_REGEN} tokens
                </div>
                <div>
                  <span className="text-purple-400">5-sec Animation:</span> {TOKEN_COSTS.ANIMATION_5SEC} tokens
                </div>
                <div>
                  <span className="text-purple-400">10-sec Animation:</span> {TOKEN_COSTS.ANIMATION_10SEC} tokens
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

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
export default ScriptEditor;