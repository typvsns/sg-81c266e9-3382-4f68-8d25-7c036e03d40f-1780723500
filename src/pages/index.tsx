import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Sparkles, Zap, Rocket, Video, Wand2, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export default function LandingPage() {
  const [mounted, setMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthenticated(!!session);
    };
    
    checkAuth();
  }, []);

  return (
    <>
      <Head>
        <title>Revidify - AI Video Remixing Platform</title>
        <meta
          name="description"
          content="Transform any video into viral content with AI-powered remixing. Paste. Remix. Post!"
        />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900">
        {/* Navigation */}
        <nav className="border-b border-white/10 backdrop-blur-sm bg-black/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link href="/" className="flex items-center space-x-2">
                <div className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                  revidify
                </div>
              </Link>
              <div className="flex items-center gap-4">
                {!mounted ? (
                  <>
                    <div className="w-20 h-10 bg-gray-800/50 rounded animate-pulse" />
                    <div className="w-20 h-10 bg-gray-800/50 rounded animate-pulse" />
                  </>
                ) : isAuthenticated ? (
                  <>
                    <Link href="/create">
                      <Button variant="ghost" className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10">
                        Create
                      </Button>
                    </Link>
                    <Link href="/profile">
                      <Button variant="ghost" className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10">
                        Profile
                      </Button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/auth/signin">
                      <Button variant="ghost" className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10">
                        Sign In
                      </Button>
                    </Link>
                    <Link href="/auth/signup">
                      <Button className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600">
                        Sign Up
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center space-y-8">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-7xl font-bold text-white">
                Transform Videos with{" "}
                <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                  AI Magic
                </span>
              </h1>
              <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto">
                Paste. Remix. Post! Turn any video into viral content in minutes.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/signup">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 text-lg px-8 py-6"
                >
                  <Rocket className="mr-2 h-5 w-5" />
                  Start Creating Free
                </Button>
              </Link>
              <Link href="/how-it-works">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-cyan-500 text-cyan-400 hover:bg-cyan-500/10 text-lg px-8 py-6"
                >
                  See How It Works
                </Button>
              </Link>
            </div>
          </div>

          {/* Features Grid */}
          <div className="mt-20 grid md:grid-cols-3 gap-8">
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white">AI-Powered Remixing</h3>
              <p className="text-gray-400">
                Advanced AI analyzes and transforms your videos into engaging content automatically.
              </p>
            </div>

            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Zap className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white">Lightning Fast</h3>
              <p className="text-gray-400">
                Create professional-quality videos in minutes, not hours. Simple 4-step process.
              </p>
            </div>

            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4">
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white">Multi-Platform Ready</h3>
              <p className="text-gray-400">
                Optimize for YouTube, Instagram, TikTok, and YouTube Shorts with one click.
              </p>
            </div>
          </div>

          {/* Our Process Section */}
          <div className="mt-32">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
                Our <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">Process</span>
              </h2>
              <p className="text-xl text-gray-300">
                From video URL to viral content in 4 simple steps
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="relative">
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4 h-full">
                  <div className="flex items-center justify-between">
                    <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
                      <Video className="h-6 w-6 text-white" />
                    </div>
                    <span className="text-5xl font-bold text-white/10">1</span>
                  </div>
                  <h3 className="text-xl font-semibold text-white">Paste URL</h3>
                  <p className="text-gray-400">
                    Simply paste your YouTube, Instagram, or TikTok video URL
                  </p>
                </div>
              </div>

              <div className="relative">
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4 h-full">
                  <div className="flex items-center justify-between">
                    <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                      <Wand2 className="h-6 w-6 text-white" />
                    </div>
                    <span className="text-5xl font-bold text-white/10">2</span>
                  </div>
                  <h3 className="text-xl font-semibold text-white">AI Analysis</h3>
                  <p className="text-gray-400">
                    Our AI analyzes the video and generates multiple script options
                  </p>
                </div>
              </div>

              <div className="relative">
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4 h-full">
                  <div className="flex items-center justify-between">
                    <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                      <Sparkles className="h-6 w-6 text-white" />
                    </div>
                    <span className="text-5xl font-bold text-white/10">3</span>
                  </div>
                  <h3 className="text-xl font-semibold text-white">Customize</h3>
                  <p className="text-gray-400">
                    Choose your style, edit the script, and preview your creation
                  </p>
                </div>
              </div>

              <div className="relative">
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 space-y-4 h-full">
                  <div className="flex items-center justify-between">
                    <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                      <Download className="h-6 w-6 text-white" />
                    </div>
                    <span className="text-5xl font-bold text-white/10">4</span>
                  </div>
                  <h3 className="text-xl font-semibold text-white">Download & Share</h3>
                  <p className="text-gray-400">
                    Export your video and share it across all your platforms
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-32 text-center bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 rounded-2xl p-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Go Viral?
            </h2>
            <p className="text-xl text-gray-300 mb-8">
              Join thousands of creators transforming their content with AI
            </p>
            <Link href="/auth/signup">
              <Button
                size="lg"
                className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 text-lg px-8 py-6"
              >
                Get Started Now - It's Free
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}