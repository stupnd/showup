'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Zap } from 'lucide-react'
import { signIn } from '@/lib/supabase'
import { Button, Input } from '@/components/ui'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!email || !password) {
      setFormError('Fill in both fields to continue')
      return
    }
    setLoading(true)
    setFormError('')
    const { error: err } = await signIn(email, password)
    if (err) {
      setFormError('Hmm, those details don\'t match. Try again?')
      setLoading(false)
      return
    }
    router.push('/home')
  }

  return (
    <div style={{ minHeight: '100vh', background: '#ffffff', display: 'flex', flexDirection: 'column' }}>

      {/* ── Hero / emoji collage ── */}
      <div
        className="fade-up"
        style={{
          background: 'var(--bg2)',
          // Spacing: 56px top, 24px sides, 32px bottom
          padding: '56px 24px 32px',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
        }}
      >
          {/* Brand mark — Zap icon replaces the emoji grid logo */}
        <div style={{
          width: 80, height: 80, borderRadius: 24,
          background: '#ffffff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 20,
          boxShadow: 'var(--shadow)',
          animation: 'pop 0.4s ease both',
        }}>
          <Zap size={40} color="var(--accent)" strokeWidth={2} />
        </div>

        {/* Brand — hero heading: 48px Nunito 900 */}
        <h1 style={{
          fontFamily: 'var(--font-display)', fontSize: 48, fontWeight: 900,
          color: 'var(--accent)', lineHeight: 1, letterSpacing: -1,
        }}>
          Showup.
        </h1>
        {/* Body: 15px */}
        <p style={{ color: 'var(--text2)', marginTop: 8, fontSize: 15, fontWeight: 500 }}>
          Build habits. Hold each other accountable.
        </p>
      </div>

      {/* ── Form area ── */}
      <div style={{
        flex: 1,
        // Spacing: 32px top, 24px sides, 48px bottom
        padding: '32px 24px 48px',
        display: 'flex', flexDirection: 'column',
        maxWidth: 360, width: '100%', margin: '0 auto',
      }}>
        <div className="fade-up-2" style={{ marginBottom: 32 }}>
          {/* Hero heading: 28px */}
          <h2 style={{
            fontFamily: 'var(--font-display)', fontSize: 28,
            fontWeight: 900, color: 'var(--text)', marginBottom: 8,
          }}>
            Welcome back 👋
          </h2>
          {/* Body: 15px */}
          <p style={{ color: 'var(--text2)', fontSize: 15, fontWeight: 500 }}>
            Your group is waiting for you.
          </p>
        </div>

        <div className="fade-up-3" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Inline API error banner — replaces alert() */}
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
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
          />

          {/* ── Hero action: most prominent element on screen ── */}
          <Button
            fullWidth
            loading={loading}
            onClick={handleLogin}
            style={{ marginTop: 8 }}
          >
            Log in →
          </Button>
        </div>

        {/* Footer link */}
        <div className="fade-up-4" style={{
          marginTop: 32, textAlign: 'center',
          // Body: 15px
          fontSize: 15, color: 'var(--muted)', fontWeight: 500,
        }}>
          Don't have an account?{' '}
          <Link href="/auth/signup" style={{
            color: 'var(--accent)', fontWeight: 800,
            fontFamily: 'var(--font-display)',
          }}>
            Sign up
          </Link>
        </div>
      </div>
    </div>
  )
}
