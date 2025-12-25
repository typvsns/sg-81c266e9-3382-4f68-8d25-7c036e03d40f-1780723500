import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export default function LandingPage() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <>
      <Head>
        <title>Revidify - Transform Any Video Into Your Own Content</title>
        <meta name="description" content="Paste any TikTok, YouTube, or Instagram video link. Our AI rewrites the script with 500+ viral hooks, generates scenes, and creates your unique video in minutes." />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-black text-white">
        {/* Navigation */}
        <nav className="fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-sm border-b border-white/10">
          <div className="container mx-auto px-6 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <img src="/revidifylogov2.png" alt="Revidify" className="h-12" />
            </Link>
            
            <div className="hidden md:flex items-center gap-8">
              <Link href="/how-it-works" className="text-white/70 hover:text-white transition-colors">
                How It Works
              </Link>
              <Link href="/features" className="text-white/70 hover:text-white transition-colors">
                Features
              </Link>
              <Link href="/pricing" className="text-white/70 hover:text-white transition-colors">
                Pricing
              </Link>
              {!isClient ? (
                <div className="flex items-center gap-2">
                  <Button variant="ghost" className="text-white opacity-0 pointer-events-none">
                    Log In
                  </Button>
                  <Button className="bg-cyan-500 hover:bg-cyan-600 text-black font-semibold opacity-0 pointer-events-none">
                    Try Free
                  </Button>
                </div>
              ) : user ? (
                <Button className="bg-cyan-500 hover:bg-cyan-600 text-black font-semibold" asChild>
                  <Link href="/create">
                    Create Video
                  </Link>
                </Button>
              ) : (
                <>
                  <Button variant="ghost" className="text-white" asChild>
                    <Link href="/auth/signin">
                      Log In
                    </Link>
                  </Button>
                  <Button className="bg-cyan-500 hover:bg-cyan-600 text-black font-semibold" asChild>
                    <Link href="/auth/signup">
                      Try Free
                    </Link>
                  </Button>
                </>
              )}
            </div>

            <button 
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden bg-[#0a0a0f] border-t border-white/10 p-4">
              <div className="flex flex-col gap-4">
                <Link href="/how-it-works" className="text-white/70 hover:text-white">How It Works</Link>
                <Link href="/features" className="text-white/70 hover:text-white">Features</Link>
                <Link href="/pricing" className="text-white/70 hover:text-white">Pricing</Link>
                {isClient && user ? (
                  <Button className="w-full bg-cyan-500 hover:bg-cyan-600 text-black" asChild>
                    <Link href="/create">Create Video</Link>
                  </Button>
                ) : isClient ? (
                  <>
                    <Button variant="ghost" className="w-full" asChild>
                      <Link href="/auth/signin">Log In</Link>
                    </Button>
                    <Button className="w-full bg-cyan-500 hover:bg-cyan-600 text-black" asChild>
                      <Link href="/auth/signup">Try Free</Link>
                    </Button>
                  </>
                ) : null}
              </div>
            </div>
          )}
        </nav>

        {/* Hero Section */}
        <section className="pt-40 pb-24 text-center px-4">
          <div className="max-w-[1200px] mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full text-sm mb-8">
              <span className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse"></span>
              AI-Powered Video Remixing
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-4 leading-tight">
              Turn any video into<br />
              <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
                your own content
              </span>
            </h1>
            
            <p className="text-xl tracking-[0.2em] text-cyan-400 mb-6">
              PASTE. REMIX. POST.
            </p>
            
            <p className="text-xl text-white/70 max-w-[700px] mx-auto mb-8">
              Transform TikTok, YouTube, Instagram, and YouTube Shorts into fresh, original content. 
              Choose from 12 art styles, 25 AI voices, Ken Burns motion effects, and pro transitions—then 
              post anywhere, in any language.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-4">
              <Button size="lg" className="bg-cyan-500 hover:bg-cyan-600 text-black font-semibold px-8 py-6 text-lg" asChild>
                <Link href="/auth/signup">
                  Start Creating Free
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/5 px-8 py-6 text-lg" asChild>
                <Link href="/how-it-works">
                  See How It Works
                </Link>
              </Button>
            </div>
            
            <p className="text-sm text-white/50">
              No credit card required • 1 free video + 60 tokens • Credits roll over
            </p>
            
            <div className="mt-16 max-w-[600px] mx-auto">
              <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                <div className="flex gap-2 p-4 border-b border-white/10">
                  <span className="w-3 h-3 rounded-full bg-white/20"></span>
                  <span className="w-3 h-3 rounded-full bg-white/20"></span>
                  <span className="w-3 h-3 rounded-full bg-white/20"></span>
                </div>
                <div className="p-8">
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Paste a TikTok, YouTube, or Instagram link..." 
                      readOnly
                      className="flex-1 px-4 py-4 rounded-lg bg-black/30 border border-white/10 text-white/50"
                    />
                    <button className="px-8 py-4 bg-cyan-500 rounded-lg font-semibold text-black">
                      Remix
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Viral Hooks Banner */}
        <section className="py-12 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border-y border-white/10">
          <div className="max-w-[1200px] mx-auto px-8">
            <div className="flex items-center gap-6">
              <div className="text-5xl">🔥</div>
              <div>
                <h3 className="text-2xl font-semibold mb-2">500+ Viral Hooks Built-In</h3>
                <p className="text-white/70">
                  Psychology-backed opening hooks proven to capture attention. Our AI generates 6 variations for every video, each optimized for your selected tone.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Total Creative Control */}
        <section className="py-24 px-4" id="features">
          <div className="max-w-[1200px] mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-5xl font-bold mb-4">Total creative control</h2>
              <p className="text-xl text-white/70">Every aspect of your video is customizable—from script to export</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:transform hover:-translate-y-1 hover:border-cyan-500 transition-all">
                <div className="text-4xl mb-4">🎨</div>
                <h3 className="text-xl font-semibold mb-2">12 Art Styles</h3>
                <p className="text-white/70 text-sm">Cinematic, Anime, Watercolor, Pixel Art, and 8 more. Each scene rendered in your chosen aesthetic.</p>
              </div>
              
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:transform hover:-translate-y-1 hover:border-cyan-500 transition-all">
                <div className="text-4xl mb-4">🎬</div>
                <h3 className="text-xl font-semibold mb-2">Pro Transitions</h3>
                <p className="text-white/70 text-sm">Fade, Slide, Cube, Flip, and Wipe. Smooth transitions between every scene.</p>
              </div>
              
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:transform hover:-translate-y-1 hover:border-cyan-500 transition-all">
                <div className="text-4xl mb-4">📸</div>
                <h3 className="text-xl font-semibold mb-2">Ken Burns Motion</h3>
                <p className="text-white/70 text-sm">10 motion effects for still images—Zoom, Pan, Cinematic drift. No extra tokens needed.</p>
              </div>
              
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:transform hover:-translate-y-1 hover:border-cyan-500 transition-all">
                <div className="text-4xl mb-4">🗣️</div>
                <h3 className="text-xl font-semibold mb-2">25 AI Voices</h3>
                <p className="text-white/70 text-sm">Premium ElevenLabs voices. Preview samples, select your favorite. No length limits.</p>
              </div>
              
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:transform hover:-translate-y-1 hover:border-cyan-500 transition-all">
                <div className="text-4xl mb-4">🎵</div>
                <h3 className="text-xl font-semibold mb-2">15 Music Tracks + AI</h3>
                <p className="text-white/70 text-sm">Choose from preset genres or describe custom music for AI to generate.</p>
              </div>
              
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:transform hover:-translate-y-1 hover:border-cyan-500 transition-all">
                <div className="text-4xl mb-4">💬</div>
                <h3 className="text-xl font-semibold mb-2">Custom Captions</h3>
                <p className="text-white/70 text-sm">8 fonts, custom colors, shadows, and strokes. Live preview as you design.</p>
              </div>
              
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:transform hover:-translate-y-1 hover:border-cyan-500 transition-all">
                <div className="text-4xl mb-4">🔄</div>
                <h3 className="text-xl font-semibold mb-2">Credits Roll Over</h3>
                <p className="text-white/70 text-sm">Unused videos AND tokens roll over monthly. Build reserves for big projects.</p>
              </div>
              
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:transform hover:-translate-y-1 hover:border-cyan-500 transition-all">
                <div className="text-4xl mb-4">🆓</div>
                <h3 className="text-xl font-semibold mb-2">First Regen Free</h3>
                <p className="text-white/70 text-sm">Don't like a scene image? First regeneration per scene is always free.</p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-24 px-4 bg-black/30" id="how-it-works">
          <div className="max-w-[1200px] mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-5xl font-bold mb-4">Create videos in 3 simple steps</h2>
              <p className="text-xl text-white/70">No camera. No editing skills. Just paste a link and let AI do the work.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center p-8">
                <div className="text-6xl font-bold text-cyan-500/30 mb-4">01</div>
                <div className="text-5xl mb-4">📋</div>
                <h3 className="text-2xl font-semibold mb-4">Paste & Configure</h3>
                <p className="text-white/70">Drop any TikTok, YouTube, Instagram, or YouTube Shorts link. Select your art style, video type, tone, and duration (up to 5 minutes).</p>
              </div>
              
              <div className="text-center p-8">
                <div className="text-6xl font-bold text-cyan-500/30 mb-4">02</div>
                <div className="text-5xl mb-4">✨</div>
                <h3 className="text-2xl font-semibold mb-4">Choose & Customize</h3>
                <p className="text-white/70">Pick from 6 AI-generated hooks and 6 script versions. Add animations, select voice and music, style your captions.</p>
              </div>
              
              <div className="text-center p-8">
                <div className="text-6xl font-bold text-cyan-500/30 mb-4">03</div>
                <div className="text-5xl mb-4">🚀</div>
                <h3 className="text-2xl font-semibold mb-4">Preview & Export</h3>
                <p className="text-white/70">Watch your complete video with transitions and effects. Download in 1080p or post directly to any platform.</p>
              </div>
            </div>

            <div className="text-center mt-12">
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/5" asChild>
                <Link href="/how-it-works">
                  See Detailed Walkthrough →
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Video Types */}
        <section className="py-24 px-4" id="video-types">
          <div className="max-w-[1200px] mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-5xl font-bold mb-4">Create any type of content</h2>
              <p className="text-xl text-white/70">Tell us your video type and we optimize the script accordingly</p>
            </div>

            <div className="flex flex-wrap justify-center gap-4">
              {[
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
              ].map((type) => (
                <div
                  key={type.label}
                  className="bg-white/5 border border-white/10 px-6 py-3 rounded-full hover:border-cyan-500 hover:bg-cyan-500/10 transition-all"
                >
                  <span className="mr-2">{type.emoji}</span>
                  {type.label}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Art Styles */}
        <section className="py-24 px-4 bg-black/30" id="art-styles">
          <div className="max-w-[1200px] mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-5xl font-bold mb-4">12 stunning art styles</h2>
              <p className="text-xl text-white/70">Every scene rendered in your chosen aesthetic</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {[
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
              ].map((style) => (
                <div key={style.name} className="text-center">
                  <div className={`aspect-square rounded-xl bg-gradient-to-br ${style.gradient} mb-3 hover:scale-105 transition-transform`}></div>
                  <span className="text-sm text-white/70">{style.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Preview */}
        <section className="py-24 px-4" id="pricing-preview">
          <div className="max-w-[1200px] mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-5xl font-bold mb-4">Simple, transparent pricing</h2>
              <p className="text-xl text-white/70">Start free. Upgrade when you're ready. Credits roll over monthly.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
                <div className="text-lg font-semibold mb-2">Free Trial</div>
                <div className="text-5xl font-bold mb-6">$0</div>
                <ul className="space-y-3 text-white/70 text-sm">
                  <li className="py-2 border-b border-white/10">1 video</li>
                  <li className="py-2 border-b border-white/10">60 tokens</li>
                  <li className="py-2">All features included</li>
                </ul>
              </div>
              
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
                <div className="text-lg font-semibold mb-2">Starter</div>
                <div className="text-5xl font-bold mb-6">$24.95<span className="text-lg text-white/50">/mo</span></div>
                <ul className="space-y-3 text-white/70 text-sm">
                  <li className="py-2 border-b border-white/10">30 videos/month</li>
                  <li className="py-2 border-b border-white/10">400 tokens</li>
                  <li className="py-2">Save 17% annually</li>
                </ul>
              </div>
              
              <div className="bg-cyan-500/10 border border-cyan-500 rounded-2xl p-8 text-center relative">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-cyan-500 text-black px-4 py-1 rounded-full text-xs font-semibold">
                  Most Popular
                </div>
                <div className="text-lg font-semibold mb-2">Creator</div>
                <div className="text-5xl font-bold mb-6">$49.95<span className="text-lg text-white/50">/mo</span></div>
                <ul className="space-y-3 text-white/70 text-sm">
                  <li className="py-2 border-b border-white/10">75 videos/month</li>
                  <li className="py-2 border-b border-white/10">900 tokens</li>
                  <li className="py-2">Save 19% annually</li>
                </ul>
              </div>
              
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8 text-center">
                <div className="text-lg font-semibold mb-2">Pro</div>
                <div className="text-5xl font-bold mb-6">$99.95<span className="text-lg text-white/50">/mo</span></div>
                <ul className="space-y-3 text-white/70 text-sm">
                  <li className="py-2 border-b border-white/10">175 videos/month</li>
                  <li className="py-2 border-b border-white/10">2,000 tokens</li>
                  <li className="py-2">Save 20% annually</li>
                </ul>
              </div>
            </div>

            <div className="text-center">
              <Button size="lg" className="bg-cyan-500 hover:bg-cyan-600 text-black font-semibold mb-4" asChild>
                <Link href="/pricing">
                  View Full Pricing
                </Link>
              </Button>
              <p className="text-sm text-white/50">Agency plan available for teams • Token packs from $9.95</p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-24 px-4 bg-black/30" id="faq">
          <div className="max-w-[1200px] mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-5xl font-bold mb-4">Frequently asked questions</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <h4 className="text-lg font-semibold mb-3">What is a video credit?</h4>
                <p className="text-white/70 text-sm leading-relaxed">Each video credit lets you create one complete video from a source link. This includes AI script rewriting with our 500+ viral hooks, voiceover generation, and 10 AI-generated scene images.</p>
              </div>
              
              <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <h4 className="text-lg font-semibold mb-3">What are tokens used for?</h4>
                <p className="text-white/70 text-sm leading-relaxed">Tokens are for premium features: animating scenes (30-60 tokens), regenerating images after the first free attempt (5 tokens), regenerating voiceover (15 tokens/min), and translating to another language (2 tokens).</p>
              </div>
              
              <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <h4 className="text-lg font-semibold mb-3">Do unused credits roll over?</h4>
                <p className="text-white/70 text-sm leading-relaxed">Yes! Unlike other platforms, your unused video credits AND tokens roll over from month to month. Build up reserves and use them when you need them.</p>
              </div>
              
              <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <h4 className="text-lg font-semibold mb-3">What about the 500+ viral hooks?</h4>
                <p className="text-white/70 text-sm leading-relaxed">We've researched the psychology behind viral videos. Our library of proven hooks is built into every script—you choose from 6 AI-generated options for each video.</p>
              </div>
              
              <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <h4 className="text-lg font-semibold mb-3">What platforms can I import from?</h4>
                <p className="text-white/70 text-sm leading-relaxed">You can import from TikTok, YouTube, Instagram, and YouTube Shorts. Just paste the link and we handle the rest. Maximum output length is 5 minutes.</p>
              </div>
              
              <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                <h4 className="text-lg font-semibold mb-3">How much do I save with annual billing?</h4>
                <p className="text-white/70 text-sm leading-relaxed">Annual billing saves 17% on Starter, 19% on Creator, 20% on Pro, and 22% on Agency. That's up to $528 in savings per year!</p>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-16 px-4">
          <div className="max-w-[1200px] mx-auto">
            <div className="bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-white/10 rounded-3xl p-16 text-center">
              <h2 className="text-5xl font-bold mb-4">Ready to create your first video?</h2>
              <p className="text-xl text-white/70 mb-8">
                Start with 1 free video and 60 tokens. No credit card required.
              </p>
              <Button size="lg" className="bg-cyan-500 hover:bg-cyan-600 text-black font-semibold px-8 py-6 text-lg" asChild>
                <Link href="/auth/signup">
                  Start Creating Free
                </Link>
              </Button>
              <p className="text-sm text-white/50 mt-6">
                Credits roll over monthly • 5 min max videos • 25 AI voices • 12 art styles
              </p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-black/50 border-t border-white/10 py-16">
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
              <div className="space-y-4">
                <Link href="/" className="flex items-center gap-2">
                  <img src="/revidifylogov2.png" alt="Revidify" className="h-8" />
                </Link>
                <p className="text-white/70 max-w-[300px]">Transform any video into your own content. Paste. Remix. Post.</p>
              </div>
              
              <div>
                <h5 className="text-sm font-semibold uppercase tracking-wider text-white/50 mb-4">Product</h5>
                <div className="space-y-3">
                  <Link href="/features" className="block text-white hover:text-cyan-400 transition-colors">Features</Link>
                  <Link href="/how-it-works" className="block text-white hover:text-cyan-400 transition-colors">How It Works</Link>
                  <Link href="/pricing" className="block text-white hover:text-cyan-400 transition-colors">Pricing</Link>
                </div>
              </div>
              
              <div>
                <h5 className="text-sm font-semibold uppercase tracking-wider text-white/50 mb-4">Company</h5>
                <div className="space-y-3">
                  <Link href="/about" className="block text-white hover:text-cyan-400 transition-colors">About</Link>
                  <Link href="/contact" className="block text-white hover:text-cyan-400 transition-colors">Contact</Link>
                  <Link href="/blog" className="block text-white hover:text-cyan-400 transition-colors">Blog</Link>
                </div>
              </div>
              
              <div>
                <h5 className="text-sm font-semibold uppercase tracking-wider text-white/50 mb-4">Legal</h5>
                <div className="space-y-3">
                  <Link href="/privacy" className="block text-white hover:text-cyan-400 transition-colors">Privacy Policy</Link>
                  <Link href="/terms" className="block text-white hover:text-cyan-400 transition-colors">Terms of Service</Link>
                </div>
              </div>
            </div>
            
            <div className="border-t border-white/10 pt-8 text-center text-white/50">
              <p>© 2025 Revidify. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}