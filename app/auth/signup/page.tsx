'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Zap, ChevronLeft } from 'lucide-react'
import { signUp } from '@/lib/supabase'
import { Button, Input, EmojiPicker } from '@/components/ui'

export default function SignupPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [name, setName] = useState('')
  const [avatarEmoji, setAvatarEmoji] = useState('🦊')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSignup = async () => {
    if (!email || !password) {
      setFormError('Fill in both fields to continue')
      return
    }
    setLoading(true)
    setFormError('')
    const { error: err } = await signUp(email, password, name, avatarEmoji)
    if (err) {
      setFormError('Hmm, something went wrong. Try a different email?')
      setLoading(false)
      return
    }
    router.push('/home')
  }

  return (
    <div style={{ minHeight: '100vh', background: '#ffffff' }}>

      {/* ── Mini hero header ── */}
      <div
        style={{
          background: 'var(--bg2)',
          // Spacing: 48px top, 24px sides, 24px bottom
          padding: '48px 24px 24px',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
        }}
        className="fade-up"
      >
        {/* Brand mark — Zap replaces emoji row */}
        <div style={{
          width: 72, height: 72, borderRadius: 20,
          background: '#ffffff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 20,
          boxShadow: 'var(--shadow)',
          animation: 'pop 0.4s ease both',
        }}>
          <Zap size={36} color="var(--accent)" strokeWidth={2} />
        </div>
        {/* Brand — hero heading */}
        <h1 style={{
          fontFamily: 'var(--font-display)', fontSize: 40, fontWeight: 900,
          color: 'var(--accent)', letterSpacing: -0.5,
        }}>
          Showup.
        </h1>
      </div>

      {/* ── Content ── */}
      <div style={{
        // Spacing: 32px top, 24px sides, 48px bottom
        padding: '32px 24px 48px',
        maxWidth: 360, width: '100%', margin: '0 auto',
      }}>

        {/* ── STEP 1: Name + avatar ── */}
        {step === 1 && (
          <div key="step1">
            <div className="fade-up" style={{ marginBottom: 32 }}>
              {/* Hero heading: 28px */}
              <h2 style={{
                fontFamily: 'var(--font-display)', fontSize: 28,
                fontWeight: 900, color: 'var(--text)', marginBottom: 8,
              }}>
                Who are you? 👋
              </h2>
              <p style={{ color: 'var(--text2)', fontSize: 15, fontWeight: 500 }}>
                Pick your name and vibe.
              </p>
            </div>

            <div className="fade-up-2" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <Input
                label="Your name"
                placeholder="e.g. Stuti"
                value={name}
                onChange={e => setName(e.target.value)}
              />

              <div>
                <label style={{
                  fontSize: 12, fontWeight: 500, color: 'var(--muted)',
                  letterSpacing: 0.8, textTransform: 'uppercase',
                  display: 'block', marginBottom: 12,
                }}>
                  Pick your avatar
                </label>
                <EmojiPicker type="avatar" value={avatarEmoji} onChange={setAvatarEmoji} />
              </div>

              {/* Preview card — appears only when name is typed */}
              {name && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 16,
                  padding: '16px',
                  background: 'var(--accent-light)',
                  borderRadius: 16,
                  border: '1.5px solid rgba(79,70,229,0.2)',
                  animation: 'pop 0.3s ease both',
                }}>
                  <div style={{
                    width: 52, height: 52, borderRadius: '50%',
                    background: '#ffffff', border: '2.5px solid var(--accent)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26,
                  }}>
                    {avatarEmoji}
                  </div>
                  <div>
                    <div style={{
                      fontFamily: 'var(--font-display)', fontWeight: 800,
                      fontSize: 16, color: 'var(--text)',
                    }}>
                      {name}
                    </div>
                    <div style={{ color: 'var(--muted)', fontSize: 12, fontWeight: 500, marginTop: 4 }}>
                      Ready to show up 🔥
                    </div>
                  </div>
                </div>
              )}

              {/* ── Hero action: Next ── */}
              <Button
                fullWidth
                onClick={() => { if (name.trim()) setStep(2) }}
                disabled={!name.trim()}
              >
                Next →
              </Button>
            </div>
          </div>
        )}

        {/* ── STEP 2: Email + password ── */}
        {step === 2 && (
          <div key="step2">
            <button
              onClick={() => setStep(1)}
              style={{
                background: 'none', border: 'none', color: 'var(--muted)',
                fontSize: 15, fontWeight: 600, marginBottom: 24,
                display: 'flex', alignItems: 'center', gap: 8,
                cursor: 'pointer',
                // Touch target
                minHeight: 44,
              }}
            >
              {/* ChevronLeft replaces ← */}
              <ChevronLeft size={20} strokeWidth={2} style={{ flexShrink: 0 }} />
              Back
            </button>

            <div className="fade-up" style={{ marginBottom: 32 }}>
              {/* Hero heading: 28px */}
              <h2 style={{
                fontFamily: 'var(--font-display)', fontSize: 28,
                fontWeight: 900, color: 'var(--text)', marginBottom: 8,
              }}>
                Almost there, {name} 🚀
              </h2>
              <p style={{ color: 'var(--text2)', fontSize: 15, fontWeight: 500 }}>
                Create your account to start showing up.
              </p>
            </div>

            <div className="fade-up-2" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Inline API error banner */}
              {formError && (
                <div style={{
                  fontSize: 15, color: 'var(--red)',
                  background: 'var(--red-light)',
                  border: '1px solid rgba(239,68,68,0.2)',
                  padding: '12px 16px', borderRadius: 16, fontWeight: 500,
                  animation: 'fadeUp 0.3s ease both',
                }}>
                  {formError}
                </div>
              )}

              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
              <Input
                label="Password"
                type="password"
                placeholder="Choose something strong"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />

              {/* ── Hero action: Let's go ── */}
              <Button
                fullWidth
                loading={loading}
                onClick={handleSignup}
                style={{ marginTop: 8 }}
              >
                Let's go 🚀
              </Button>
            </div>
          </div>
        )}

        {/* Footer link */}
        <div style={{
          marginTop: 32, textAlign: 'center',
          fontSize: 15, color: 'var(--muted)', fontWeight: 500,
        }}>
          Already have an account?{' '}
          <Link href="/auth/login" style={{
            color: 'var(--accent)', fontWeight: 800,
            fontFamily: 'var(--font-display)',
          }}>
            Log in
          </Link>
        </div>
      </div>
    </div>
  )
}
