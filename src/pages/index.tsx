import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import Head from "next/head";
import { VideoUrlInput } from "@/components/VideoUrlInput";
import { ScriptEditor } from "@/components/ScriptEditor";
import StyleCustomizer from "@/components/StyleCustomizer";
import VideoPreview from "@/components/VideoPreview";
import VideoGenerator from "@/components/VideoGenerator";
import { HookScriptSelector } from "@/components/HookScriptSelector";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Layout, LogOut, User, Zap, Edit, Palette, Music } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { VideoAnalysisResult, VideoGenerationRequest, Scene, StyleOptions } from "@/types";

export default function Home() {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<VideoAnalysisResult | null>(null);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [script, setScript] = useState("");
  const [styleOptions, setStyleOptions] = useState<StyleOptions>({
    theme: "dark",
    imageStyle: "cinematic",
    voiceId: "21m00Tcm4TlvDq8ikWAM",
    voiceoverStyle: "professional",
    music: "upbeat",
    transitionSpeed: 1,
    musicVolume: 0.1,
    captionStyle: "modern",
    captionPosition: "center",
    captionSize: "medium",
    aspectRatio: "9:16",
    stillMotion: "cinematic",
    transition: "fade",
    captionSettings: {
      fontStyle: "bold-impact",
      fontSize: 24,
      fontWeight: "bold",
      fontColor: "#FFFFFF",
      position: "center",
      textShadow: {
        enabled: true,
        color: "#000000",
        blur: 4,
        offset: 2
      },
      stroke: {
        enabled: true,
        color: "#000000",
        width: 2
      }
    }
  });
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/auth/signin");
  };

  const handleAnalysisComplete = (result: VideoAnalysisResult) => {
    setAnalysisResult(result);
    setStyleOptions(prev => ({
      ...prev,
      imageStyle: result.imageStyle,
      videoType: result.videoType,
      videoTone: result.videoTone,
      aspectRatio: result.aspectRatio,
      targetDuration: result.targetDuration,
      contentInstructions: result.contentInstructions,
    }));
    setStep(1);
  };

  const handleHookScriptComplete = (selectedHook: string, selectedScript: string) => {
    if (!analysisResult) return;
    
    const fullScript = `${selectedHook}\n\n${selectedScript}`;
    setScript(fullScript);
    
    const initialScenes: Scene[] = [
      {
        id: "1",
        index: 0,
        description: selectedHook,
        duration: 5,
        narration: selectedHook,
        movement: "static"
      },
      ...selectedScript.split('. ').slice(0, 4).map((sentence, idx) => ({
        id: String(idx + 2),
        index: idx + 1,
        description: sentence,
        duration: 5,
        narration: sentence,
        movement: "static"
      }))
    ];
    
    setScenes(initialScenes);
    setStep(2);
  };

  const handleScriptUpdate = (newScript: string, newScenes: Scene[]) => {
    setScript(newScript);
    setScenes(newScenes);
    setStep(3);
  };

  const handleStyleUpdate = (newStyles: StyleOptions) => {
    setStyleOptions(newStyles);
    setStep(4);
  };

  const handleGenerationComplete = (url: string) => {
    console.log("Video generated:", url);
    toast({
      title: "Success!",
      description: "Your video has been generated successfully.",
    });
  };

  const videoTypes = [
    { emoji: "🏛️", label: "History" },
    { emoji: "🔬", label: "Science" },
    { emoji: "💪", label: "Motivational" },
    { emoji: "✈️", label: "Travel" },
    { emoji: "🏋️", label: "Fitness" },
    { emoji: "👨‍🍳", label: "Cooking" },
    { emoji: "🎨", label: "Art" },
    { emoji: "💡", label: "Fun Facts" },
    { emoji: "📋", label: "How To" },
    { emoji: "⚡", label: "Life Hacks" },
    { emoji: "🐉", label: "Fantasy" }
  ];

  const artStyles = [
    { name: "Cinematic", gradient: "from-gray-900 to-blue-900" },
    { name: "Minimal", gradient: "from-gray-100 to-gray-300" },
    { name: "Vibrant", gradient: "from-red-500 to-yellow-400" },
    { name: "Documentary", gradient: "from-gray-700 to-gray-500" },
    { name: "Animated", gradient: "from-purple-400 to-indigo-600" },
    { name: "Artistic", gradient: "from-pink-400 to-rose-600" },
    { name: "Anime", gradient: "from-pink-300 to-purple-500" },
    { name: "Scary", gradient: "from-gray-900 to-black" },
    { name: "Watercolor", gradient: "from-cyan-300 to-blue-400" },
    { name: "Pixel Art", gradient: "from-green-500 to-teal-400" },
    { name: "Tattoo Flash", gradient: "from-orange-500 to-red-600" },
    { name: "Classic Movie", gradient: "from-gray-400 to-gray-600" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 text-white selection:bg-cyan-500/30">
      <Head>
        <title>Revidify - AI Video Generator</title>
        <meta name="description" content="Transform any video into viral content with AI" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-gray-900/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
              Revidify
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <Link href="/features">
              <Button variant="ghost" className="text-white hover:text-cyan-400 hover:bg-white/5">
                Features
              </Button>
            </Link>
            <Link href="/pricing">
              <Button variant="ghost" className="text-white hover:text-cyan-400 hover:bg-white/5">
                Pricing
              </Button>
            </Link>
            <Link href="/how-it-works">
              <Button variant="ghost" className="text-white hover:text-cyan-400 hover:bg-white/5">
                How It Works
              </Button>
            </Link>
            {user ? (
              <>
                <Link href="/projects">
                  <Button variant="ghost" className="text-white hover:text-cyan-400 hover:bg-white/5">
                    <Layout className="w-4 h-4 mr-2" />
                    My Projects
                  </Button>
                </Link>
                <ThemeSwitch />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                      <User className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuItem>
                      <Link href="/profile" className="flex w-full">
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleSignOut}>
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Link href="/auth/signin">
                <Button variant="default" className="bg-cyan-500 hover:bg-cyan-600">
                  Sign In
                </Button>
              </Link>
            )}
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 pt-24 pb-12">
        {step === 0 && (
          <>
            <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="text-center mb-12">
                <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400">
                  Transform Any Video<br />Into Viral Content
                </h1>
                <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-8">
                  Paste a YouTube, Instagram, or TikTok URL. Our AI analyzes the content, 
                  writes a new viral script, and generates a fresh video in minutes.
                </p>
              </div>
              <VideoUrlInput onAnalysisComplete={handleAnalysisComplete} />
            </div>

            {/* Process Section */}
            <div className="max-w-6xl mx-auto mt-32 mb-20">
              <div className="text-center mb-12">
                <h2 className="text-4xl font-bold mb-4">Simple 6-step process</h2>
                <p className="text-xl text-gray-300">From paste to post in minutes</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
                <div className="text-center">
                  <div className="w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-4">
                    1
                  </div>
                  <h3 className="font-semibold mb-2">Paste & Configure</h3>
                  <p className="text-gray-400 text-sm">Drop video link and set preferences</p>
                </div>

                <div className="text-center">
                  <div className="w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-4">
                    2
                  </div>
                  <h3 className="font-semibold mb-2">Choose Hook & Script</h3>
                  <p className="text-gray-400 text-sm">Pick from 6 viral hooks and scripts</p>
                </div>

                <div className="text-center">
                  <div className="w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-4">
                    3
                  </div>
                  <h3 className="font-semibold mb-2">Edit Scenes</h3>
                  <p className="text-gray-400 text-sm">Customize scripts and regenerate images</p>
                </div>

                <div className="text-center">
                  <div className="w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-4">
                    4
                  </div>
                  <h3 className="font-semibold mb-2">Add Voice & Music</h3>
                  <p className="text-gray-400 text-sm">Choose from 25 voices and 15 genres</p>
                </div>

                <div className="text-center">
                  <div className="w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-4">
                    5
                  </div>
                  <h3 className="font-semibold mb-2">Customize Captions</h3>
                  <p className="text-gray-400 text-sm">Style fonts, colors, and positioning</p>
                </div>

                <div className="text-center">
                  <div className="w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-4">
                    6
                  </div>
                  <h3 className="font-semibold mb-2">Generate & Export</h3>
                  <p className="text-gray-400 text-sm">Download in 1080p HD</p>
                </div>
              </div>
            </div>

            {/* Features Grid */}
            <div className="max-w-6xl mx-auto mb-20">
              <div className="text-center mb-12">
                <h2 className="text-4xl font-bold mb-4">Everything you need to create viral videos</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors">
                  <Zap className="w-8 h-8 text-cyan-400 mb-4" />
                  <h3 className="font-semibold mb-2">AI-Powered Scripts</h3>
                  <p className="text-sm text-gray-400">6 unique script versions with viral hooks from our 500+ library</p>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors">
                  <Edit className="w-8 h-8 text-cyan-400 mb-4" />
                  <h3 className="font-semibold mb-2">Scene Editor</h3>
                  <p className="text-sm text-gray-400">Edit scripts, regenerate images, add 5-10s animations</p>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors">
                  <Palette className="w-8 h-8 text-cyan-400 mb-4" />
                  <h3 className="font-semibold mb-2">12 Art Styles</h3>
                  <p className="text-sm text-gray-400">Cinematic, Anime, Watercolor, Pixel Art, and 8 more</p>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors">
                  <Music className="w-8 h-8 text-cyan-400 mb-4" />
                  <h3 className="font-semibold mb-2">25 AI Voices</h3>
                  <p className="text-sm text-gray-400">Premium ElevenLabs voices + 15 music genres or custom AI music</p>
                </div>
              </div>
            </div>

            {/* Video Types Section */}
            <div className="max-w-6xl mx-auto mb-20">
              <div className="text-center mb-12">
                <h2 className="text-4xl font-bold mb-4">Create any type of content</h2>
                <p className="text-xl text-gray-300">Tell us your video type and we'll optimize accordingly</p>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                {videoTypes.map((type) => (
                  <div
                    key={type.label}
                    className="bg-white/10 border border-white/20 px-6 py-3 rounded-full text-base font-medium hover:bg-white/20 transition-colors"
                  >
                    <span className="mr-2">{type.emoji}</span>
                    {type.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Art Styles Showcase */}
            <div className="max-w-6xl mx-auto mb-20 bg-white/5 border border-white/10 rounded-3xl p-12">
              <div className="text-center mb-12">
                <h2 className="text-4xl font-bold mb-4">12 stunning art styles</h2>
                <p className="text-xl text-gray-300">Every scene rendered in your chosen aesthetic</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {artStyles.map((style) => (
                  <div key={style.name} className="text-center">
                    <div className={`aspect-square rounded-xl bg-gradient-to-br ${style.gradient} mb-2`}></div>
                    <span className="text-sm text-gray-300">{style.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA Section */}
            <div className="max-w-4xl mx-auto mt-20 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-white/10 rounded-3xl p-12 text-center">
              <h2 className="text-4xl font-bold mb-4">Ready to create your first video?</h2>
              <p className="text-xl text-gray-300 mb-8">
                Start with 1 free video and 60 tokens. No credit card required.
              </p>
              <Link href="/auth/signup">
                <Button size="lg" className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-white font-semibold px-8 py-6 text-lg">
                  Start Creating Free
                </Button>
              </Link>
              <p className="text-sm text-gray-400 mt-6">
                Credits roll over monthly • 5 min max videos • 25 AI voices
              </p>
            </div>
          </>
        )}

        {step === 1 && analysisResult && (
          <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
             <HookScriptSelector
              analysisResult={analysisResult}
              onComplete={handleHookScriptComplete}
              onBack={() => setStep(0)}
            />
          </div>
        )}

        {step === 2 && (
          <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <ScriptEditor
              script={script}
              scenes={scenes}
              onConfirm={handleScriptUpdate}
              onBack={() => setStep(1)}
              originalScript={analysisResult?.originalScript}
              aspectRatio={styleOptions.aspectRatio}
              projectId={analysisResult?.projectId}
            />
          </div>
        )}

        {step === 3 && (
          <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <StyleCustomizer
              initialStyles={styleOptions}
              onConfirm={handleStyleUpdate}
              onBack={() => setStep(2)}
            />
          </div>
        )}

        {step === 4 && (
          <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <VideoPreview
              scenes={scenes}
              styles={styleOptions}
              aspectRatio={styleOptions.aspectRatio || "9:16"}
              onEditScript={() => setStep(2)}
              onEditVoiceMusic={() => setStep(3)}
              onEditCaptions={() => setStep(3)}
              onGenerateFinal={() => setStep(5)}
              onBack={() => setStep(3)}
            />
          </div>
        )}

        {step === 5 && analysisResult && (
          <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <VideoGenerator
              projectId={analysisResult.projectId}
              onStartNew={() => setStep(0)}
              onViewProjects={() => router.push("/projects")}
            />
          </div>
        )}
      </main>
    </div>
  );
}