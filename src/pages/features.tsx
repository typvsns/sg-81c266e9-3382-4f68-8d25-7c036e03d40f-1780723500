import React from "react";
import Head from "next/head";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowLeft, Zap, Edit, Palette, Music, Video, Clock, Globe, Shield, Layers, FileText, Users, BarChart } from "lucide-react";

export default function Features() {
  const features = [
    {
      icon: <Zap className="w-8 h-8" />,
      title: "AI-Powered Scripts",
      description: "6 unique script versions generated from your source video. Each approach optimized for virality.",
      tokens: "Included in analysis"
    },
    {
      icon: <Edit className="w-8 h-8" />,
      title: "Scene Editor",
      description: "Edit scripts, regenerate images, adjust timing. First image regen per scene is FREE.",
      tokens: "5 tokens per additional image"
    },
    {
      icon: <Palette className="w-8 h-8" />,
      title: "12 Art Styles",
      description: "Cinematic, Anime, Watercolor, Pixel Art, Tattoo Flash, Scary, and 6 more stunning styles.",
      tokens: "Included"
    },
    {
      icon: <Music className="w-8 h-8" />,
      title: "25 AI Voices",
      description: "Premium ElevenLabs voices with natural delivery. Multiple accents and tones available.",
      tokens: "Included in generation"
    },
    {
      icon: <Video className="w-8 h-8" />,
      title: "Scene Animation",
      description: "Transform static images into 5-10 second video clips. AI suggests motion prompts you can customize.",
      tokens: "30 tokens (5s) / 60 tokens (10s)"
    },
    {
      icon: <Music className="w-8 h-8" />,
      title: "AI Music Generation",
      description: "Generate custom background music or choose from 15 genres. Adjust volume independently.",
      tokens: "10 tokens per track"
    },
    {
      icon: <FileText className="w-8 h-8" />,
      title: "500+ Viral Hooks",
      description: "AI draws from a library of 500+ proven viral hooks. Capture attention in the first 3 seconds.",
      tokens: "Included"
    },
    {
      icon: <Clock className="w-8 h-8" />,
      title: "Flexible Duration",
      description: "Choose 30 seconds to 5 minutes. Videos longer than 5 min are auto-summarized.",
      tokens: "Based on final length"
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: "Multi-Platform Support",
      description: "Fetch from YouTube, TikTok, Instagram, YouTube Shorts. Export in any aspect ratio.",
      tokens: "Included"
    },
    {
      icon: <Layers className="w-8 h-8" />,
      title: "Caption Customization",
      description: "Choose font style, size, color, position, shadows, and stroke. Preview in real-time.",
      tokens: "Included"
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Project Management",
      description: "Save unlimited projects. Resume editing anytime. Download videos in 1080p HD.",
      tokens: "Included"
    },
    {
      icon: <BarChart className="w-8 h-8" />,
      title: "Token System",
      description: "Pay only for what you use. Credits roll over monthly. No waste, no subscriptions.",
      tokens: "See pricing"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 text-white">
      <Head>
        <title>Features - Revidify</title>
        <meta name="description" content="Explore all the powerful features of Revidify's AI video generation platform" />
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
            <Link href="/features">
              <Button variant="ghost" className="text-cyan-400 hover:text-cyan-300 hover:bg-white/5">
                Features
              </Button>
            </Link>
            <Link href="/auth/signin">
              <Button variant="default" className="bg-cyan-500 hover:bg-cyan-600">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 pt-24 pb-12">
        {/* Back Button */}
        <Link href="/">
          <Button variant="ghost" className="mb-8 text-white hover:text-cyan-400 hover:bg-white/5">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400">
            Everything you need to create viral videos
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Powerful AI tools, flexible customization, and transparent token-based pricing. 
            Pay only for what you use—no monthly subscriptions.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
            >
              <div className="text-cyan-400 mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-400 mb-4">{feature.description}</p>
              <div className="text-sm text-cyan-400 font-medium">{feature.tokens}</div>
            </div>
          ))}
        </div>

        {/* Token Cost Reference */}
        <div className="max-w-4xl mx-auto bg-white/5 border border-white/10 rounded-xl p-8 mb-12">
          <h2 className="text-3xl font-bold mb-6 text-center">Token Cost Reference</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Video Analysis + 6 Scripts</span>
                <span className="text-cyan-400 font-semibold">~100 tokens</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Image Generation (per scene)</span>
                <span className="text-cyan-400 font-semibold">5 tokens</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">5-second Animation</span>
                <span className="text-cyan-400 font-semibold">30 tokens</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">10-second Animation</span>
                <span className="text-cyan-400 font-semibold">60 tokens</span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-300">AI Music Generation</span>
                <span className="text-cyan-400 font-semibold">10 tokens</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Voice Generation (included)</span>
                <span className="text-cyan-400 font-semibold">Free</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">Final Video Assembly</span>
                <span className="text-cyan-400 font-semibold">~50 tokens</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-300">1080p HD Export</span>
                <span className="text-cyan-400 font-semibold">Included</span>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-white/10 rounded-3xl p-12 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to start creating?</h2>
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
      </main>
    </div>
  );
}