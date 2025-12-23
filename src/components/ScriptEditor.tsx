import { useState } from "react";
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
  originalScript: string;
  generatedScript: string;
  scenes: Scene[];
  aspectRatio: AspectRatio;
  onScriptChange: (script: string) => void;
  onScenesChange: (scenes: Scene[]) => void;
  onNext: () => void;
}

export function ScriptEditor({
  originalScript,
  generatedScript,
  scenes,
  aspectRatio,
  onScriptChange,
  onScenesChange,
  onNext,
}: ScriptEditorProps) {
  const [activeTab, setActiveTab] = useState("script");
  const [generatingImages, setGeneratingImages] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  const handleCopyScript = () => {
    navigator.clipboard.writeText(generatedScript);
    toast({
      title: "Script copied!",
      description: "The script has been copied to your clipboard.",
    });
  };

  const handleGenerateAllImages = async () => {
    setGeneratingImages(new Set(scenes.map((s) => s.id)));

    try {
      const updatedScenes = await Promise.all(
        scenes.map(async (scene) => {
          try {
            const imageUrl = await generateImage({
              prompt: scene.description,
              aspectRatio,
            });
            return { ...scene, imageUrl };
          } catch (error) {
            console.error(`Failed to generate image for scene ${scene.id}:`, error);
            return scene;
          }
        })
      );

      onScenesChange(updatedScenes);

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
      const scene = scenes.find((s) => s.id === sceneId);
      if (!scene) return;

      const imageUrl = await generateImage({
        prompt: scene.description,
        aspectRatio,
      });

      const updatedScenes = scenes.map((s) =>
        s.id === sceneId ? { ...s, imageUrl } : s
      );

      onScenesChange(updatedScenes);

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

  const hasAnyImages = scenes.some((s) => s.imageUrl);
  const allImagesGenerated = scenes.every((s) => s.imageUrl);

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
            Scene Breakdown ({scenes.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="script" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Original Script</CardTitle>
                <CardDescription>Extracted from the video</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[400px] overflow-auto rounded-md border bg-muted/50 p-4">
                  <p className="whitespace-pre-wrap text-sm">{originalScript}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">AI-Generated Script</CardTitle>
                <CardDescription>Optimized for viral content</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={generatedScript}
                  onChange={(e) => onScriptChange(e.target.value)}
                  className="h-[400px] resize-none font-mono text-sm"
                  placeholder="AI-generated script will appear here..."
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
                ? `${scenes.filter((s) => s.imageUrl).length} of ${scenes.length} images generated`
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
            {scenes.map((scene, index) => {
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
                        <p className="text-sm font-medium">Description</p>
                        <p className="text-sm text-muted-foreground">{scene.description}</p>
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm font-medium">Scene Image</p>
                        {isGenerating ? (
                          <div className="flex h-[200px] items-center justify-center rounded-lg border-2 border-dashed bg-muted/50">
                            <div className="text-center">
                              <RefreshCw className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
                              <p className="mt-2 text-sm text-muted-foreground">Generating image...</p>
                            </div>
                          </div>
                        ) : scene.imageUrl ? (
                          <img
                            src={scene.imageUrl}
                            alt={`Scene ${index + 1}`}
                            className="h-[200px] w-full rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-[200px] items-center justify-center rounded-lg border-2 border-dashed bg-muted/50">
                            <div className="text-center">
                              <Sparkles className="mx-auto h-8 w-8 text-muted-foreground" />
                              <p className="mt-2 text-sm text-muted-foreground">
                                Click "Generate All Images" to create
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

      <div className="flex justify-end">
        <Button onClick={onNext} size="lg" disabled={!allImagesGenerated}>
          Continue to Customization
          <Sparkles className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}