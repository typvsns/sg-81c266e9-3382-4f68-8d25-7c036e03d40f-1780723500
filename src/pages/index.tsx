import Head from "next/head";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Sparkles, Zap, Rocket } from "lucide-react";

// Client-only navigation component to prevent hydration issues
const ClientNavigation = dynamic(
  () => import("react").then(() => {
    const { useState, useEffect } = require("react");
    const { useRouter } = require("next/router");
    const { supabase } = require("@/integrations/supabase/client");
    
    return function Navigation() {
      const router = useRouter();
      const [user, setUser] = useState<any>(null);
      const [mounted, setMounted] = useState(false);

      useEffect(() => {
        setMounted(true);
        supabase.auth.getUser().then(({ data: { user } }) => {
          setUser(user);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
          setUser(session?.user ?? null);
        });

        return () => subscription.unsubscribe();
      }, []);

      if (!mounted) {
        return (
          <div className="flex items-center gap-4">
            <div className="w-20 h-10 bg-gray-800/50 rounded animate-pulse" />
            <div className="w-20 h-10 bg-gray-800/50 rounded animate-pulse" />
          </div>
        );
      }

      return (
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Button
                variant="ghost"
                onClick={() => router.push("/projects")}
                className="text-white hover:text-cyan-400"
              >
                Projects
              </Button>
              <Button
                onClick={() => router.push("/create")}
                className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600"
              >
                Create Video
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                onClick={() => router.push("/auth/signin")}
                className="text-white hover:text-cyan-400"
              >
                Sign In
              </Button>
              <Button
                onClick={() => router.push("/auth/signup")}
                className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600"
              >
                Get Started
              </Button>
            </>
          )}
        </div>
      );
    };
  }),
  { ssr: false }
);

export default function LandingPage() {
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
              <ClientNavigation />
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

          {/* CTA Section */}
          <div className="mt-20 text-center bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 rounded-2xl p-12">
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