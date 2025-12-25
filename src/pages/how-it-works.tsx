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
            Transform any video into viral content in 6 simple steps. No editing experience required.
          </p>
        </div>

        {/* Steps */}
        <div className="max-w-5xl mx-auto space-y-12">
          {/* Step 1 */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8">
            <div className="flex items-start gap-6 mb-6">
              <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-cyan-400 to-purple-500 rounded-xl flex items-center justify-center text-2xl font-bold">
                01
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-3">Paste & Configure</h2>
                <p className="text-gray-300 text-lg mb-4">
                  Start by pasting a video URL or uploading a file, then configure your preferences:
                </p>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Platform:</strong> YouTube, Instagram, TikTok, or YouTube Shorts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Dimensions:</strong> Vertical (9:16), Horizontal (16:9), or Square (1:1)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>12 Art Styles:</strong> Cinematic, Minimal, Vibrant, Documentary, Animated, Artistic, Anime, Scary, Watercolor, Pixel Art, Tattoo Flash, Classic Movie</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>11 Video Types:</strong> History, Science, Motivational, Travel, Fitness, Art, Fun Facts, How To, Life Hacks, Cooking, Fantasy</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Content Instructions:</strong> Describe what the video is about or what you'd like to change (optional)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>7 Tones:</strong> Friendly, Formal, Funny, Scary, Interesting, Educational, Inspirational</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Duration:</strong> 30s, 45s, 1min, 1.5min, 3min, or 5min (max)</span>
                  </li>
                </ul>
                <p className="text-sm text-gray-400 mt-4 italic">
                  Note: Videos longer than 5 minutes will be automatically summarized to fit within the 5-minute maximum output length.
                </p>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8">
            <div className="flex items-start gap-6 mb-6">
              <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-cyan-400 to-purple-500 rounded-xl flex items-center justify-center text-2xl font-bold">
                02
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-3">Choose Hook & Script</h2>
                <p className="text-gray-300 text-lg mb-4">
                  AI generates multiple options based on your source video and configuration:
                </p>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>6 Hook Options:</strong> Attention-grabbing opening lines generated from 500+ viral hooks library</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>6 Script Versions:</strong> Each with a different approach, length, and style</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Original Reference:</strong> View the transcription from your source video</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Expandable Cards:</strong> Preview each option, then select your favorite hook and script</span>
                  </li>
                </ul>
                <p className="text-sm text-gray-400 mt-4">
                  The AI combines your selected hook and script, then automatically splits them into scenes for the next step.
                </p>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8">
            <div className="flex items-start gap-6 mb-6">
              <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-cyan-400 to-purple-500 rounded-xl flex items-center justify-center text-2xl font-bold">
                03
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-3">Edit Script & Scenes</h2>
                <p className="text-gray-300 text-lg mb-4">
                  Fine-tune your script and scene visuals:
                </p>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Edit Script:</strong> Click any narration text to modify wording, add details, or adjust timing</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Regenerate Images:</strong> First regeneration is FREE. Additional regenerations cost 5 tokens each.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Create Animated Scenes:</strong> Transform still images into 5-second animated clips (30 tokens) or 10-second clips (60 tokens)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Edit Prompts:</strong> Modify AI image generation prompts to get exactly the look you want</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Reorder Scenes:</strong> Drag and drop to change the sequence</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Split/Merge:</strong> Break long scenes into smaller chunks or combine short ones</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Step 4 */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8">
            <div className="flex items-start gap-6 mb-6">
              <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-cyan-400 to-purple-500 rounded-xl flex items-center justify-center text-2xl font-bold">
                04
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-3">Customize Voice, Music & Style</h2>
                <p className="text-gray-300 text-lg mb-4">
                  Complete audio and visual customization:
                </p>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>25 AI Voices:</strong> Premium ElevenLabs voices. Preview samples before selecting.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Background Music:</strong> 15 genres OR describe custom music for AI to generate.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Still Image Motion:</strong> Ken Burns effects (Zoom In, Pan, Cinematic) for non-animated scenes.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Transitions:</strong> Fade, Slide, Cube, Flip, or Wipe between scenes.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Captions:</strong> 8 fonts, custom size/color, shadow, stroke. Live preview.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Step 5 */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8">
            <div className="flex items-start gap-6 mb-6">
              <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-cyan-400 to-purple-500 rounded-xl flex items-center justify-center text-2xl font-bold">
                05
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-3">Preview Your Video</h2>
                <p className="text-gray-300 text-lg mb-4">
                  Watch your complete video with all elements:
                </p>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span>Scene images with motion effects</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span>Animated video clips (if created)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span>Transitions between scenes</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span>Voiceover narration</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span>Background music (mixed lower than voice)</span>
                  </li>
                  <li className="flex items-start gap-2">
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
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8">
            <div className="flex items-start gap-6 mb-6">
              <div className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-cyan-400 to-purple-500 rounded-xl flex items-center justify-center text-2xl font-bold">
                06
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-3">Export & Download</h2>
                <p className="text-gray-300 text-lg mb-4">
                  Generate your final video:
                </p>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Resolution:</strong> 1080p HD</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Format:</strong> MP4 (H.264 video, AAC audio)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span><strong>Aspect Ratio:</strong> Your selected dimensions (9:16, 16:9, or 1:1)</span>
                  </li>
                </ul>
                <p className="text-gray-300 mt-4">
                  Watch progress as your video renders. Download instantly or start new project.
                </p>
                <p className="text-sm text-cyan-400 mt-4">
                  💾 Projects auto-save from Step 2. Resume anytime from "My Projects."
                </p>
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