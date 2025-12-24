import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Copy, Film, Sparkles, RefreshCw } from "lucide-react";
import type { Scene, AspectRatio } from "@/types";
import { generateImage } from "@/services/imageGenerationService";
import { useToast } from "@/hooks/use-toast";

interface ScriptEditorProps {
  script: string;
  scenes: Scene[];
  onConfirm: (script: string, scenes: Scene[]) => Promise<void>;
  onBack: () => void;
  originalScript?: string;
}

export function ScriptEditor({
  script,
  scenes,
  onConfirm,
  onBack,
  originalScript,
}: ScriptEditorProps) {
  const [activeTab, setActiveTab] = useState("script");
  const [editedScript, setEditedScript] = useState(script);
  const [editedScenes, setEditedScenes] = useState<Scene[]>(scenes);
  const [generatingImages, setGeneratingImages] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  // Update local state when props change
  useEffect(() => {
    setEditedScript(script);
  }, [script]);

  useEffect(() => {
    setEditedScenes(scenes);
  }, [scenes]);

  const handleCopyScript = () => {
    navigator.clipboard.writeText(editedScript);
    toast({
      title: "Script copied!",
      description: "The script has been copied to your clipboard.",
    });
  };

  const handleGenerateAllImages = async () => {
    setGeneratingImages(new Set(editedScenes.map((s) => s.id)));

    try {
      const updatedScenes = await Promise.all(
        editedScenes.map(async (scene) => {
          try {
            const { imageUrl } = await generateImage({
              prompt: scene.description,
              aspectRatio: "9:16",
            });
            return { ...scene, imageUrl };
          } catch (error) {
            console.error(`Failed to generate image for scene ${scene.id}:`, error);
            return scene;
          }
        })
      );

      setEditedScenes(updatedScenes);

      toast({
        title: "Images generated!",
        description: `Successfully generated images for ${updatedScenes.filter((s) => s.imageUrl).length} scenes.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate some images. Please try again.",
        variant: "destructive",
      });
    } finally {
      setGeneratingImages(new Set());
    }
  };

  const handleRegenerateImage = async (sceneId: string) => {
    setGeneratingImages((prev) => new Set(prev).add(sceneId));

    try {
      const scene = editedScenes.find((s) => s.id === sceneId);
      if (!scene) return;

      const { imageUrl } = await generateImage({
        prompt: scene.description,
        aspectRatio: "9:16",
      });

      const updatedScenes = editedScenes.map((s) =>
        s.id === sceneId ? { ...s, imageUrl } : s
      );

      setEditedScenes(updatedScenes);

      toast({
        title: "Image regenerated!",
        description: "The scene image has been updated.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to regenerate image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setGeneratingImages((prev) => {
        const next = new Set(prev);
        next.delete(sceneId);
        return next;
      });
    }
  };

  const handleSceneDescriptionChange = (sceneId: string, newDescription: string) => {
    const updatedScenes = editedScenes.map((s) =>
      s.id === sceneId ? { ...s, description: newDescription } : s
    );
    setEditedScenes(updatedScenes);
  };

  const hasAnyImages = editedScenes.some((s) => s.imageUrl);
  const allImagesGenerated = editedScenes.every((s) => s.imageUrl);

  const handleNext = () => {
    onConfirm(editedScript, editedScenes);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Edit Script & Scenes</h2>
          <p className="text-muted-foreground">
            Review and customize the AI-generated script and scene breakdown
          </p>
        </div>
        <Button onClick={handleCopyScript} variant="outline" size="sm">
          <Copy className="mr-2 h-4 w-4" />
          Copy Script
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="script">
            <Sparkles className="mr-2 h-4 w-4" />
            Script Comparison
          </TabsTrigger>
          <TabsTrigger value="scenes">
            <Film className="mr-2 h-4 w-4" />
            Scene Breakdown ({editedScenes.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="script" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Original Transcript</CardTitle>
                <CardDescription>From speech-to-text</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[400px] overflow-auto rounded-md border bg-muted/50 p-4">
                  <p className="whitespace-pre-wrap text-sm">
                    {originalScript || script}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">AI-Enhanced Script</CardTitle>
                <CardDescription>Edit and customize for your video</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={editedScript}
                  onChange={(e) => setEditedScript(e.target.value)}
                  className="h-[400px] resize-none font-mono text-sm"
                  placeholder="Edit your script here..."
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="scenes" className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {allImagesGenerated
                ? "All scene images generated"
                : hasAnyImages
                ? `${editedScenes.filter((s) => s.imageUrl).length} of ${editedScenes.length} images generated`
                : "Generate images for each scene"}
            </p>
            <Button
              onClick={handleGenerateAllImages}
              disabled={generatingImages.size > 0}
              variant={allImagesGenerated ? "outline" : "default"}
            >
              <Sparkles className="mr-2 h-4 w-4" />
              {allImagesGenerated ? "Regenerate All Images" : "Generate All Images"}
            </Button>
          </div>

          <div className="space-y-4">
            {editedScenes.map((scene, index) => {
              const isGenerating = generatingImages.has(scene.id);

              return (
                <Card key={scene.id} className="overflow-hidden">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-base">
                          Scene {index + 1}
                          <Badge variant="secondary" className="ml-2">
                            {scene.duration}s
                          </Badge>
                        </CardTitle>
                        <CardDescription>{scene.movement}</CardDescription>
                      </div>
                      {scene.imageUrl && (
                        <Button
                          onClick={() => handleRegenerateImage(scene.id)}
                          disabled={isGenerating}
                          variant="outline"
                          size="sm"
                        >
                          <RefreshCw className={`mr-2 h-4 w-4 ${isGenerating ? "animate-spin" : ""}`} />
                          {isGenerating ? "Generating..." : "Regenerate"}
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <p className="text-sm font-medium">Visual Description</p>
                        <Textarea
                          value={scene.description}
                          onChange={(e) => handleSceneDescriptionChange(scene.id, e.target.value)}
                          className="min-h-[120px] text-sm"
                          placeholder="Describe the visual style and composition for this scene..."
                        />
                        <p className="text-xs text-muted-foreground">
                          Edit this description and click &quot;Regenerate&quot; to create a new image
                        </p>
                        
                        {scene.narration && (
                          <>
                            <p className="text-sm font-medium mt-4">Narration</p>
                            <p className="text-sm text-muted-foreground italic">&quot;{scene.narration}&quot;</p>
                          </>
                        )}
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm font-medium">Scene Image (9:16)</p>
                        {isGenerating ? (
                          <div className="flex items-center justify-center rounded-lg border-2 border-dashed bg-muted/50" style={{ aspectRatio: "9/16", minHeight: "300px" }}>
                            <div className="text-center">
                              <RefreshCw className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
                              <p className="mt-2 text-sm text-muted-foreground">Generating image...</p>
                            </div>
                          </div>
                        ) : scene.imageUrl ? (
                          <div className="rounded-lg overflow-hidden border" style={{ aspectRatio: "9/16" }}>
                            <img
                              src={scene.imageUrl}
                              alt={`Scene ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="flex items-center justify-center rounded-lg border-2 border-dashed bg-muted/50" style={{ aspectRatio: "9/16", minHeight: "300px" }}>
                            <div className="text-center">
                              <Sparkles className="mx-auto h-8 w-8 text-muted-foreground" />
                              <p className="mt-2 text-sm text-muted-foreground">
                                Click &quot;Generate All Images&quot; to create
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex gap-3 justify-end">
        <Button onClick={onBack} variant="outline" size="lg">
          Back
        </Button>
        <Button onClick={handleNext} size="lg" disabled={!allImagesGenerated}>
          Continue to Customization
          <Sparkles className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}