import Head from "next/head";
import Link from "next/link";
import Image from "next/image";
import SEO from "@/components/SEO";
import LandingNavigation from "@/components/LandingNavigation";

export default function Home() {
  return (
    <>
      <Head>
        <meta
          name="description"
          content="Paste any TikTok, YouTube, Instagram, or YouTube Shorts link. Revidify rewrites the script and generates a brand new video ready to post or download." />

        <title>Revidify — Paste. Remix. Post.</title>
      </Head>
      <div className="landing-page">
        <div className="bg-gradient"></div>

        {/* Navigation */}
        <nav className="landing-nav">
          <Link href="/" className="logo" aria-label="Revidify home">
            <Image
              src="/revidifylogov2.png"
              alt="Revidify"
              width={140}
              height={32}
              priority />

          </Link>
          <LandingNavigation />
        </nav>

        <main>
          {/* Hero Section */}
          <section className="hero">
            <div className="hero-badge">
              <span></span>
              AI-Powered Video Remixing
            </div>
            <div className="pt-[20px] pb-[40px] flex justify-center">
              <Image
                src="/revidifylogov2.png"
                alt="Revidify"
                width={450}
                height={120}
                className="h-auto w-[450px]"
                priority />

            </div>
            <h1>
              Turn any video into
              <br />
              <span className="text-[#0059FF]">your own content</span>
            </h1>
            <div className="hero-tagline">PASTE. REMIX. POST.</div>
            <p className="hero-description">
              Transform TikTok, YouTube, Instagram, and YouTube Shorts into fresh, original content. Choose
              from 12 art styles, 25 AI voices, Ken Burns motion effects, and pro transitions—then post
              anywhere, in any language.
            </p>
            <div className="hero-cta">
              <Link href="/auth/signup" className="btn btn-primary btn-lg">
                Start Creating Free
              </Link>
              <Link href="/how-it-works" className="btn btn-secondary btn-lg">
                See How It Works
              </Link>
            </div>
            <p className="hero-note">
              No credit card required • 1 free video + 60 tokens • 5 min max videos • Credits roll over
            </p>

            <div className="hero-visual">
              <div className="browser-mockup">
                <div className="browser-header">
                  <div className="browser-dot" style={{ backgroundColor: "#ef4444" }}></div>
                  <div className="browser-dot" style={{ backgroundColor: "#eab308" }}></div>
                  <div className="browser-dot" style={{ backgroundColor: "#22c55e" }}></div>
                </div>
                <div className="browser-content">
                  <div className="url-input-demo">
                    <input
                      type="text"
                      placeholder="Paste a TikTok, YouTube, or Instagram link..."
                      readOnly />

                    <button className="input-btn">Remix</button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Viral Hooks Feature Banner */}
          <section className="section highlight-banner">
            <div className="container">
              <div className="banner-content">
                <div className="banner-icon">🔥</div>
                <div className="banner-text">
                  <h3>500+ Viral Hooks Built-In</h3>
                  <p>
                    Psychology-backed opening hooks proven to capture attention. Our AI generates 6 hook
                    variations for every video, each optimized for your selected tone and content type.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Total Creative Control Section */}
          <section className="section">
            <div className="container">
              <div className="section-header">
                <h2>Total creative control</h2>
                <p>Every aspect of your video is customizable—from the script to the final export.</p>
              </div>

              <div className="features-grid features-grid-4">
                <div className="feature">
                  <div className="feature-icon">🎨</div>
                  <h3>12 Art Styles</h3>
                  <p>
                    Cinematic, Anime, Watercolor, Pixel Art, and 8 more. Each scene rendered in your chosen
                    aesthetic.
                  </p>
                </div>
                <div className="feature">
                  <div className="feature-icon">🎬</div>
                  <h3>Pro Transitions</h3>
                  <p>
                    Fade, Slide, Cube, Flip, and Wipe. Smooth, professional transitions between every scene.
                  </p>
                </div>
                <div className="feature">
                  <div className="feature-icon">📸</div>
                  <h3>Ken Burns Motion</h3>
                  <p>
                    10 motion effects for still images—Zoom In, Cinematic pan, directional pans. No extra
                    tokens needed.
                  </p>
                </div>
                <div className="feature">
                  <div className="feature-icon">🗣️</div>
                  <h3>25 AI Voices</h3>
                  <p>
                    Premium ElevenLabs voices. Preview samples before selecting. No length limits on
                    voiceover.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Your Video Your Way Section */}
          <section className="section section-dark">
            <div className="container">
              <div className="section-header">
                <h2>Your video, your way</h2>
                <p>Control every step of the creative process</p>
              </div>

              <div className="steps">
                <div className="step">
                  <div className="step-number">01</div>
                  <div className="step-icon">🎯</div>
                  <h3>Choose Your Hook</h3>
                  <p>
                    Pick from 6 AI-generated hooks powered by our 500+ viral formula library. Each one
                    optimized for attention.
                  </p>
                </div>
                <div className="step">
                  <div className="step-number">02</div>
                  <div className="step-icon">📝</div>
                  <h3>Select Your Script</h3>
                  <p>
                    Review 6 different script versions, each with a unique approach. Expand, compare, and
                    choose your favorite.
                  </p>
                </div>
                <div className="step">
                  <div className="step-number">03</div>
                  <div className="step-icon">🖼️</div>
                  <h3>Customize Scenes</h3>
                  <p>
                    Regenerate images, animate scenes with AI video, edit prompts—first regeneration per
                    scene is always free.
                  </p>
                </div>
                <div className="step">
                  <div className="step-number">04</div>
                  <div className="step-icon">💬</div>
                  <h3>Style Your Captions</h3>
                  <p>
                    8 font styles, adjustable size, custom colors, text shadows, and stroke outlines. Live
                    preview as you design.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* How It Works Preview */}
          <section className="section" id="how-it-works">
            <div className="container">
              <div className="section-header">
                <h2>Create content in three steps</h2>
                <p>No camera. No editing. Just paste a link and let AI do the heavy lifting.</p>
              </div>

              <div className="steps">
                <div className="step">
                  <div className="step-number">01</div>
                  <div className="step-icon">📋</div>
                  <h3>Paste &amp; Configure</h3>
                  <p>
                    Drop any TikTok, YouTube, Instagram, or YouTube Shorts link. Select your art style, video
                    type, tone, and duration (up to 5 minutes).
                  </p>
                </div>
                <div className="step">
                  <div className="step-number">02</div>
                  <div className="step-icon">✨</div>
                  <h3>Choose &amp; Customize</h3>
                  <p>
                    Pick from 6 AI-generated hooks and 6 script versions. Add animations, select from 25
                    voices and 15 music tracks, style your captions.
                  </p>
                </div>
                <div className="step">
                  <div className="step-number">03</div>
                  <div className="step-icon">🚀</div>
                  <h3>Preview &amp; Export</h3>
                  <p>
                    Watch your complete video with transitions, motion effects, and captions. Download in
                    1080p or post directly to any platform.
                  </p>
                </div>
              </div>

              <div className="section-cta">
                <Link href="/how-it-works" className="btn btn-secondary">
                  See Detailed Walkthrough →
                </Link>
              </div>
            </div>
          </section>

          {/* Video Types Section */}
          <section className="section section-dark">
            <div className="container">
              <div className="section-header">
                <h2>Create any type of content</h2>
                <p>Tell us your video type and we'll optimize the script and pacing accordingly</p>
              </div>

              <div className="video-types-grid">
                <div className="video-type-pill">🏛️ History</div>
                <div className="video-type-pill">🔬 Science</div>
                <div className="video-type-pill">💪 Motivational</div>
                <div className="video-type-pill">✈️ Travel</div>
                <div className="video-type-pill">🏋️ Fitness</div>
                <div className="video-type-pill">👨‍🍳 Cooking</div>
                <div className="video-type-pill">🎨 Art</div>
                <div className="video-type-pill">💡 Fun Facts</div>
                <div className="video-type-pill">📋 How To</div>
                <div className="video-type-pill">⚡ Life Hacks</div>
                <div className="video-type-pill">🐉 Fantasy</div>
              </div>
            </div>
          </section>

          {/* Art Styles Showcase */}
          <section className="section">
            <div className="container">
              <div className="section-header">
                <h2>12 stunning art styles</h2>
                <p>Every scene rendered in your chosen aesthetic</p>
              </div>

              <div className="art-styles-grid">
                <div className="art-style">
                  <div className="art-preview">
                    <Image src="/style-cinematic.png" alt="Cinematic" width={300} height={300} className="w-full h-full object-cover rounded-lg" />
                  </div>
                  <span>Cinematic</span>
                </div>
                <div className="art-style">
                  <div className="art-preview">
                    <Image src="/style-minimal.png" alt="Minimal" width={300} height={300} className="w-full h-full object-cover rounded-lg" />
                  </div>
                  <span>Minimal</span>
                </div>
                <div className="art-style">
                  <div className="art-preview">
                    <Image src="/style-vibrant.png" alt="Vibrant" width={300} height={300} className="w-full h-full object-cover rounded-lg" />
                  </div>
                  <span>Vibrant</span>
                </div>
                <div className="art-style">
                  <div className="art-preview">
                    <Image src="/style-documentary.png" alt="Documentary" width={300} height={300} className="w-full h-full object-cover rounded-lg" />
                  </div>
                  <span>Documentary</span>
                </div>
                <div className="art-style">
                  <div className="art-preview">
                    <Image src="/style-animated.png" alt="Animated" width={300} height={300} className="w-full h-full object-cover rounded-lg" />
                  </div>
                  <span>Animated</span>
                </div>
                <div className="art-style">
                  <div className="art-preview">
                    <Image src="/style-artistic.png" alt="Artistic" width={300} height={300} className="w-full h-full object-cover rounded-lg" />
                  </div>
                  <span>Artistic</span>
                </div>
                <div className="art-style">
                  <div className="art-preview">
                    <Image src="/style-anime.png" alt="Anime" width={300} height={300} className="w-full h-full object-cover rounded-lg" />
                  </div>
                  <span>Anime</span>
                </div>
                <div className="art-style">
                  <div className="art-preview">
                    <Image src="/style-scary.png" alt="Scary" width={300} height={300} className="w-full h-full object-cover rounded-lg" />
                  </div>
                  <span>Scary</span>
                </div>
                <div className="art-style">
                  <div className="art-preview">
                    <Image src="/style-watercolor.png" alt="Watercolor" width={300} height={300} className="w-full h-full object-cover rounded-lg" />
                  </div>
                  <span>Watercolor</span>
                </div>
                <div className="art-style">
                  <div className="art-preview">
                    <Image src="/style-pixel-art.png" alt="Pixel Art" width={300} height={300} className="w-full h-full object-cover rounded-lg" />
                  </div>
                  <span>Pixel Art</span>
                </div>
                <div className="art-style">
                  <div className="art-preview">
                    <Image src="/style-tattoo-flash.png" alt="Tattoo Flash" width={300} height={300} className="w-full h-full object-cover rounded-lg" />
                  </div>
                  <span>Tattoo Flash</span>
                </div>
                <div className="art-style">
                  <div className="art-preview">
                    <Image src="/style-classic-movie.png" alt="Classic Movie" width={300} height={300} className="w-full h-full object-cover rounded-lg" />
                  </div>
                  <span>Classic Movie</span>
                </div>
              </div>
            </div>
          </section>

          {/* Features Preview */}
          <section className="section section-dark">
            <div className="container">
              <div className="section-header">
                <h2>Everything you need to create</h2>
                <p>Powerful features that turn inspiration into original content.</p>
              </div>

              <div className="features-grid">
                <div className="feature">
                  <div className="feature-icon">🎯</div>
                  <h3>6 Hooks + 6 Scripts</h3>
                  <p>
                    Don&apos;t settle for the first draft. Choose from 6 AI-generated hooks and 6 unique
                    script versions for every video.
                  </p>
                </div>
                <div className="feature">
                  <div className="feature-icon">🎬</div>
                  <h3>AI Scene Animation</h3>
                  <p>
                    Transform still images into 5 or 10-second video clips with state-of-the-art AI
                    animation and custom prompts.
                  </p>
                </div>
                <div className="feature">
                  <div className="feature-icon">🎵</div>
                  <h3>15 Music Tracks + AI</h3>
                  <p>
                    Choose from preset genres or describe custom music for AI to generate. Preview before
                    selecting.
                  </p>
                </div>
                <div className="feature">
                  <div className="feature-icon">🌐</div>
                  <h3>Multi-Language</h3>
                  <p>
                    Translate your videos into any language to reach a global audience. Just 2 tokens per
                    translation.
                  </p>
                </div>
                <div className="feature">
                  <div className="feature-icon">🔄</div>
                  <h3>Credits Roll Over</h3>
                  <p>
                    Unused video credits AND tokens roll over monthly. Build up reserves for big projects.
                  </p>
                </div>
                <div className="feature">
                  <div className="feature-icon">🆓</div>
                  <h3>First Regen Free</h3>
                  <p>
                    Not happy with a scene image? First regeneration per scene is always free. Additional
                    regens just 5 tokens.
                  </p>
                </div>
              </div>

              <div className="section-cta">
                <Link href="/features" className="btn btn-secondary">
                  View All Features →
                </Link>
              </div>
            </div>
          </section>
        </main>
      </div>
    </>);

}