import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  const [currentPlaceholder, setCurrentPlaceholder] = useState(0);
  const examples = [
  'https://tiktok.com/@creator/video/123456...',
  'https://youtube.com/watch?v=abc123...',
  'https://instagram.com/reel/xyz789...',
  'https://youtube.com/shorts/def456...'];


  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPlaceholder((prev) => (prev + 1) % examples.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-visible');
        }
      });
    }, observerOptions);

    document.querySelectorAll('.reveal-on-scroll').forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Head>
        <title>Revidify — Paste. Remix. Post.</title>
        <meta
          name="description"
          content="Paste any TikTok, YouTube, Instagram, or YouTube Shorts link. Revidify rewrites the script and generates a brand new video ready to post or download." />

      </Head>

      <div className="landing-page" style={{ backgroundImage: "linear-gradient(135deg, #190f21 0%, #500e5a 50%, rgb(124, 58, 237) 100%)" }}>
        <div className="bg-gradient"></div>

        {/* Navigation */}
        <nav className="landing-nav">
          <Link href="/" className="logo">
            <img src="/revidifylogov2.png" alt="Revidify" style={{ height: '32px' }} />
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
            <span></span>
            <span></span>
            <span></span>
          </button>
        </nav>

        {/* Hero Section */}
        <section className="hero">
          <div className="hero-badge">
            <span></span>
            AI-Powered Video Remixing
          </div>
          <img
            src="/revidifylogov2.png"
            alt="Revidify"
            style={{
              width: '450px',
              maxWidth: '90%',
              paddingTop: '10px',
              paddingBottom: '30px',
              margin: '0 auto',
              display: 'block'
            }} />

          <h1>Turn any video into<br /><span className="gradient-text">your own content</span></h1>
          <div className="hero-tagline">PASTE. REMIX. POST.</div>
          <p className="hero-description">
            Transform TikTok, YouTube, Instagram, and YouTube Shorts into fresh, original content. 
            Choose from 12 art styles, 25 AI voices, Ken Burns motion effects, and pro transitions—then post anywhere, in any language.
          </p>
          <div className="hero-cta">
            <Link href="/auth/signup" className="btn btn-primary btn-lg">
              Start Creating Free
            </Link>
            <Link href="/how-it-works" className="btn btn-secondary btn-lg">
              See How It Works
            </Link>
          </div>
          <p className="hero-note">No credit card required • 1 free video + 60 tokens • 5 min max videos • Credits roll over</p>

          <div className="hero-visual">
            <div className="browser-mockup">
              <div className="browser-header">
                <div className="browser-dot" style={{ backgroundColor: "#ef4444" }}></div>
                <div className="browser-dot" style={{ backgroundColor: "#eab308" }}></div>
                <div className="browser-dot" style={{ backgroundColor: "#22c55e" }}></div>
              </div>
              <div className="browser-content">
                <div className="url-input-demo">
                  <input type="text" placeholder={examples[currentPlaceholder]} readOnly />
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
                <p>Psychology-backed opening hooks proven to capture attention. Our AI generates 6 hook variations for every video, each optimized for your selected tone and content type.</p>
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
              <div className="feature reveal-on-scroll">
                <div className="feature-icon">🎨</div>
                <h3>12 Art Styles</h3>
                <p>Cinematic, Anime, Watercolor, Pixel Art, and 8 more. Each scene rendered in your chosen aesthetic.</p>
              </div>
              <div className="feature reveal-on-scroll">
                <div className="feature-icon">🎬</div>
                <h3>Pro Transitions</h3>
                <p>Fade, Slide, Cube, Flip, and Wipe. Smooth, professional transitions between every scene.</p>
              </div>
              <div className="feature reveal-on-scroll">
                <div className="feature-icon">📸</div>
                <h3>Ken Burns Motion</h3>
                <p>10 motion effects for still images—Zoom In, Cinematic pan, directional pans. No extra tokens needed.</p>
              </div>
              <div className="feature reveal-on-scroll">
                <div className="feature-icon">🗣️</div>
                <h3>25 AI Voices</h3>
                <p>Premium ElevenLabs voices. Preview samples before selecting. No length limits on voiceover.</p>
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

            <div className="steps steps-4col">
              <div className="step reveal-on-scroll">
                <div className="step-number">01</div>
                <div className="step-icon">🎯</div>
                <h3>Choose Your Hook</h3>
                <p>Pick from 6 AI-generated hooks powered by our 500+ viral formula library. Each one optimized for attention.</p>
              </div>
              <div className="step reveal-on-scroll">
                <div className="step-number">02</div>
                <div className="step-icon">📝</div>
                <h3>Select Your Script</h3>
                <p>Review 6 different script versions, each with a unique approach. Expand, compare, and choose your favorite.</p>
              </div>
              <div className="step reveal-on-scroll">
                <div className="step-number">03</div>
                <div className="step-icon">🖼️</div>
                <h3>Customize Scenes</h3>
                <p>Regenerate images, animate scenes with AI video, edit prompts—first regeneration per scene is always free.</p>
              </div>
              <div className="step reveal-on-scroll">
                <div className="step-number">04</div>
                <div className="step-icon">💬</div>
                <h3>Style Your Captions</h3>
                <p>8 font styles, adjustable size, custom colors, text shadows, and stroke outlines. Live preview as you design.</p>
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
              <div className="step reveal-on-scroll">
                <div className="step-number" style={{ color: "#bababa" }}>Start Creating Free</div>
                <div className="step-icon">📋</div>
                <h3>Paste & Configure</h3>
                <p>Drop any TikTok, YouTube, Instagram, or YouTube Shorts link. Select your art style, video type, tone, and duration (up to 5 minutes).</p>
              </div>
              <div className="step reveal-on-scroll">
                <div className="step-number" style={{ color: "#bababa" }}>02</div>
                <div className="step-icon">✨</div>
                <h3>Choose & Customize</h3>
                <p>Pick from 6 AI-generated hooks and 6 script versions. Add animations, select from 25 voices and 15 music tracks, style your captions.</p>
              </div>
              <div className="step reveal-on-scroll">
                <div className="step-number" style={{ color: "#bababa" }}>03</div>
                <div className="step-icon">🚀</div>
                <h3>Preview & Export</h3>
                <p>Watch your complete video with transitions, motion effects, and captions. Download in 1080p or post directly to any platform.</p>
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
              <div className="video-type-pill reveal-on-scroll">🏛️ History</div>
              <div className="video-type-pill reveal-on-scroll">🔬 Science</div>
              <div className="video-type-pill reveal-on-scroll">💪 Motivational</div>
              <div className="video-type-pill reveal-on-scroll">✈️ Travel</div>
              <div className="video-type-pill reveal-on-scroll">🏋️ Fitness</div>
              <div className="video-type-pill reveal-on-scroll">👨‍🍳 Cooking</div>
              <div className="video-type-pill reveal-on-scroll">🎨 Art</div>
              <div className="video-type-pill reveal-on-scroll">💡 Fun Facts</div>
              <div className="video-type-pill reveal-on-scroll">📋 How To</div>
              <div className="video-type-pill reveal-on-scroll">⚡ Life Hacks</div>
              <div className="video-type-pill reveal-on-scroll">🐉 Fantasy</div>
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
              <div className="art-style reveal-on-scroll">
                <div className="art-preview" style={{ background: 'linear-gradient(135deg, #1a1a2e, #16213e)' }}></div>
                <span>Cinematic</span>
              </div>
              <div className="art-style reveal-on-scroll">
                <div className="art-preview" style={{ background: 'linear-gradient(135deg, #f5f5f5, #e0e0e0)' }}></div>
                <span>Minimal</span>
              </div>
              <div className="art-style reveal-on-scroll">
                <div className="art-preview" style={{ background: 'linear-gradient(135deg, #ff6b6b, #feca57)' }}></div>
                <span>Vibrant</span>
              </div>
              <div className="art-style reveal-on-scroll">
                <div className="art-preview" style={{ background: 'linear-gradient(135deg, #2d3436, #636e72)' }}></div>
                <span>Documentary</span>
              </div>
              <div className="art-style reveal-on-scroll">
                <div className="art-preview" style={{ background: 'linear-gradient(135deg, #a29bfe, #6c5ce7)' }}></div>
                <span>Animated</span>
              </div>
              <div className="art-style reveal-on-scroll">
                <div className="art-preview" style={{ background: 'linear-gradient(135deg, #fd79a8, #e84393)' }}></div>
                <span>Artistic</span>
              </div>
              <div className="art-style reveal-on-scroll">
                <div className="art-preview" style={{ background: 'linear-gradient(135deg, #ff9ff3, #f368e0)' }}></div>
                <span>Anime</span>
              </div>
              <div className="art-style reveal-on-scroll">
                <div className="art-preview" style={{ background: 'linear-gradient(135deg, #2d3436, #000000)' }}></div>
                <span>Scary</span>
              </div>
              <div className="art-style reveal-on-scroll">
                <div className="art-preview" style={{ background: 'linear-gradient(135deg, #81ecec, #74b9ff)' }}></div>
                <span>Watercolor</span>
              </div>
              <div className="art-style reveal-on-scroll">
                <div className="art-preview" style={{ background: 'linear-gradient(135deg, #00b894, #00cec9)' }}></div>
                <span>Pixel Art</span>
              </div>
              <div className="art-style reveal-on-scroll">
                <div className="art-preview" style={{ background: 'linear-gradient(135deg, #e17055, #d63031)' }}></div>
                <span>Tattoo Flash</span>
              </div>
              <div className="art-style reveal-on-scroll">
                <div className="art-preview" style={{ background: 'linear-gradient(135deg, #b2bec3, #636e72)' }}></div>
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
              <div className="feature reveal-on-scroll">
                <div className="feature-icon">🎯</div>
                <h3>6 Hooks + 6 Scripts</h3>
                <p>Don't settle for the first draft. Choose from 6 AI-generated hooks and 6 unique script versions for every video.</p>
              </div>
              <div className="feature reveal-on-scroll">
                <div className="feature-icon">🎬</div>
                <h3>AI Scene Animation</h3>
                <p>Transform still images into 5 or 10-second video clips with state-of-the-art AI animation and custom prompts.</p>
              </div>
              <div className="feature reveal-on-scroll">
                <div className="feature-icon">🎵</div>
                <h3>15 Music Tracks + AI</h3>
                <p>Choose from preset genres or describe custom music for AI to generate. Preview before selecting.</p>
              </div>
              <div className="feature reveal-on-scroll">
                <div className="feature-icon">🌐</div>
                <h3>Multi-Language</h3>
                <p>Translate your videos into any language to reach a global audience. Just 2 tokens per translation.</p>
              </div>
              <div className="feature reveal-on-scroll">
                <div className="feature-icon">🔄</div>
                <h3>Credits Roll Over</h3>
                <p>Unused video credits AND tokens roll over monthly. Build up reserves for big projects.</p>
              </div>
              <div className="feature reveal-on-scroll">
                <div className="feature-icon">🆓</div>
                <h3>First Regen Free</h3>
                <p>Not happy with a scene image? First regeneration per scene is always free. Additional regens just 5 tokens.</p>
              </div>
            </div>

            <div className="section-cta">
              <Link href="/features" className="btn btn-secondary">
                View All Features →
              </Link>
            </div>
          </div>
        </section>

        {/* Pricing Preview */}
        <section className="section">
          <div className="container">
            <div className="section-header">
              <h2>Simple, transparent pricing</h2>
              <p>Start free. Scale as you grow. Credits roll over monthly. Save up to 22% with annual billing.</p>
            </div>

            <div className="pricing-preview">
              <div className="pricing-card reveal-on-scroll">
                <div className="pricing-card-header">
                  <h3>Free Trial</h3>
                  <div className="price">$0</div>
                </div>
                <ul className="pricing-features">
                  <li>1 video</li>
                  <li>60 tokens</li>
                  <li>10 AI images</li>
                  <li>All features included</li>
                </ul>
                <Link href="/auth/signup" className="btn btn-secondary btn-block">
                  Try Free
                </Link>
              </div>

              <div className="pricing-card reveal-on-scroll">
                <div className="pricing-card-header">
                  <h3>Starter</h3>
                  <div className="price">$24.95<span>/mo</span></div>
                  <div className="price-annual">$249/year (save 17%)</div>
                </div>
                <ul className="pricing-features">
                  <li>30 videos per month</li>
                  <li>400 tokens</li>
                  <li>Credits roll over</li>
                  <li>All features included</li>
                </ul>
                <Link href="/pricing" className="btn btn-secondary btn-block">
                  Get Started
                </Link>
              </div>

              <div className="pricing-card featured reveal-on-scroll">
                <div className="popular-badge">Most Popular</div>
                <div className="pricing-card-header">
                  <h3>Creator</h3>
                  <div className="price">$49.95<span>/mo</span></div>
                  <div className="price-annual">$485/year (save 19%)</div>
                </div>
                <ul className="pricing-features">
                  <li>75 videos per month</li>
                  <li>900 tokens</li>
                  <li>Credits roll over</li>
                  <li>Priority processing</li>
                </ul>
                <Link href="/pricing" className="btn btn-primary btn-block">
                  Get Started
                </Link>
              </div>

              <div className="pricing-card reveal-on-scroll">
                <div className="pricing-card-header">
                  <h3>Pro</h3>
                  <div className="price">$99.95<span>/mo</span></div>
                  <div className="price-annual">$959/year (save 20%)</div>
                </div>
                <ul className="pricing-features">
                  <li>175 videos per month</li>
                  <li>2,000 tokens</li>
                  <li>Credits roll over</li>
                  <li>Bulk generation</li>
                </ul>
                <Link href="/pricing" className="btn btn-secondary btn-block">
                  Get Started
                </Link>
              </div>
            </div>

            <div className="section-cta">
              <Link href="/pricing" className="btn btn-secondary">
                See All Plans & Token Packs →
              </Link>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="cta-section">
          <div className="container">
            <h2>Ready to remix your first video?</h2>
            <p>Start creating original content in minutes. No credit card required.</p>
            <Link href="/auth/signup" className="btn btn-primary btn-lg">
              Get Started Free →
            </Link>
            <p className="cta-note">1 free video • 60 tokens • 12 art styles • 25 AI voices • Credits roll over</p>
          </div>
        </section>

        {/* Footer */}
        <footer className="landing-footer">
          <div className="footer-content">
            <div className="footer-brand">
              <div className="footer-logo">revidify</div>
              <p>Transform any video into original content. Paste. Remix. Post.</p>
            </div>
            <div className="footer-links-group">
              <h4>Product</h4>
              <div className="footer-links">
                <Link href="/features">Features</Link>
                <Link href="/pricing">Pricing</Link>
                <Link href="/how-it-works">How It Works</Link>
              </div>
            </div>
            <div className="footer-links-group">
              <h4>Company</h4>
              <div className="footer-links">
                <Link href="#">About</Link>
                <Link href="#">Contact</Link>
                <Link href="#">Blog</Link>
              </div>
            </div>
            <div className="footer-links-group">
              <h4>Legal</h4>
              <div className="footer-links">
                <Link href="#">Terms</Link>
                <Link href="#">Privacy</Link>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <div className="footer-copyright">© 2025 Revidify. All rights reserved.</div>
          </div>
        </footer>
      </div>
    </>);

}