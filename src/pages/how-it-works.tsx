import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import SEO from '@/components/SEO'
import styles from '@/styles/HowItWorks.module.css'

export default function HowItWorksPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const stepRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    // Smooth reveal on scroll
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).style.opacity = '1';
          (entry.target as HTMLElement).style.transform = 'translateY(0)';
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    stepRefs.current.forEach(el => {
      if (el) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, []);

  const addToRefs = (el: HTMLDivElement | null) => {
    if (el && !stepRefs.current.includes(el)) {
      stepRefs.current.push(el);
    }
  };

  return (
    <>
      <SEO
        title="How It Works — Revidify"
        description="From paste to post in 6 simple steps. Learn how Revidify transforms any video into original content."
      />
      
      <div className="bg-gradient"></div>

      {/* Navigation */}
      <nav className="landing-nav">
        <Link href="/" className="logo">revidify</Link>
        <div className={`nav-links ${mobileMenuOpen ? 'active' : ''}`}>
          <Link href="/how-it-works" className="active" style={{ color: 'var(--accent)' }}>How It Works</Link>
          <Link href="/features">Features</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/signup" className="btn btn-primary">Try Free</Link>
        </div>
        <button 
          className={`mobile-menu-btn ${mobileMenuOpen ? 'active' : ''}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Menu"
        >
          <span></span><span></span><span></span>
        </button>
      </nav>

      {/* Hero Section */}
      <section className={styles['page-hero']}>
        <div className="container">
          <h1>How <span className="gradient-text">Revidify</span> works</h1>
          <p className={styles['page-hero-description']}>From paste to post in 6 simple steps. Full creative control at every stage.</p>
        </div>
      </section>

      {/* Steps Section */}
      <section className="section">
        <div className="container">

          {/* Step 1 */}
          <div className={styles['step-block']} ref={addToRefs}>
            <div className={styles['step-block-header']}>
              <span className={styles['step-number-large']}>01</span>
              <h2>Paste & Configure</h2>
            </div>
            <div className={styles['step-block-content']}>
              <div className={styles['step-block-text']}>
                <p>Start by pasting any video link from TikTok, YouTube, Instagram, or YouTube Shorts. Then configure:</p>
                <ul className={styles['step-list']}>
                  <li><strong>Platform:</strong> YouTube, Instagram, TikTok, or YouTube Shorts</li>
                  <li><strong>Dimensions:</strong> Vertical (9:16), Horizontal (16:9), or Square (1:1)</li>
                  <li><strong>Art Style:</strong> 12 styles — Cinematic, Anime, Watercolor, Pixel Art, and more</li>
                  <li><strong>Video Type:</strong> History, Science, Motivational, Travel, Fitness, Cooking, Art, Fun Facts, How To, Life Hacks, or Fantasy</li>
                  <li><strong>Tone:</strong> Friendly, Formal, Funny, Scary, Interesting, Educational, or Inspirational</li>
                  <li><strong>Duration:</strong> 30 seconds to 5 minutes max</li>
                </ul>
                <div className={styles['step-note']}>💡 Videos longer than 5 minutes are automatically summarized to fit.</div>
              </div>
              <div className={styles['step-block-visual']}>
                <div className={styles['config-preview']}>
                  <div className={styles['config-row']}><span>🎨 Art Style</span><span>Cinematic</span></div>
                  <div className={styles['config-row']}><span>📺 Video Type</span><span>History</span></div>
                  <div className={styles['config-row']}><span>🎭 Tone</span><span>Educational</span></div>
                  <div className={styles['config-row']}><span>⏱️ Duration</span><span>1:00</span></div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className={styles['step-block']} ref={addToRefs}>
            <div className={styles['step-block-header']}>
              <span className={styles['step-number-large']}>02</span>
              <h2>Choose Your Hook & Script</h2>
            </div>
            <div className={styles['step-block-content']}>
              <div className={styles['step-block-text']}>
                <p>Our AI analyzes your video and generates options:</p>
                <ul className={styles['step-list']}>
                  <li><strong>6 Hook Options:</strong> Opening lines from our 500+ viral hooks library. Designed to capture attention in the first 3 seconds.</li>
                  <li><strong>6 Script Versions:</strong> Complete rewrites, each with a different approach. Expand to read full scripts before deciding.</li>
                  <li><strong>Original Script:</strong> View the original transcription for reference.</li>
                </ul>
                <p>Use the tabbed interface to switch between Original, Hooks, and Scripts.</p>
              </div>
              <div className={styles['step-block-visual']}>
                <div className={styles['tab-preview']}>
                  <div className={styles['tab-buttons']}>
                    <span>Original</span>
                    <span className={styles.active}>Hook</span>
                    <span>New Script</span>
                  </div>
                  <div className={styles['hook-options']}>
                    <div className={`${styles['hook-option']} ${styles.selected}`}>○ "You won't believe what scientists just discovered..."</div>
                    <div className={styles['hook-option']}>○ "This changes everything we thought we knew..."</div>
                    <div className={styles['hook-option']}>○ "I spent 30 days researching this..."</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className={styles['step-block']} ref={addToRefs}>
            <div className={styles['step-block-header']}>
              <span className={styles['step-number-large']}>03</span>
              <h2>Edit Scenes & Add Animation</h2>
            </div>
            <div className={styles['step-block-content']}>
              <div className={styles['step-block-text']}>
                <p>Your script is split into scenes, each with an AI-generated image in your chosen art style.</p>
                <ul className={styles['step-list']}>
                  <li><strong>Edit Script:</strong> Modify the combined script anytime. Updating regenerates all scene images.</li>
                  <li><strong>Regenerate Images:</strong> First regen per scene is FREE. Additional attempts cost 5 tokens.</li>
                  <li><strong>Animate Scenes:</strong> Transform any scene into a 5-second (30 tokens) or 10-second (60 tokens) video clip.</li>
                  <li><strong>Animation Prompts:</strong> AI suggests motion, but you can edit the prompt to customize exactly how the scene animates.</li>
                </ul>
                <p>Use "Generate All Images" or "Generate All Animations" buttons to batch process.</p>
              </div>
              <div className={styles['step-block-visual']}>
                <div className={styles['scene-preview']}>
                  <div className={styles['scene-card']}>
                    <div className={styles['scene-image']}>Scene 1</div>
                    <div className={styles['scene-buttons']}>
                      <span>🔄 Regen</span>
                      <span>🎬 Animate</span>
                    </div>
                  </div>
                  <div className={styles['scene-card']}>
                    <div className={`${styles['scene-image']} ${styles.animated}`}>Scene 2 ▶</div>
                    <div className={styles['scene-buttons']}>
                      <span>🔄 Regen</span>
                      <span className={styles.done}>✓ Animated</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 4 */}
          <div className={styles['step-block']} ref={addToRefs}>
            <div className={styles['step-block-header']}>
              <span className={styles['step-number-large']}>04</span>
              <h2>Customize Voice, Music & Style</h2>
            </div>
            <div className={styles['step-block-content']}>
              <div className={styles['step-block-text']}>
                <p>Make it yours with complete audio and visual customization:</p>
                <ul className={styles['step-list']}>
                  <li><strong>25 AI Voices:</strong> Premium ElevenLabs voices. Preview each with sample audio before selecting.</li>
                  <li><strong>Background Music:</strong> 15 genre tracks OR describe custom music for AI to generate.</li>
                  <li><strong>Still Image Motion:</strong> Ken Burns effects (Zoom In, Pan Left/Right, Cinematic) for non-animated scenes. No extra tokens.</li>
                  <li><strong>Transitions:</strong> Fade, Slide, Cube, Flip, or Wipe between scenes.</li>
                  <li><strong>Captions:</strong> 8 fonts, custom size/color, shadow, stroke, and position. Live preview.</li>
                </ul>
              </div>
              <div className={styles['step-block-visual']}>
                <div className={styles['config-preview']}>
                  <div className={styles['config-row']}><span>🗣️ Voice</span><span>Rachel</span></div>
                  <div className={styles['config-row']}><span>🎵 Music</span><span>Cinematic Epic</span></div>
                  <div className={styles['config-row']}><span>📸 Motion</span><span>Zoom In</span></div>
                  <div className={styles['config-row']}><span>🔀 Transition</span><span>Fade</span></div>
                  <div className={styles['config-row']}><span>💬 Captions</span><span>Bold / White / Bottom</span></div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 5 */}
          <div className={styles['step-block']} ref={addToRefs}>
            <div className={styles['step-block-header']}>
              <span className={styles['step-number-large']}>05</span>
              <h2>Preview Your Video</h2>
            </div>
            <div className={styles['step-block-content']}>
              <div className={styles['step-block-text']}>
                <p>Watch your complete video with all elements combined:</p>
                <ul className={styles['step-list']}>
                  <li>Scene images with Ken Burns motion effects</li>
                  <li>Animated video clips (if created)</li>
                  <li>Smooth transitions between scenes</li>
                  <li>AI voiceover narration</li>
                  <li>Background music (auto-mixed lower than voice)</li>
                  <li>Styled captions with timing</li>
                </ul>
                <p><strong>Not quite right?</strong> Jump back to edit any step, then regenerate the preview.</p>
              </div>
              <div className={styles['step-block-visual']}>
                <div className={styles['preview-player']}>
                  <div className={styles['player-screen']}>▶ Preview</div>
                  <div className={styles['player-controls']}>
                    <span>0:00</span>
                    <div className={styles['player-bar']}><div className={styles['player-progress']}></div></div>
                    <span>1:02</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 6 */}
          <div className={styles['step-block']} ref={addToRefs}>
            <div className={styles['step-block-header']}>
              <span className={styles['step-number-large']}>06</span>
              <h2>Export & Download</h2>
            </div>
            <div className={styles['step-block-content']}>
              <div className={styles['step-block-text']}>
                <p>Generate your final video in high quality:</p>
                <ul className={styles['step-list']}>
                  <li><strong>Resolution:</strong> 1080p HD</li>
                  <li><strong>Format:</strong> MP4 (H.264 video, AAC audio)</li>
                  <li><strong>Aspect Ratio:</strong> Your selected dimensions (9:16, 16:9, or 1:1)</li>
                </ul>
                <p>Watch the progress bar as your video renders. Once complete, download instantly.</p>
                <div className={styles['step-note']}>💾 Projects auto-save from Step 2. Resume anytime from "My Projects."</div>
              </div>
              <div className={styles['step-block-visual']}>
                <div className={styles['export-preview']}>
                  <div className={styles['export-progress']}><div className={styles['export-progress-fill']}></div></div>
                  <div className={styles['export-complete']}>✓ Your video is ready!</div>
                  <div className={styles['export-button']}>💾 Download Video (1080p)</div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <h2>Ready to create your first video?</h2>
          <p>Start with 1 free video and 60 tokens. No credit card required.</p>
          <Link href="/signup" className="btn btn-primary btn-lg">Start Creating Free →</Link>
          <p className={styles['cta-note']}>Credits roll over • 5 min max • 25 AI voices • 12 art styles</p>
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
    </>
  )
}