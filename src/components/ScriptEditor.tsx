import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Copy, Check, Sparkles, Image as ImageIcon, RefreshCw, Languages } from "lucide-react";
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
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [showTokenApproval, setShowTokenApproval] = useState(false);
  const [showUpdateConfirmation, setShowUpdateConfirmation] = useState(false);
  const [isUpdatingScript, setIsUpdatingScript] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("");

  useEffect(() => {
    setEditedScript(script);
  }, [script]);

  useEffect(() => {
    setEditedScenes(scenes);
  }, [scenes]);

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
      setEditedScenes(data.scenes || []);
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
          console.log("Image generation response:", data);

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

  const handleRegenerateImage = async (sceneId: string) => {
    setGeneratingImages((prev) => ({ ...prev, [sceneId]: true }));

    try {
      const scene = editedScenes.find((s) => s.id === sceneId);
      if (!scene) return;

      const visualDescription = scene.description;

      const response = await fetch("/api/replicate/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: visualDescription,
          aspectRatio: aspectRatio,
        }),
      });

      if (!response.ok) throw new Error("Failed to regenerate image");

      const data = await response.json();
      console.log("Image generation response:", data);

      const imageUrl = typeof data.imageUrl === "string" ? data.imageUrl : data.imageUrl?.url || data.url;

      if (!imageUrl) {
        console.error("No valid image URL in response:", data);
        throw new Error("Invalid image URL received");
      }

      setEditedScenes((prev) =>
        prev.map((s) =>
          s.id === sceneId ? { ...s, imageUrl: imageUrl } : s
        )
      );
    } catch (error) {
      console.error("Error regenerating image:", error);
      alert("Failed to regenerate image. Please try again.");
    } finally {
      setGeneratingImages((prev) => ({ ...prev, [sceneId]: false }));
    }
  };

  const handleSceneDescriptionChange = (sceneId: string, newDescription: string) => {
    setEditedScenes((prev) =>
      prev.map((scene) =>
        scene.id === sceneId ? { ...scene, description: newDescription } : scene
      )
    );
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
          <Tabs defaultValue="generated" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="generated">Generated Script</TabsTrigger>
              <TabsTrigger value="original">Original Script</TabsTrigger>
              <TabsTrigger value="scenes">Scene Breakdown</TabsTrigger>
            </TabsList>

            <TabsContent value="generated" className="space-y-4 mt-4">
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

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Sparkles className="h-4 w-4 text-purple-500" />
                <span>AI-enhanced script ready for your review</span>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  onClick={handleUpdateScriptClick}
                  disabled={isUpdatingScript}
                  variant="outline"
                  className="flex-1"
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
            </TabsContent>

            <TabsContent value="original" className="space-y-4 mt-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Original Script
                </label>
                <textarea
                  value={originalScript}
                  readOnly
                  className="w-full h-64 p-4 bg-black text-white rounded-lg resize-none font-mono text-sm border border-gray-700"
                />
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span>Original transcript extracted from video</span>
              </div>
            </TabsContent>

            <TabsContent value="scenes" className="space-y-4 mt-4">
              <div className="flex items-center justify-between mb-4">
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
                {!allImagesGenerated && (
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
                )}
              </div>

              <div className="grid gap-4">
                {editedScenes.map((scene, index) => (
                  <Card key={scene.id} className="border-purple-100">
                    <CardHeader>
                      <CardTitle className="text-lg">
                        Scene {index + 1} ({scene.duration}s)
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-3">
                          {scene.imageUrl ? (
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
                              <Button
                                onClick={() => handleRegenerateImage(scene.id)}
                                disabled={generatingImages[scene.id]}
                                variant="outline"
                                className="w-full"
                              >
                                {generatingImages[scene.id] ? (
                                  <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Regenerating...
                                  </>
                                ) : (
                                  <>
                                    <Sparkles className="mr-2 h-4 w-4" />
                                    Regenerate Image
                                  </>
                                )}
                              </Button>
                            </div>
                          ) : (
                            <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
                              <span className="text-gray-400">No image yet</span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-3">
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
                              rows={3}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              {scene.description.length} characters
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-700 mb-1">
                              Narration:
                            </p>
                            <p className="text-sm text-gray-600 italic">
                              "{scene.narration}"
                            </p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex gap-3 pt-4 border-t">
            <Button onClick={onBack} variant="outline" className="flex-1">
              Back
            </Button>
            <Button
              onClick={handleConfirm}
              className="flex-1 bg-gradient-to-r from-purple-500 to-cyan-500 text-white hover:from-purple-600 hover:to-cyan-600"
            >
              Continue to Style Selection
            </Button>
          </div>
        </CardContent>
      </Card>

      <TokenApprovalDialog
        open={showTokenApproval}
        onOpenChange={setShowTokenApproval}
        sceneCount={scenesWithoutImages.length}
        onApprove={handleTokenApproval}
        onCancel={() => setShowTokenApproval(false)}
      />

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
                  <strong>Note:</strong> Any existing scene images will be preserved, but scene descriptions may change.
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