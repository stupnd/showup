'use client'
import { useState, useEffect } from 'react'
import { Sparkles, RefreshCw } from 'lucide-react'
import { LoadingDots } from '@/components/ui'

interface NudgeCardProps {
  userName: string
  habitNames: string[]
  checkedInCount: number
  totalHabits: number
  streak: number
}

export function NudgeCard({ userName, habitNames, checkedInCount, totalHabits, streak }: NudgeCardProps) {
  const [nudge, setNudge] = useState('')
  const [loading, setLoading] = useState(false)

  const fetchNudge = async () => {
    if (!userName || habitNames.length === 0) return
    setLoading(true)
    setNudge('')
    try {
      const res = await fetch('/api/nudge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userName, habitNames, checkedInCount, totalHabits, streak }),
      })
      const data = await res.json()
      setNudge(data.nudge || 'Today is your day. Show up.')
    } catch {
      setNudge('Today is your day. Show up.')
    }
    setLoading(false)
  }

  useEffect(() => { fetchNudge() }, [userName])

  return (
    <div style={{
      background: 'var(--accent-light)',
      border: '1px solid rgba(79,70,229,0.15)',
      borderRadius: 20,
      // Spacing: 16px top/bottom, 20px sides (4px grid)
      padding: '16px 20px',
    }}>
      {/* Label row — Sparkles replaces ✨ */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <Sparkles size={16} color="var(--accent)" strokeWidth={2} style={{ flexShrink: 0 }} />
        {/* Caption: 12px uppercase */}
        <span style={{
          fontSize: 12, color: 'var(--accent)', fontWeight: 500,
          letterSpacing: 0.8, textTransform: 'uppercase',
        }}>
          Your daily nudge
        </span>
      </div>

      {/* Nudge text — body: 15px */}
      <div style={{
        fontSize: 15, lineHeight: 1.65,
        color: '#3730a3',
        minHeight: 24,
        fontWeight: 500,
      }}>
        {loading ? <LoadingDots /> : nudge}
      </div>

      {/* Refresh — touch target: min 44px via padding */}
      <button
        onClick={fetchNudge}
        className="btn"
        style={{
          marginTop: 12,
          background: 'rgba(79,70,229,0.1)',
          border: '1px solid rgba(79,70,229,0.2)',
          color: 'var(--accent)',
          // Caption: 12px
          fontSize: 12, fontWeight: 700,
          padding: '8px 16px',
          minHeight: 36,
          borderRadius: 99, cursor: 'pointer',
          transition: 'all 0.15s',
          fontFamily: 'var(--font-display)',
        display: 'flex', alignItems: 'center', gap: 6,
        }}
      >
        {/* RefreshCw replaces ↻ */}
        <RefreshCw size={14} strokeWidth={2.5} style={{ flexShrink: 0 }} />
        New nudge
      </button>
    </div>
  )
}
