import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import SEO from '@/components/SEO';
import LandingNavigation from '@/components/LandingNavigation';

export default function HowItWorksPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Scroll reveal animation for step cards
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).style.opacity = '1';
          (entry.target as HTMLElement).style.transform = 'translateY(0)';
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.step-card').forEach((el) => {
      (el as HTMLElement).style.opacity = '0';
      (el as HTMLElement).style.transform = 'translateY(30px)';
      (el as HTMLElement).style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <SEO
        title="How It Works — Revidify"
        description="From paste to post in 6 simple steps. Learn how Revidify transforms any video into original content." />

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
              priority
            />
          </Link>
          <LandingNavigation />
        </nav>

        {/* Page Hero */}
        <section className="page-hero">
          <div className="container">
            <h1>
              How{' '}
              <Image
                src="/revidifylogov2.png"
                alt="Revidify"
                width={350}
                height={102}
                style={{ display: 'inline-block', verticalAlign: 'middle', marginTop: '-2px' }} />
              {' '}
              works
            </h1>
            <p className="page-hero-description">From paste to post in 6 simple steps. </p><p className="page-hero-description">Full creative control at every stage.</p>
          </div>
        </section>

        {/* Steps Section */}
        <section className="section">
          <div className="container">

            {/* Step 1 */}
            <div className="step-card">
              <div className="step-card-header">
                <span className="step-number" style={{ fontSize: "40px" }}>01</span>
                <span className="step-icon">📋</span>
                <h3>Paste & Configure</h3>
              </div>
              <div className="step-card-body">
                <div className="step-text">
                  <p>Start by pasting any video link from TikTok, YouTube, Instagram, or YouTube Shorts. Then configure:</p>
                  <ul className="step-list">
                    <li><strong>Platform:</strong> YouTube, Instagram, TikTok, or YouTube Shorts</li>
                    <li><strong>Dimensions:</strong> Vertical (9:16), Horizontal (16:9), or Square (1:1)</li>
                    <li><strong>Art Style:</strong> 12 styles — Cinematic, Anime, Watercolor, Pixel Art, and more</li>
                    <li><strong>Video Type:</strong> History, Science, Motivational, Travel, and 7 more</li>
                    <li><strong>Tone:</strong> Friendly, Formal, Funny, Scary, Educational, and more</li>
                    <li><strong>Duration:</strong> 30 seconds to 5 minutes max</li>
                  </ul>
                  <div className="step-note">💡 Videos longer than 5 minutes are automatically summarized.</div>
                </div>
                <div className="step-visual">
                  <div className="config-preview">
                    <div className="config-row"><span>🎨 Art Style</span><span>Cinematic</span></div>
                    <div className="config-row"><span>📺 Video Type</span><span>History</span></div>
                    <div className="config-row"><span>🎭 Tone</span><span>Educational</span></div>
                    <div className="config-row"><span>⏱️ Duration</span><span>1:00</span></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="step-card">
              <div className="step-card-header">
                <span className="step-number" style={{ fontSize: "40px" }}>02</span>
                <span className="step-icon">✨</span>
                <h3>Choose Your Hook & Script</h3>
              </div>
              <div className="step-card-body">
                <div className="step-text">
                  <p>Our AI analyzes your video and generates options:</p>
                  <ul className="step-list">
                    <li><strong>6 Hook Options:</strong> Opening lines from our 500+ viral hooks library.</li>
                    <li><strong>6 Script Versions:</strong> Complete rewrites, each with a different approach.</li>
                    <li><strong>Original Script:</strong> View the original transcription for reference.</li>
                  </ul>
                  <p>Use the tabbed interface to switch between Original, Hooks, and Scripts.</p>
                </div>
                <div className="step-visual">
                  <div className="tab-preview">
                    <div className="tab-buttons">
                      <span>Original</span>
                      <span className="active">Hook</span>
                      <span>New Script</span>
                    </div>
                    <div className="hook-options">
                      <div className="hook-option selected">○ &quot;You won&apos;t believe what scientists just discovered...&quot;</div>
                      <div className="hook-option">○ &quot;This changes everything we thought we knew...&quot;</div>
                      <div className="hook-option">○ &quot;I spent 30 days researching this...&quot;</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="step-card">
              <div className="step-card-header">
                <span className="step-number" style={{ fontSize: "40px" }}>03</span>
                <span className="step-icon">🖼️</span>
                <h3>Edit Scenes & Add Animation</h3>
              </div>
              <div className="step-card-body">
                <div className="step-text">
                  <p>Your script is split into scenes, each with an AI-generated image in your chosen art style.</p>
                  <ul className="step-list">
                    <li><strong>Regenerate Images:</strong> First regen per scene is FREE. Additional attempts cost 5 tokens.</li>
                    <li><strong>Animate Scenes:</strong> Transform any scene into a 5-second (30 tokens) or 10-second (60 tokens) video clip.</li>
                    <li><strong>Animation Prompts:</strong> AI suggests motion, but you can edit the prompt to customize.</li>
                  </ul>
                  <p>Use &quot;Generate All&quot; buttons to batch process images or animations.</p>
                </div>
                <div className="step-visual">
                  <div className="scene-preview">
                    <div className="scene-card-mini">
                      <div className="scene-image">Scene 1</div>
                      <div className="scene-buttons"><span>🔄 Regen</span><span>🎬 Animate</span></div>
                    </div>
                    <div className="scene-card-mini">
                      <div className="scene-image animated">Scene 2 ▶</div>
                      <div className="scene-buttons"><span>🔄 Regen</span><span className="done">✓ Animated</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 4 */}
            <div className="step-card">
              <div className="step-card-header">
                <span className="step-number" style={{ fontSize: "40px" }}>04</span>
                <span className="step-icon">🎨</span>
                <h3>Customize Voice, Music & Style</h3>
              </div>
              <div className="step-card-body">
                <div className="step-text">
                  <p>Make it yours with complete audio and visual customization:</p>
                  <ul className="step-list">
                    <li><strong>25 AI Voices:</strong> Premium ElevenLabs voices with preview.</li>
                    <li><strong>Background Music:</strong> 15 genre tracks OR describe custom music for AI to generate.</li>
                    <li><strong>Still Image Motion:</strong> Ken Burns effects (Zoom In, Pan, Cinematic) — no extra tokens.</li>
                    <li><strong>Transitions:</strong> Fade, Slide, Cube, Flip, or Wipe between scenes.</li>
                    <li><strong>Captions:</strong> 8 fonts, custom size/color, shadow, stroke. Live preview.</li>
                  </ul>
                </div>
                <div className="step-visual">
                  <div className="config-preview">
                    <div className="config-row"><span>🗣️ Voice</span><span>Rachel</span></div>
                    <div className="config-row"><span>🎵 Music</span><span>Cinematic Epic</span></div>
                    <div className="config-row"><span>📸 Motion</span><span>Zoom In</span></div>
                    <div className="config-row"><span>🔀 Transition</span><span>Fade</span></div>
                    <div className="config-row"><span>💬 Captions</span><span>Bold / White</span></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 5 */}
            <div className="step-card">
              <div className="step-card-header">
                <span className="step-number" style={{ fontSize: "40px" }}>05</span>
                <span className="step-icon">▶️</span>
                <h3>Preview Your Video</h3>
              </div>
              <div className="step-card-body">
                <div className="step-text">
                  <p>Watch your complete video with all elements combined:</p>
                  <ul className="step-list">
                    <li>Scene images with Ken Burns motion effects</li>
                    <li>Animated video clips (if created)</li>
                    <li>Smooth transitions between scenes</li>
                    <li>AI voiceover narration</li>
                    <li>Background music (auto-mixed lower than voice)</li>
                    <li>Styled captions with timing</li>
                  </ul>
                  <p><strong>Not quite right?</strong> Jump back to edit any step, then regenerate.</p>
                </div>
                <div className="step-visual">
                  <div className="preview-player">
                    <div className="player-screen">▶ Preview</div>
                    <div className="player-controls">
                      <span>0:00</span>
                      <div className="player-bar"><div className="player-progress"></div></div>
                      <span>1:02</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 6 */}
            <div className="step-card">
              <div className="step-card-header">
                <span className="step-number" style={{ fontSize: "40px" }}>06</span>
                <span className="step-icon">🚀</span>
                <h3>Export & Download</h3>
              </div>
              <div className="step-card-body">
                <div className="step-text">
                  <p>Generate your final video in high quality:</p>
                  <ul className="step-list">
                    <li><strong>Resolution:</strong> 1080p HD</li>
                    <li><strong>Format:</strong> MP4 (H.264 video, AAC audio)</li>
                    <li><strong>Aspect Ratio:</strong> Your selected dimensions (9:16, 16:9, or 1:1)</li>
                  </ul>
                  <p>Download instantly or start a new project.</p>
                  <div className="step-note">💾 Projects auto-save from Step 2. Resume anytime from &quot;My Projects.&quot;</div>
                </div>
                <div className="step-visual">
                  <div className="export-preview">
                    <div className="export-progress"><div className="export-progress-fill"></div></div>
                    <div className="export-complete">✓ Your video is ready!</div>
                    <div className="export-button">💾 Download Video (1080p)</div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* CTA Section */}
        <section className="cta-section">
          <div className="container">
            <h2 style={{ color: "#ffffff" }}>Ready to create your first video?</h2>
            <p>Start with 1 free video and 60 tokens. No credit card required.</p>
            <Link href="/auth/signup" className="btn btn-primary btn-lg">Start Creating Free →</Link>
            <p className="cta-note">Credits roll over • 5 min max • 25 AI voices • 12 art styles</p>
          </div>
        </section>

        {/* Footer - matches index.tsx exactly */}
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