'use client'
import { useState } from 'react'
import { CheckCircle2, Plus, Flame } from 'lucide-react'
import { Confetti } from '@/components/ui'
import type { Habit } from '@/types'

interface HabitCardProps {
  habit: Habit
  onCheckIn: (habitId: string) => Promise<void>
  /** Called after a successful check-in — parent uses this to detect "all done" */
  onCheckInSuccess?: () => void
}

// Map emoji → strip/circle accent color
const EMOJI_COLOR_MAP: Record<string, string> = {
  '🚶': '#f97316', '🏃': '#f97316', '💪': '#f97316', '🐕': '#f97316',
  '📚': '#4f46e5', '✍️': '#4f46e5', '🎯': '#4f46e5', '🧘': '#4f46e5',
  '🌅': '#fbbf24', '😴': '#6366f1', '🛏️': '#6366f1',
  '💧': '#22c55e', '🥗': '#22c55e', '🧹': '#22c55e',
  '🎸': '#a855f7',
}

function getEmojiColor(emoji: string): string {
  return EMOJI_COLOR_MAP[emoji] || '#4f46e5'
}

function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},${alpha})`
}

export function HabitCard({ habit, onCheckIn, onCheckInSuccess }: HabitCardProps) {
  // ── Optimistic state ────────────────────────────
  // We show "done" visually BEFORE the API call completes.
  // If the API call fails, we revert and show an inline error.
  const [optimisticDone, setOptimisticDone] = useState(false)
  const [inlineError, setInlineError] = useState('')

  // ── Celebration state ───────────────────────────
  const [showConfetti, setShowConfetti] = useState(false)
  const [dayOneToast, setDayOneToast] = useState(false)  // first check-in for this habit

  const [hovered, setHovered] = useState(false)

  const color = getEmojiColor(habit.emoji)
  // Use optimistic state OR the server-confirmed state (whichever is true)
  const done = habit.checked_in_today || optimisticDone
  const wasFirstCheckIn = (habit.streak || 0) === 0

  const handleCheckIn = async () => {
    if (done) return

    // ── 1. Optimistic update (instant, <100ms) ──
    setOptimisticDone(true)
    setShowConfetti(true)
    setTimeout(() => setShowConfetti(false), 1600)

    // Show "Day 1 🔥" toast if this is the habit's first ever check-in
    if (wasFirstCheckIn) {
      setDayOneToast(true)
      setTimeout(() => setDayOneToast(false), 2500)
    }

    // ── 2. Background API call ──────────────────
    try {
      await onCheckIn(habit.id)
      // Let parent know this succeeded (home page uses this to detect all-done)
      onCheckInSuccess?.()
    } catch {
      // ── 3. Revert on failure ────────────────
      setOptimisticDone(false)
      setInlineError('Hmm, something went wrong. Tap to try again.')
      setTimeout(() => setInlineError(''), 4000)
    }
  }

  return (
    <>
      <Confetti active={showConfetti} />

      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div
          style={{
            background: done ? 'var(--green-light)' : '#ffffff',
            border: `1px solid ${done ? 'rgba(34,197,94,0.25)' : 'var(--border)'}`,
            borderRadius: 20,
            display: 'flex', alignItems: 'center',
            overflow: 'hidden',
            boxShadow: hovered && !done ? 'var(--shadow)' : 'var(--shadow-sm)',
            transition: 'background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
          }}
        >
          {/* Left colored strip — 4px wide */}
          <div style={{
            width: 4, alignSelf: 'stretch', flexShrink: 0,
            background: done ? '#22c55e' : color,
            transition: 'background 0.3s ease',
          }} />

          {/* Card content — spacing: 16px all sides, 16px gap */}
          <div style={{
            display: 'flex', alignItems: 'center',
            gap: 16, padding: '16px', flex: 1,
          }}>
            {/* Emoji in soft circle */}
            <div style={{
              width: 48, height: 48, borderRadius: 16,
              background: done ? 'rgba(34,197,94,0.12)' : hexToRgba(color, 0.1),
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 24, flexShrink: 0,
              transition: 'background 0.3s ease',
            }}>
              {habit.emoji}
            </div>

            {/* Text info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                // Body typography: 16px Nunito 800 for habit name
                fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16,
                color: done ? '#15803d' : 'var(--text)',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                transition: 'color 0.2s ease',
              }}>
                {habit.name}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                {/* Streak pill — Flame replaces 🔥 */}
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  background: 'var(--orange-light)', color: 'var(--orange)',
                  // Caption: 12px
                  fontSize: 12, fontWeight: 700, padding: '2px 8px',
                  borderRadius: 99,
                }}>
                  <Flame size={12} color="#f97316" strokeWidth={2.5} style={{ flexShrink: 0 }} />
                  {done ? (habit.streak || 0) + 1 : (habit.streak || 0)} day{((done ? (habit.streak || 0) + 1 : (habit.streak || 0)) !== 1) ? 's' : ''}
                </span>
                <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500, textTransform: 'capitalize' }}>
                  {habit.frequency}
                </span>
              </div>
            </div>

            {/* Check-in button — 52×52 touch target */}
            <button
              onClick={handleCheckIn}
              disabled={done}
              style={{
                // Touch target: 52×52px minimum
                width: 52, height: 52, minWidth: 52, minHeight: 52,
                borderRadius: '50%', border: 'none',
                background: done ? 'var(--green)' : 'var(--accent)',
                color: '#ffffff',
                cursor: done ? 'default' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.15s',
                flexShrink: 0,
                boxShadow: done
                  ? '0 2px 8px rgba(34,197,94,0.3)'
                  : '0 4px 12px rgba(79,70,229,0.35)',
                transform: done ? 'scale(1)' : hovered ? 'scale(1.06)' : 'scale(1)',
              }}
            >
              {/* CheckCircle2 replaces ✓, Plus replaces + */}
              {done
                ? <CheckCircle2 size={22} strokeWidth={2.5} style={{ flexShrink: 0 }} />
                : <Plus size={22} strokeWidth={2.5} style={{ flexShrink: 0 }} />
              }
            </button>
          </div>
        </div>

        {/* Inline error (appears below card on API failure) */}
        {inlineError && (
          <div style={{
            marginTop: 8, padding: '8px 16px', borderRadius: 12,
            background: 'var(--red-light)', color: 'var(--red)',
            // Caption: 12px
            fontSize: 12, fontWeight: 500,
            border: '1px solid rgba(239,68,68,0.2)',
            animation: 'fadeUp 0.3s ease both',
          }}>
            {inlineError}
          </div>
        )}

        {/* Day 1 toast — first check-in for this habit */}
        {dayOneToast && (
          <div style={{
            marginTop: 8, padding: '8px 16px', borderRadius: 12,
            background: 'var(--orange-light)',
            color: 'var(--orange)',
            fontSize: 12, fontWeight: 800,
            fontFamily: 'var(--font-display)',
            border: '1px solid rgba(249,115,22,0.25)',
            textAlign: 'center',
            animation: 'pop 0.35s ease both',
          }}>
            Day 1 🔥 streak started!
          </div>
        )}
      </div>
    </>
  )
}
