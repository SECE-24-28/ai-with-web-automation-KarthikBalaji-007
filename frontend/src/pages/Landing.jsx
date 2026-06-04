import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import Antigravity from '../components/ReactBits/Antigravity'
import BlurText from '../components/ReactBits/BlurText'
import RotatingText from '../components/ReactBits/RotatingText'
import ScrollReveal from '../components/ReactBits/ScrollReveal'
import ScrollStack, { ScrollStackItem } from '../components/ReactBits/ScrollStack'
import BorderGlow from '../components/ReactBits/BorderGlow'
import './Landing.css'

const FEATURES = [
  { icon: '⚡', title: 'Streaming Responses', desc: 'Watch NOVA think in real time, token by token.' },
  { icon: '🧠', title: 'Multiple Gemini Models', desc: 'Switch between Flash, Pro, and Thinking modes.' },
  { icon: '🗂️', title: 'Persistent History', desc: 'All your conversations, saved forever in the cloud.' },
  { icon: '🖼️', title: 'Multimodal', desc: 'Send images and files. NOVA understands everything.' },
  { icon: '🎙️', title: 'Voice In & Out', desc: 'Speak to NOVA. Let NOVA speak back.' },
  { icon: '🛡️', title: 'Secure by Default', desc: 'Google OAuth + Supabase RLS. Your data is yours.' },
]

export default function Landing() {
  const { user, loading, signInWithGoogle } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  
  const isLight = theme === 'light'
  const particleColor = isLight ? '#007aff' : '#ffffff'

  useEffect(() => {
    if (!loading && user) navigate('/chat')
  }, [user, loading, navigate])

  return (
    <div className="landing">
      {/* Ambient background blobs */}
      <div className="landing-blob blob-1" />
      <div className="landing-blob blob-2" />

      {/* Fullscreen Antigravity Background */}
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 0, opacity: isLight ? 0.8 : 0.4 }}>
        <Antigravity
          count={isLight ? 200 : 300}
          magnetRadius={6}
          ringRadius={8}
          waveSpeed={0.5}
          waveAmplitude={1.5}
          particleSize={isLight ? 1.5 : 2}
          lerpSpeed={0.08}
          color={particleColor}
          autoAnimate={true}
          particleVariance={1}
        />
      </div>

      {/* Navbar */}
      <nav className="landing-nav">
        <div className="nav-logo">
          <span className="logo-dot" />
          <span className="gradient-text font-semibold" style={{ fontSize: 20, letterSpacing: '-0.5px' }}>NOVA</span>
        </div>
        <div className="nav-actions" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button className="btn-icon" onClick={toggleTheme} aria-label="Toggle Theme">
            {isLight ? '🌙' : '☀️'}
          </button>
          <button className="btn-ghost" onClick={signInWithGoogle} id="nav-signin-btn">
            Sign in
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="landing-hero" style={{ position: 'relative', zIndex: 10 }}>
        <div className="hero-content animate-fade-up">
          <div className="hero-badge">
            <span className="badge badge-violet">Powered by Gemini</span>
          </div>
          <h1 className="hero-title" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2em' }}>
            <BlurText
              text="Intelligence,"
              delay={40}
              animateBy="letters"
              direction="bottom"
              className="gradient-text"
            />
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <RotatingText
                texts={['Reimagined.', 'Unbound.', 'Evolved.', 'Unleashed.']}
                mainClassName="gradient-text"
                staggerFrom={"last"}
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "-120%" }}
                staggerDuration={0.025}
                splitLevelClassName="overflow-hidden pb-0.5"
                transition={{ type: "spring", damping: 30, stiffness: 400 }}
                rotationInterval={3000}
              />
            </div>
          </h1>
          <ScrollReveal
            baseOpacity={0}
            enableBlur={true}
            baseRotation={2}
            blurStrength={4}
            containerClassName="hero-subtitle-container"
            textClassName="hero-subtitle"
          >
            NOVA blends the best of GPT, Gemini, Claude & Grok — streaming responses, persistent history, voice I/O, and a UI that feels alive.
          </ScrollReveal>
          <div className="hero-actions">
            <button className="btn-primary btn-hero" onClick={signInWithGoogle} id="hero-signin-btn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>
            <span className="hero-subtext">Free • No credit card required</span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="landing-features">
        <h2 className="features-title">Everything you need. Nothing you don't.</h2>
        <div style={{ height: '1200px', position: 'relative' }}>
          <ScrollStack className="features-stack">
            {FEATURES.map((f, i) => (
              <ScrollStackItem key={i}>
                <BorderGlow
                  backgroundColor={isLight ? '#ffffff' : '#120F17'}
                  colors={isLight ? ['#ff3b30', '#007aff', '#ff2d55'] : ['#555555', '#888888', '#aaaaaa']}
                  animated={true}
                  className="feature-glow-wrapper"
                  borderRadius={24}
                >
                  <div className="feature-card glass">
                    <span className="feature-icon">{f.icon}</span>
                    <h3 className="feature-name">{f.title}</h3>
                    <p className="feature-desc">{f.desc}</p>
                  </div>
                </BorderGlow>
              </ScrollStackItem>
            ))}
          </ScrollStack>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <span className="gradient-text font-semibold">NOVA</span>
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Built with Gemini · Supabase · React</span>
      </footer>
    </div>
  )
}
