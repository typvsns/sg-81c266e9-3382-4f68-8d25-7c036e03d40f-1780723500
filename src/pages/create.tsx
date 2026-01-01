// src/pages/create.tsx
import React, { useEffect, useState } from 'react';
import LandingNavigation from "@/components/LandingNavigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { VideoUrlInput } from "@/components/VideoUrlInput";
import { HookScriptSelector } from "@/components/HookScriptSelector";
import { ScriptEditor } from "@/components/ScriptEditor";
import { StyleCustomizer } from "@/components/StyleCustomizer";
import { VideoPreview } from "@/components/VideoPreview";
import { VideoGenerator } from "@/components/VideoGenerator";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { canGenerateVideo } from "@/services/tokenService";
import type { VideoAnalysisResult, Scene, StyleOptions } from "@/types";
import { generateVideo, regenerateScene, updateSceneScript } from "@/services/videoService";
import { cn } from "@/lib/utils";

export default function CreatePage() {
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState("upload");
    const [analysisResult, setAnalysisResult] = useState < VideoAnalysisResult | null > (null);
    const [selectedHook, setSelectedHook] = useState < string | null > (null);
    const [selectedScript, setSelectedScript] = useState < string > ("");
    const [customScript, setCustomScript] = useState < string > ("");
    const [styleOptions, setStyleOptions] = useState < StyleOptions > ({
        imageStyle: "cinematic",
        videoType: "faceless",
        tone: "casual",
        aspectRatio: "9:16",
        targetDuration: 60,
        musicStyle: "upbeat",
        voiceStyle: "natural",
        captions: true,
        transitionStyle: "smooth"
    });
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedScenes, setGeneratedScenes] = useState < Scene[] > ([]);
    const [finalVideoUrl, setFinalVideoUrl] = useState < string | null > (null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [authLoading, setAuthLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            setAuthLoading(true);
            const { data } = await supabase.auth.getSession();
            setIsAuthenticated(!!data.session);

            const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
                setIsAuthenticated(!!session);
            });

            setAuthLoading(false);
            return () => {
                authListener.subscription.unsubscribe();
            };
        };

        checkAuth();
    }, []);

    const handleAnalysisComplete = async (result: VideoAnalysisResult) => {
        const canGen = await canGenerateVideo();
        if (!canGen) {
            toast({
                title: "Upgrade Required",
                description: "You need more credits to generate videos. Please upgrade your plan.",
                variant: "destructive",
            });
            return;
        }

        setAnalysisResult(result);
        setActiveTab("scripts");

        const defaultHook = result.hookOptions?.[0] || "";
        const defaultScript = result.scriptOptions?.[0]?.content || "";

        setSelectedHook(defaultHook);
        setSelectedScript(defaultScript);
        setCustomScript(defaultScript);

        toast({
            title: "Analysis Complete",
            description: "Video has been analyzed. You can now customize your script.",
        });
    };

    const handleHookSelect = (hook: string) => {
        setSelectedHook(hook);
        if (selectedScript) {
            setCustomScript(`${hook}\n\n${selectedScript}`);
        }
    };

    const handleScriptSelect = (script: string) => {
        setSelectedScript(script);
        if (selectedHook) {
            setCustomScript(`${selectedHook}\n\n${script}`);
        } else {
            setCustomScript(script);
        }
    };

    const handleScriptChange = (newScript: string) => {
        setCustomScript(newScript);
    };

    const handleStyleUpdate = (newOptions: Partial<StyleOptions>) => {
        setStyleOptions(prev => ({ ...prev, ...newOptions }));

        if (analysisResult) {
            setAnalysisResult(prev => prev ? { ...prev, ...newOptions } as VideoAnalysisResult : null);
        }
    };

    const handleGenerate = async () => {
        if (!analysisResult || !customScript) {
            toast({
                title: "Missing Information",
                description: "Please complete video analysis and script selection first.",
                variant: "destructive",
            });
            return;
        }

        setIsGenerating(true);
        setFinalVideoUrl(null);

        try {
            const response = await generateVideo({
                analysis: analysisResult,
                scenes: analysisResult.scenes || [],
                script: customScript,
                aspectRatio: styleOptions.aspectRatio,
                imageStyle: styleOptions.imageStyle,
                videoType: styleOptions.videoType,
                tone: styleOptions.tone,
            });

            if (response.scenes) {
                setGeneratedScenes(response.scenes);
            }

            if (response.videoUrl) {
                setFinalVideoUrl(response.videoUrl);
                setActiveTab("preview");
                toast({
                    title: "Video Generated",
                    description: "Your video has been generated successfully.",
                });
            } else {
                setActiveTab("preview");
                toast({
                    title: "Generation Started",
                    description: "Your video generation job has started. Preview will appear when ready.",
                });
            }
        } catch (error: any) {
            toast({
                title: "Generation Failed",
                description: error?.message || "Failed to generate video. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleRegenerateScene = async (sceneId: string) => {
        if (!analysisResult) return;

        try {
            const response = await regenerateScene({
                projectId: analysisResult.projectId,
                sceneId,
                script: customScript,
                imageStyle: styleOptions.imageStyle,
                aspectRatio: styleOptions.aspectRatio,
            });

            if (response.scene) {
                setGeneratedScenes(prev =>
                    prev.map(s => (s.id === sceneId ? response.scene! : s))
                );

                toast({
                    title: "Scene Regenerated",
                    description: "The selected scene has been regenerated.",
                });
            }
        } catch (error: any) {
            toast({
                title: "Regeneration Failed",
                description: error?.message || "Failed to regenerate scene.",
                variant: "destructive",
            });
        }
    };

    const handleUpdateSceneScript = async (sceneId: string, newScript: string) => {
        if (!analysisResult) return;

        try {
            await updateSceneScript({
                projectId: analysisResult.projectId,
                sceneId,
                script: newScript,
            });

            setGeneratedScenes(prev =>
                prev.map(s => (s.id === sceneId ? { ...s, script: newScript } : s))
            );

            toast({
                title: "Scene Updated",
                description: "Scene script updated successfully.",
            });
        } catch (error: any) {
            toast({
                title: "Update Failed",
                description: error?.message || "Failed to update scene script.",
                variant: "destructive",
            });
        }
    };

    if (authLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-background to-muted">
                <LandingNavigation />
                <div className="container mx-auto px-4 py-16">
                    <Card className="max-w-md mx-auto">
                        <CardHeader>
                            <CardTitle>Sign In Required</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Alert>
                                <AlertDescription>
                                    Please sign in to create videos.
                                </AlertDescription>
                            </Alert>
                            <Button
                                className="w-full"
                                onClick={() => (window.location.href = "/auth")}
                            >
                                Sign In
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-background to-muted">
            <LandingNavigation />

            <div className="container mx-auto px-4 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold mb-2">Create Your Video</h1>
                    <p className="text-muted-foreground">
                        Upload a video or paste a URL to generate an AI-powered faceless video.
                    </p>
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                    <TabsList className="grid w-full grid-cols-5">
                        <TabsTrigger value="upload" disabled={isGenerating}>1. Upload/URL</TabsTrigger>
                        <TabsTrigger value="scripts" disabled={!analysisResult || isGenerating}>2. Scripts</TabsTrigger>
                        <TabsTrigger value="edit" disabled={!analysisResult || isGenerating}>3. Edit</TabsTrigger>
                        <TabsTrigger value="style" disabled={!analysisResult || isGenerating}>4. Style</TabsTrigger>
                        <TabsTrigger value="preview" disabled={!analysisResult}>5. Generate</TabsTrigger>
                    </TabsList>

                    <TabsContent value="upload" className="space-y-6">
                        <VideoUrlInput onAnalysisComplete={handleAnalysisComplete} />
                    </TabsContent>

                    <TabsContent value="scripts" className="space-y-6">
                        {analysisResult && (
                            <HookScriptSelector
                                hookOptions={analysisResult.hookOptions || []}
                                scriptOptions={analysisResult.scriptOptions || []}
                                selectedHook={selectedHook}
                                selectedScript={selectedScript}
                                onHookSelect={handleHookSelect}
                                onScriptSelect={handleScriptSelect}
                            />
                        )}
                    </TabsContent>

                    <TabsContent value="edit" className="space-y-6">
                        <ScriptEditor
                            script={customScript}
                            onChange={handleScriptChange}
                        />
                    </TabsContent>

                    <TabsContent value="style" className="space-y-6">
                        <StyleCustomizer
                            options={styleOptions}
                            onUpdate={handleStyleUpdate}
                        />
                    </TabsContent>

                    <TabsContent value="preview" className="space-y-6">
                        <VideoGenerator
                            isGenerating={isGenerating}
                            onGenerate={handleGenerate}
                            disabled={!analysisResult || !customScript}
                        />

                        {(generatedScenes.length > 0 || finalVideoUrl) && (
                            <div className="space-y-6">
                                <VideoPreview
                                    scenes={generatedScenes}
                                    videoUrl={finalVideoUrl}
                                    aspectRatio={styleOptions.aspectRatio}
                                    onRegenerateScene={handleRegenerateScene}
                                    onUpdateSceneScript={handleUpdateSceneScript}
                                />
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}