'use client'
import { useState, useEffect, useRef } from 'react'

// ── Button ──────────────────────────────────────────────────────────────────
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  loading?: boolean
  fullWidth?: boolean
}

export function Button({
  variant = 'primary', loading, fullWidth, children, disabled, style, className, ...props
}: ButtonProps) {
  const base: React.CSSProperties = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    // Spacing: 16px top/bottom (4px grid), 32px left/right
    padding: '16px 32px',
    borderRadius: 99, border: 'none',
    fontFamily: 'var(--font-display)', fontWeight: 800,
    // Typography: body-level for buttons but in display font
    fontSize: 16,
    letterSpacing: 0.2,
    // Touch target: min 44px height
    minHeight: 44,
    width: fullWidth ? '100%' : undefined,
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.6 : 1,
    transition: 'all 0.12s ease',
  }

  const variants: Record<string, React.CSSProperties> = {
    primary: {
      background: 'var(--accent)', color: '#ffffff',
      boxShadow: '0 4px 16px rgba(79,70,229,0.3)',
    },
    secondary: {
      background: '#ffffff', color: 'var(--accent)',
      border: '2px solid var(--accent)',
      boxShadow: 'var(--shadow-sm)',
    },
    ghost: {
      background: 'transparent', color: 'var(--text2)',
      border: '1.5px solid var(--border)',
    },
    danger: {
      background: 'var(--red-light)', color: 'var(--red)',
      border: '1.5px solid rgba(239,68,68,0.2)',
    },
  }

  return (
    <button
      disabled={disabled || loading}
      className={`btn ${className || ''}`}
      style={{ ...base, ...variants[variant], ...style }}
      {...props}
    >
      {loading ? <LoadingDots /> : children}
    </button>
  )
}

// ── Input ───────────────────────────────────────────────────────────────────
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function Input({ label, error, style, ...props }: InputProps) {
  const [shaking, setShaking] = useState(false)
  const prevError = useRef(error)

  // Shake when a NEW error appears
  useEffect(() => {
    if (error && error !== prevError.current) {
      setShaking(true)
      const t = setTimeout(() => setShaking(false), 500)
      prevError.current = error
      return () => clearTimeout(t)
    }
    prevError.current = error
  }, [error])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {label && (
        <label style={{
          // Caption typography: 12px DM Sans 500 uppercase
          fontSize: 12, fontWeight: 500, color: 'var(--muted)',
          letterSpacing: 0.8, textTransform: 'uppercase',
        }}>
          {label}
        </label>
      )}
      <input
        className={shaking ? 'shake' : ''}
        style={{
          width: '100%',
          // Spacing: 16px top/bottom, 20px left/right (4px grid)
          padding: '16px 20px',
          // Touch target: min 48px height
          minHeight: 48,
          background: '#ffffff',
          border: `1.5px solid ${error ? 'var(--red)' : '#e5e7eb'}`,
          borderRadius: 16, color: 'var(--text)',
          // Body typography: 16px
          fontSize: 16,
          transition: 'border-color 0.15s, box-shadow 0.15s',
          ...style,
        }}
        onFocus={e => {
          e.currentTarget.style.borderColor = 'var(--accent)'
          e.currentTarget.style.boxShadow = '0 0 0 3px rgba(79,70,229,0.1)'
        }}
        onBlur={e => {
          e.currentTarget.style.borderColor = error ? 'var(--red)' : '#e5e7eb'
          e.currentTarget.style.boxShadow = 'none'
        }}
        {...props}
      />
      {error && (
        <span style={{ fontSize: 12, color: 'var(--red)', fontWeight: 500 }}>{error}</span>
      )}
    </div>
  )
}

// ── Card ────────────────────────────────────────────────────────────────────
export function Card({ children, style, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  const [hovered, setHovered] = useState(false)
  return (
    <div
      style={{
        background: 'var(--card)', border: '1px solid var(--border)',
        borderRadius: 20, padding: 20,
        boxShadow: hovered ? 'var(--shadow)' : 'var(--shadow-sm)',
        transition: 'box-shadow 0.2s ease',
        ...style,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      {...props}
    >
      {children}
    </div>
  )
}

// ── LoadingDots ──────────────────────────────────────────────────────────────
export function LoadingDots() {
  return (
    <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{
          width: 6, height: 6, borderRadius: '50%', background: 'currentColor',
          animation: `bounce 0.9s ease-in-out ${i * 0.2}s infinite`,
        }} />
      ))}
    </span>
  )
}

// ── EmojiPicker ─────────────────────────────────────────────────────────────
const HABIT_EMOJIS = ['🚶','📚','🌅','💧','🧘','🏃','✍️','🥗','😴','🎯','💪','🛏️','🎸','🧹','🐕']
const AVATAR_EMOJIS = ['🦊','🐻','🐝','🐺','🦁','🐯','🦋','🦄','🐸','🐧','🦅','🐬']

export function EmojiPicker({
  value, onChange, type = 'habit'
}: { value: string, onChange: (e: string) => void, type?: 'habit' | 'avatar' }) {
  const emojis = type === 'habit' ? HABIT_EMOJIS : AVATAR_EMOJIS
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {emojis.map(e => (
        <button key={e} type="button" onClick={() => onChange(e)} style={{
          // Touch target: 48x48px minimum
          width: 48, height: 48, minWidth: 48, minHeight: 48,
          borderRadius: 12,
          border: `2px solid ${value === e ? 'var(--accent)' : '#e5e7eb'}`,
          background: value === e ? 'var(--accent-light)' : '#ffffff',
          fontSize: 22, transition: 'all 0.12s',
          transform: value === e ? 'scale(1.1)' : 'scale(1)',
          cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {e}
        </button>
      ))}
    </div>
  )
}

// ── Avatar ───────────────────────────────────────────────────────────────────
export function Avatar({ emoji, size = 40, highlight }: { emoji: string, size?: number, highlight?: boolean }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: highlight ? 'var(--accent-light)' : '#f4f3ef',
      border: `2.5px solid ${highlight ? 'var(--accent)' : '#e5e7eb'}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.48, flexShrink: 0,
      boxShadow: highlight ? '0 0 0 3px rgba(79,70,229,0.15)' : 'none',
    }}>
      {emoji}
    </div>
  )
}

// ── Confetti ─────────────────────────────────────────────────────────────────
export function Confetti({ active }: { active: boolean }) {
  if (!active) return null
  const COLORS = ['#4f46e5', '#22c55e', '#f97316', '#fbbf24', '#a855f7', '#ec4899']
  const particles = Array.from({ length: 24 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    delay: Math.random() * 0.4,
    size: 6 + Math.random() * 7,
    shape: Math.random() > 0.5 ? '50%' : '2px',
  }))
  return (
    <>
      {particles.map(p => (
        <div key={p.id} style={{
          position: 'fixed', left: `${p.x}%`, top: '30%',
          width: p.size, height: p.size,
          borderRadius: p.shape,
          background: p.color, zIndex: 9999, pointerEvents: 'none',
          animation: `fall 1.5s ${p.delay}s ease-in forwards`,
        }} />
      ))}
    </>
  )
}

// ── Tab Bar ──────────────────────────────────────────────────────────────────
// icon accepts a ReactNode so callers can pass Lucide icons
export function TabBar({ tabs, active, onChange }: {
  tabs: { id: string, label: string, icon: React.ReactNode }[],
  active: string,
  onChange: (id: string) => void,
}) {
  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
      width: '100%', maxWidth: 'var(--max-w)',
      background: '#ffffff',
      borderTop: '1px solid #f0f0f0',
      boxShadow: '0 -4px 20px rgba(0,0,0,0.04)',
      display: 'flex', zIndex: 100,
    }}>
      {tabs.map(t => {
        const isActive = active === t.id
        return (
          <button key={t.id} onClick={() => onChange(t.id)} style={{
            flex: 1,
            // Touch target: min 56px tall
            minHeight: 56,
            padding: '12px 0 16px',
            background: 'none', border: 'none',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
            color: isActive ? 'var(--accent)' : 'var(--muted)',
            transition: 'color 0.15s',
            position: 'relative',
            cursor: 'pointer',
          }}>
            {/* Icon: sized by the icon prop itself (22px Lucide icons) */}
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {t.icon}
            </span>
            <span style={{
              // Caption typography: 12px
              fontSize: 12, fontWeight: isActive ? 800 : 500,
              fontFamily: isActive ? 'var(--font-display)' : 'var(--font-body)',
              letterSpacing: 0.3,
            }}>
              {t.label}
            </span>
            {isActive && (
              <span style={{
                position: 'absolute', bottom: 6, width: 4, height: 4,
                borderRadius: '50%', background: 'var(--accent)',
              }} />
            )}
          </button>
        )
      })}
    </nav>
  )
}

// ── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children }: {
  open: boolean, onClose: () => void, title: string, children: React.ReactNode
}) {
  if (!open) return null
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)',
      display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      zIndex: 200, backdropFilter: 'blur(6px)',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        width: '100%', maxWidth: 'var(--max-w)',
        background: '#ffffff', borderRadius: '28px 28px 0 0',
        border: '1px solid var(--border)', borderBottom: 'none',
        // Spacing: 8px top, 24px sides, 48px bottom (4px grid)
        padding: '8px 24px 48px',
        animation: 'slideUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
        maxHeight: '92vh', overflowY: 'auto',
      }}>
        {/* Drag handle */}
        <div style={{ width: 40, height: 4, borderRadius: 99, background: '#e5e7eb', margin: '16px auto 24px' }} />
        {/* Hero heading: 28px Nunito */}
        <h3 style={{
          fontFamily: 'var(--font-display)', fontWeight: 900,
          fontSize: 28, marginBottom: 24, color: 'var(--text)',
        }}>
          {title}
        </h3>
        {children}
      </div>
    </div>
  )
}

// ── Toast ─────────────────────────────────────────────────────────────────────
export function Toast({ message, visible, variant = 'success' }: {
  message: string, visible: boolean, variant?: 'success' | 'warning' | 'info'
}) {
  if (!visible) return null
  const styles: Record<string, React.CSSProperties> = {
    success: { background: 'var(--green)', color: '#ffffff' },
    warning: { background: 'var(--orange-light)', color: 'var(--orange)', border: '1px solid rgba(249,115,22,0.25)' },
    info:    { background: 'var(--accent-light)', color: 'var(--accent)', border: '1px solid rgba(79,70,229,0.2)' },
  }
  return (
    <div style={{
      position: 'fixed', bottom: 80, left: '50%', transform: 'translateX(-50%)',
      maxWidth: 320, width: 'calc(100% - 48px)',
      padding: '12px 20px', borderRadius: 16,
      fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15,
      textAlign: 'center', zIndex: 500,
      animation: 'fadeUp 0.35s ease both',
      boxShadow: 'var(--shadow)',
      ...styles[variant],
    }}>
      {message}
    </div>
  )
}
