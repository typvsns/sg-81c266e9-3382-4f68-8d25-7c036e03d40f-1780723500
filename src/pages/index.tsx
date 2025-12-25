import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import Head from "next/head";
import { Button } from "@/components/ui/button";
import { VideoUrlInput } from "@/components/VideoUrlInput";
import { HookScriptSelector } from "@/components/HookScriptSelector";
import { ScriptEditor } from "@/components/ScriptEditor";
import StyleCustomizer from "@/components/StyleCustomizer";
import VideoPreview from "@/components/VideoPreview";
import VideoGenerator from "@/components/VideoGenerator";
import { TokenBalanceDisplay } from "@/components/TokenBalanceDisplay";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { supabase } from "@/integrations/supabase/client";
import { User, LogOut, Crown } from "lucide-react";
import { signOut } from "@/services/authService";
import type { VideoAnalysisResult, StyleOptions, HookScriptSelection, Scene, Hook, ScriptVersion } from "@/types";
import { ERROR_MESSAGES } from "@/lib/errorMessages";
import { TierBadge } from "@/components/TierBadge";
import { getUserTier, isAdmin } from "@/services/tokenService";
import type { UserRole } from "@/types";

export default function Home() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [user, setUser] = useState<any>(null);
  const [userTier, setUserTier] = useState<UserRole>("FREE");
  const [isUserAdmin, setIsUserAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const [analysisResult, setAnalysisResult] = useState<VideoAnalysisResult | null>(null);
  const [selectedHookId, setSelectedHookId] = useState<string | null>(null);
  const [selectedScriptId, setSelectedScriptId] = useState<string | null>(null);
  const [editedScenes, setEditedScenes] = useState<Scene[]>([]);
  const [finalStyles, setFinalStyles] = useState<StyleOptions | null>(null);
  const [previewVideoUrl, setPreviewVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setUser(session?.user ?? null);
    
    if (session?.user) {
      const tier = await getUserTier();
      setUserTier(tier.role);
      const admin = await isAdmin();
      setIsUserAdmin(admin);
    }
    
    setLoading(false);
  };

  async function handleLogout() {
    await signOut();
    router.push("/");
  }

  const handleAnalysisComplete = (result: VideoAnalysisResult) => {
    setAnalysisResult(result);
    setCurrentStep(2);
  };

  const handleHookSelect = (hookId: string) => {
    setSelectedHookId(hookId);
  };

  const handleScriptSelect = (scriptId: string) => {
    setSelectedScriptId(scriptId);
  };

  const handleScriptGeneration = () => {
    if (selectedHookId && selectedScriptId && analysisResult) {
      // In a real implementation, we would combine the hook and script here
      // and update the scenes accordingly. For now, we'll proceed to the scene editor.
      setCurrentStep(3);
    }
  };

  const handleScenesComplete = (script: string, scenes: Scene[]) => {
    setEditedScenes(scenes);
    setCurrentStep(4);
  };

  const handleStylesComplete = (styles: StyleOptions) => {
    setFinalStyles(styles);
    setCurrentStep(5);
  };

  const handlePreviewComplete = (videoUrl: string) => {
    setPreviewVideoUrl(videoUrl);
    setCurrentStep(6);
  };

  // Helper to transform strings to Hooks/Scripts for the component
  const getHooks = (): Hook[] => {
    if (!analysisResult?.hookOptions) return [];
    return analysisResult.hookOptions.map((text, index) => ({
      id: `hook-${index}`,
      text
    }));
  };

  const getScripts = (): ScriptVersion[] => {
    if (!analysisResult?.scriptOptions) return [];
    return analysisResult.scriptOptions.map((opt) => ({
      id: opt.id,
      title: `Option ${opt.id.replace('opt', '')}`,
      text: opt.content
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500" />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Head>
        <title>Revidify - Transform Videos with AI</title>
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
        <header className="border-b border-white/20 bg-neutral-900 backdrop-blur-md sticky top-0 z-20">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <span className="font-bold text-2xl bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent font-['Outfit']">
                revidify
              </span>
            </Link>

            <div className="flex items-center gap-6">
              {user && (
                <>
                  <TierBadge tier={userTier} size="sm" />
                  <TokenBalanceDisplay />
                  {isUserAdmin && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push("/admin/users")}
                      className="border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/10"
                    >
                      <Crown className="h-4 w-4 mr-2" />
                      Admin
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push("/pricing")}
                    className="border-purple-500/50 text-purple-400 hover:bg-purple-500/10"
                  >
                    <Crown className="h-4 w-4 mr-2" />
                    Upgrade
                  </Button>
                </>
              )}
              
              {user && (
                <div className="flex items-center gap-2">
                  <Link href="/projects">
                    <Button variant="ghost" className="text-white hover:bg-white/10">
                      My Projects
                    </Button>
                  </Link>
                  <Link href="/profile">
                    <Button variant="ghost" className="text-white hover:bg-white/10">
                      <User className="h-4 w-4 mr-2" />
                      Profile
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    onClick={handleLogout}
                    className="text-red-300 hover:text-red-200 hover:bg-white/10"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-12">
          {currentStep === 1 && (
            <VideoUrlInput onAnalysisComplete={handleAnalysisComplete} />
          )}

          {currentStep === 2 && analysisResult && (
            <HookScriptSelector
              originalScript={analysisResult.originalScript || ""}
              hooks={getHooks()}
              scripts={getScripts()}
              selectedHook={selectedHookId}
              selectedScript={selectedScriptId}
              onHookSelect={handleHookSelect}
              onScriptSelect={handleScriptSelect}
              onGenerate={handleScriptGeneration}
              videoConfig={{
                platform: analysisResult.platform || "tiktok",
                dimensions: analysisResult.aspectRatio || "9:16",
                style: analysisResult.imageStyle || "cinematic",
                type: analysisResult.videoType || "explainer",
                tone: analysisResult.tone || "engaging",
                duration: analysisResult.targetDuration || 60,
              }}
            />
          )}

          {currentStep === 3 && selectedScriptId && analysisResult && (
            <ScriptEditor
              projectId={analysisResult.projectId}
              script={getScripts().find(s => s.id === selectedScriptId)?.text || ""}
              scenes={analysisResult.scenes}
              originalScript={analysisResult.originalScript}
              aspectRatio={analysisResult.aspectRatio}
              onConfirm={handleScenesComplete}
              onBack={() => setCurrentStep(2)}
            />
          )}

          {currentStep === 4 && editedScenes.length > 0 && (
            <StyleCustomizer
              initialStyles={{
                theme: "dark",
                imageStyle: analysisResult?.imageStyle || "cinematic",
                voiceId: "rachel",
                voiceoverStyle: "professional",
                music: "none",
                transitionSpeed: 1,
                musicVolume: 50,
                captionStyle: "modern",
                captionPosition: "bottom",
                captionSize: "medium",
                aspectRatio: analysisResult?.aspectRatio || "9:16",
                stillMotion: "zoom-in",
                transition: "fade",
                captionSettings: {
                  fontStyle: "clean-sans",
                  fontSize: 24,
                  fontWeight: "bold",
                  fontColor: "#FFFFFF",
                  position: "bottom",
                  textShadow: { enabled: true, color: "#000000", blur: 4, offset: 2 },
                  stroke: { enabled: true, color: "#000000", width: 2 }
                }
              }}
              onConfirm={handleStylesComplete}
              onBack={() => setCurrentStep(3)}
            />
          )}

          {currentStep === 5 && finalStyles && editedScenes.length > 0 && (
            <VideoPreview
              scenes={editedScenes}
              styles={finalStyles}
              aspectRatio={analysisResult?.aspectRatio || "9:16"}
              onGenerateFinal={() => setCurrentStep(6)}
              onEditScript={() => setCurrentStep(3)}
              onEditVoiceMusic={() => setCurrentStep(4)}
              onEditCaptions={() => setCurrentStep(4)}
              onBack={() => setCurrentStep(4)}
            />
          )}

          {currentStep === 6 && (
            <VideoGenerator
              projectId={analysisResult?.projectId || ""}
              onStartNew={() => {
                setAnalysisResult(null);
                setCurrentStep(1);
              }}
              onViewProjects={() => router.push("/projects")}
            />
          )}
        </main>

        <footer className="fixed bottom-0 left-0 right-0 bg-neutral-900 backdrop-blur-sm border-t border-white/10 py-4 z-10">
          <div className="container mx-auto px-4 text-center text-sm text-gray-400">
            © 2025 Revidify. Transform videos with AI.
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}