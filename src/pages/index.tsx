import Head from "next/head";
import Link from "next/link";

export default function Home() {
  return (
    <>
      <Head>
        <meta
          name="description"
          content="Paste any TikTok, YouTube, Instagram, or YouTube Shorts link. Revidify rewrites the script and generates a brand new video ready to post or download."
        />
        <title>Revidify — Paste. Remix. Post.</title>
      </Head>
      <div className="landing-page">
        <div className="bg-gradient" />

        <nav className="landing-nav">
          <Link href="/" className="logo">
            revidify
          </Link>
          <div className="nav-links">
            <Link href="/how-it-works">How It Works</Link>
            <Link href="/features">Features</Link>
            <Link href="/pricing">Pricing</Link>
            <Link href="/auth/signup" className="btn btn-primary">
              Try Free
            </Link>
          </div>
          <button className="mobile-menu-btn" aria-label="Menu">
            <span />
            <span />
            <span />
          </button>
        </nav>

        <main>
          <section className="hero">
            <div className="hero-badge">
              <span />
              AI-Powered Video Remixing
            </div>
            <h1>
              Turn any video into
              <br />
              <span className="gradient-text">your own content</span>
            </h1>
            <div className="hero-tagline">PASTE. REMIX. POST.</div>
            <p className="hero-description">
              Transform TikTok, YouTube, Instagram, and YouTube Shorts into fresh, original content.
              Choose from 12 art styles, 25 AI voices, Ken Burns motion effects, and pro transitions—then
              post anywhere, in any language.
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
                  <div className="browser-dot" />
                  <div className="browser-dot" />
                  <div className="browser-dot" />
                </div>
                <div className="browser-content">
                  <div className="url-input-demo">
                    <input
                      type="text"
                      placeholder="Paste a TikTok, YouTube, or Instagram link..."
                      readOnly
                    />
                    <button className="input-btn">Remix</button>
                  </div>
                </div>
              </div>
            </div>
          </section>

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
        </main>
      </div>
    </>
  );
}