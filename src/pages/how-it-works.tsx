import React from "react";
import Head from "next/head";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check } from "lucide-react";

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white font-sans">
      <Head>
        <title>How Revidify Works - From Paste to Post in 6 Steps</title>
      </Head>

      {/* Navigation */}
      <header className="border-b border-white/20 bg-neutral-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="font-bold text-2xl bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent font-['Outfit']">
              revidify
            </span>
          </Link>
          <div className="flex items-center gap-4">
             <Link href="/">
              <Button variant="ghost" className="text-white hover:bg-white/10">Home</Button>
            </Link>
            <Link href="/pricing">
              <Button variant="ghost" className="text-white hover:bg-white/10">Pricing</Button>
            </Link>
            <Link href="/">
              <Button className="bg-purple-600 hover:bg-purple-700 text-white border-0">
                Start Creating
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16 max-w-5xl">
        {/* Hero Section */}
        <section className="text-center mb-20">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            How <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">Revidify</span> works
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto">
            From paste to post in 6 simple steps. Full creative control at every stage.
          </p>
        </section>

        {/* Step 1: Paste & Configure */}
        <div className="mb-16 pb-16 border-b border-white/10 last:border-0">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="text-6xl font-bold text-cyan-400/50 font-mono shrink-0">01</div>
            <div className="flex-1">
              <h2 className="text-3xl font-bold mb-6">Paste & Configure</h2>
              <div className="text-gray-300 text-lg space-y-4 max-w-2xl">
                <p>Paste any video link from TikTok, YouTube, Instagram, or YouTube Shorts. Configure:</p>
                <ul className="space-y-3 mt-4">
                  {[
                    "Platform: YouTube, Instagram, TikTok, YouTube Shorts",
                    "Dimensions: Vertical (9:16), Horizontal (16:9), Square (1:1)",
                    "Art Style: 12 styles (Cinematic, Anime, Watercolor, Pixel Art...)",
                    "Video Type: History, Science, Motivational, Travel, and 7 more",
                    "Tone: Friendly, Formal, Funny, Scary, Educational, Inspirational, Interesting",
                    "Duration: 30 seconds to 5 minutes max"
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <ArrowRight className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="bg-cyan-400/10 p-4 rounded-lg mt-6 text-base border border-cyan-400/20">
                  💡 Videos longer than 5 minutes are automatically summarized.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Step 2: Choose Hook & Script */}
        <div className="mb-16 pb-16 border-b border-white/10 last:border-0">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="text-6xl font-bold text-cyan-400/50 font-mono shrink-0">02</div>
            <div className="flex-1">
              <h2 className="text-3xl font-bold mb-6">Choose Your Hook & Script</h2>
              <div className="text-gray-300 text-lg space-y-4 max-w-2xl">
                <p>AI analyzes your video and generates options:</p>
                <ul className="space-y-3 mt-4">
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                    <span><strong>6 Hook Options:</strong> Opening lines powered by 500+ viral hooks library. Capture attention in the first 3 seconds.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                    <span><strong>6 Script Versions:</strong> Complete rewrites with different approaches. Expand to read full scripts.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                    <span><strong>Original Script:</strong> View the transcription for reference anytime.</span>
                  </li>
                </ul>
                <p className="mt-4 text-gray-400">Use tabs to switch between Original, Hooks, and New Script options.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Step 3: Edit Scenes & Add Animation */}
        <div className="mb-16 pb-16 border-b border-white/10 last:border-0">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="text-6xl font-bold text-cyan-400/50 font-mono shrink-0">03</div>
            <div className="flex-1">
              <h2 className="text-3xl font-bold mb-6">Edit Scenes & Add Animation</h2>
              <div className="text-gray-300 text-lg space-y-4 max-w-2xl">
                <p>Your script is split into scenes with AI-generated images:</p>
                <ul className="space-y-3 mt-4">
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                    <span><strong>Edit Script:</strong> Modify anytime. Updating regenerates all images.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                    <span><strong>Regenerate Images:</strong> First regen per scene is FREE. Additional: 5 tokens.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                    <span><strong>Animate Scenes:</strong> 5-second (30 tokens) or 10-second (60 tokens) video clips.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                    <span><strong>Animation Prompts:</strong> AI suggests motion—edit to customize exactly how scenes animate.</span>
                  </li>
                </ul>
                <p className="mt-4 text-gray-400">Use bulk buttons: "Generate All Images" or "Generate All Animations"</p>
              </div>
            </div>
          </div>
        </div>

        {/* Step 4: Customize Voice, Music & Style */}
        <div className="mb-16 pb-16 border-b border-white/10 last:border-0">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="text-6xl font-bold text-cyan-400/50 font-mono shrink-0">04</div>
            <div className="flex-1">
              <h2 className="text-3xl font-bold mb-6">Customize Voice, Music & Style</h2>
              <div className="text-gray-300 text-lg space-y-4 max-w-2xl">
                <p>Complete audio and visual customization:</p>
                <ul className="space-y-3 mt-4">
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                    <span><strong>25 AI Voices:</strong> Premium ElevenLabs. Preview samples before selecting.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                    <span><strong>Background Music:</strong> 15 genres OR describe custom music for AI to generate.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                    <span><strong>Still Image Motion:</strong> Ken Burns effects (Zoom In, Pan, Cinematic) for non-animated scenes.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                    <span><strong>Transitions:</strong> Fade, Slide, Cube, Flip, or Wipe between scenes.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                    <span><strong>Captions:</strong> 8 fonts, custom size/color, shadow, stroke. Live preview.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Step 5: Preview Your Video */}
        <div className="mb-16 pb-16 border-b border-white/10 last:border-0">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="text-6xl font-bold text-cyan-400/50 font-mono shrink-0">05</div>
            <div className="flex-1">
              <h2 className="text-3xl font-bold mb-6">Preview Your Video</h2>
              <div className="text-gray-300 text-lg space-y-4 max-w-2xl">
                <p>Watch your complete video with all elements:</p>
                <ul className="space-y-3 mt-4">
                  {[
                    "Scene images with motion effects",
                    "Animated video clips (if created)",
                    "Transitions between scenes",
                    "Voiceover narration",
                    "Background music (mixed lower than voice)",
                    "Styled captions with timing"
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-green-400 shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-gray-400"><strong>Not quite right?</strong> Jump back to edit Script & Scenes, Voice & Music, or Captions—then regenerate preview.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Step 6: Export & Download */}
        <div className="mb-16 pb-16 border-b border-white/10 last:border-0">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="text-6xl font-bold text-cyan-400/50 font-mono shrink-0">06</div>
            <div className="flex-1">
              <h2 className="text-3xl font-bold mb-6">Export & Download</h2>
              <div className="text-gray-300 text-lg space-y-4 max-w-2xl">
                <p>Generate your final video:</p>
                <ul className="space-y-3 mt-4">
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                    <span><strong>Resolution:</strong> 1080p HD</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                    <span><strong>Format:</strong> MP4 (H.264 video, AAC audio)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="h-5 w-5 text-cyan-400 shrink-0 mt-1" />
                    <span><strong>Aspect Ratio:</strong> Your selected dimensions (9:16, 16:9, or 1:1)</span>
                  </li>
                </ul>
                <p className="mt-4">Watch progress as your video renders. Download instantly or start new project.</p>
                <div className="bg-purple-900/40 p-3 rounded-lg mt-4 text-sm inline-block">
                  💾 Projects auto-save from Step 2. Resume anytime from "My Projects."
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <section className="py-16">
          <div className="bg-gradient-to-br from-cyan-900/20 to-purple-900/20 border border-white/10 rounded-3xl p-8 md:p-16 text-center max-w-4xl mx-auto backdrop-blur-sm">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-white">Ready to create your first video?</h2>
            <p className="text-xl text-gray-300 mb-8">Start with 1 free video and 60 tokens. No credit card required.</p>
            <Link href="/">
              <Button size="lg" className="bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-600 hover:to-cyan-600 text-white border-0 text-lg px-8 py-6 h-auto">
                Start Creating Free
              </Button>
            </Link>
            <p className="text-sm text-gray-500 mt-6 uppercase tracking-wider">
              Credits roll over monthly • 5 min max videos • 25 AI voices
            </p>
          </div>
        </section>

      </main>

      <footer className="bg-neutral-900 border-t border-white/10 py-12 text-center text-gray-500 text-sm">
        <div className="container mx-auto px-4">
          <p>© 2025 Revidify. Transform videos with AI.</p>
        </div>
      </footer>
    </div>
  );
}