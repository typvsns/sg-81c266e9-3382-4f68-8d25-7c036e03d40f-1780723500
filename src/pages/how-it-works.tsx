import React from "react";
import Head from "next/head";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight } from "lucide-react";

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 text-white">
      <Head>
        <title>How It Works - Revidify</title>
        <meta name="description" content="Learn how Revidify transforms any video into viral content with AI" />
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
            <Link href="/auth/signin">
              <Button className="bg-cyan-500 hover:bg-cyan-600">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 pt-24 pb-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400">
            How Revidify Works
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            From paste to post in 6 simple steps. Full creative control at every stage.
          </p>
        </div>

        {/* Steps */}
        <div className="max-w-5xl mx-auto space-y-16">
          {/* Step 1 */}
          <div className="border-b border-white/10 pb-16">
            <div className="flex items-start gap-6 mb-6">
              <div className="flex-shrink-0 text-5xl font-bold text-cyan-400/50 font-mono">
                01
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-4">Paste & Configure</h2>
                <p className="text-gray-300 text-lg mb-4">
                  Paste any video link from TikTok, YouTube, Instagram, or YouTube Shorts. Configure:
                </p>
                <ul className="space-y-3 text-gray-300">
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Platform:</strong> YouTube, Instagram, TikTok, YouTube Shorts</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Dimensions:</strong> Vertical (9:16), Horizontal (16:9), Square (1:1)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Art Style:</strong> 12 styles (Cinematic, Anime, Watercolor, Pixel Art...)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Video Type:</strong> History, Science, Motivational, Travel, and 7 more</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Tone:</strong> Friendly, Formal, Funny, Scary, Educational, Inspirational, Interesting</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Duration:</strong> 30 seconds to 5 minutes max</span>
                  </li>
                </ul>
                <div className="mt-4 bg-cyan-400/10 border border-cyan-400/20 rounded-lg p-4">
                  <p className="text-cyan-400 text-sm">
                    💡 Videos longer than 5 minutes are automatically summarized.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="border-b border-white/10 pb-16">
            <div className="flex items-start gap-6 mb-6">
              <div className="flex-shrink-0 text-5xl font-bold text-cyan-400/50 font-mono">
                02
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-4">Choose Your Hook & Script</h2>
                <p className="text-gray-300 text-lg mb-4">
                  AI analyzes your video and generates options:
                </p>
                <ul className="space-y-3 text-gray-300">
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>6 Hook Options:</strong> Opening lines powered by 500+ viral hooks library. Capture attention in the first 3 seconds.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>6 Script Versions:</strong> Complete rewrites with different approaches. Expand to read full scripts.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Original Script:</strong> View the transcription for reference anytime.</span>
                  </li>
                </ul>
                <p className="text-gray-300 mt-4">
                  Use tabs to switch between Original, Hooks, and New Script options.
                </p>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="border-b border-white/10 pb-16">
            <div className="flex items-start gap-6 mb-6">
              <div className="flex-shrink-0 text-5xl font-bold text-cyan-400/50 font-mono">
                03
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-4">Edit Scenes & Add Animation</h2>
                <p className="text-gray-300 text-lg mb-4">
                  Your script is split into scenes with AI-generated images:
                </p>
                <ul className="space-y-3 text-gray-300">
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Edit Script:</strong> Modify anytime. Updating regenerates all images.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Regenerate Images:</strong> First regen per scene is FREE. Additional: 5 tokens.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Animate Scenes:</strong> 5-second (30 tokens) or 10-second (60 tokens) video clips.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Animation Prompts:</strong> AI suggests motion—edit to customize exactly how scenes animate.</span>
                  </li>
                </ul>
                <p className="text-gray-300 mt-4">
                  Use bulk buttons: "Generate All Images" or "Generate All Animations"
                </p>
              </div>
            </div>
          </div>

          {/* Step 4 */}
          <div className="border-b border-white/10 pb-16">
            <div className="flex items-start gap-6 mb-6">
              <div className="flex-shrink-0 text-5xl font-bold text-cyan-400/50 font-mono">
                04
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-4">Customize Voice, Music & Style</h2>
                <p className="text-gray-300 text-lg mb-4">
                  Complete audio and visual customization:
                </p>
                <ul className="space-y-3 text-gray-300">
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>25 AI Voices:</strong> Premium ElevenLabs. Preview samples before selecting.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Background Music:</strong> 15 genres OR describe custom music for AI to generate.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Still Image Motion:</strong> Ken Burns effects (Zoom In, Pan, Cinematic) for non-animated scenes.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Transitions:</strong> Fade, Slide, Cube, Flip, or Wipe between scenes.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Captions:</strong> 8 fonts, custom size/color, shadow, stroke. Live preview.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Step 5 */}
          <div className="border-b border-white/10 pb-16">
            <div className="flex items-start gap-6 mb-6">
              <div className="flex-shrink-0 text-5xl font-bold text-cyan-400/50 font-mono">
                05
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-4">Preview Your Video</h2>
                <p className="text-gray-300 text-lg mb-4">
                  Watch your complete video with all elements:
                </p>
                <ul className="space-y-3 text-gray-300">
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span>Scene images with motion effects</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span>Animated video clips (if created)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span>Transitions between scenes</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span>Voiceover narration</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span>Background music (mixed lower than voice)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span>Styled captions with timing</span>
                  </li>
                </ul>
                <p className="text-gray-300 mt-4">
                  <strong>Not quite right?</strong> Jump back to edit Script & Scenes, Voice & Music, or Captions—then regenerate preview.
                </p>
              </div>
            </div>
          </div>

          {/* Step 6 */}
          <div className="pb-16">
            <div className="flex items-start gap-6 mb-6">
              <div className="flex-shrink-0 text-5xl font-bold text-cyan-400/50 font-mono">
                06
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-4">Export & Download</h2>
                <p className="text-gray-300 text-lg mb-4">
                  Generate your final video:
                </p>
                <ul className="space-y-3 text-gray-300">
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Resolution:</strong> 1080p HD</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Format:</strong> MP4 (H.264 video, AAC audio)</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Aspect Ratio:</strong> Your selected dimensions (9:16, 16:9, or 1:1)</span>
                  </li>
                </ul>
                <p className="text-gray-300 mt-4">
                  Watch progress as your video renders. Download instantly or start new project.
                </p>
                <div className="mt-4 bg-cyan-400/10 border border-cyan-400/20 rounded-lg p-4">
                  <p className="text-cyan-400 text-sm">
                    💾 Projects auto-save from Step 2. Resume anytime from "My Projects."
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-20 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-white/10 rounded-3xl p-12 text-center">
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
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 mt-20">
        <div className="container mx-auto px-4 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} Revidify. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}