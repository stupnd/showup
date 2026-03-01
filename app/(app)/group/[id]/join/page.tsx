'use client'
import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { supabase, joinGroup, getGroup } from '@/lib/supabase'
import { Button } from '@/components/ui'
import type { Group } from '@/types'

export default function JoinGroupPage() {
  const router = useRouter()
  const params = useParams()
  const groupId = params.id as string
  const [group, setGroup] = useState<Group | null>(null)
  const [loading, setLoading] = useState(true)
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getGroup(groupId).then(g => { setGroup(g); setLoading(false) })
  }, [groupId])

  const handleJoin = async () => {
    const { data } = await supabase.auth.getUser()
    if (!data.user) { router.push(`/auth/login?redirect=/group/${groupId}/join`); return }
    setJoining(true)
    const { error: err } = await joinGroup(groupId, data.user.id)
    if (err) { setError('Could not join group — you may already be a member.'); setJoining(false); return }
    router.push(`/group/${groupId}`)
  }

  const habit = (group as any)?.habit

  if (loading) return (
    <div style={{
      minHeight: '100vh', background: '#ffffff',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 15, fontWeight: 500 }}>
        Loading...
      </div>
    </div>
  )

  return (
    <div style={{
      minHeight: '100vh', background: '#ffffff',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Hero area */}
      <div style={{
        background: 'var(--bg2)',
        padding: '64px 24px 40px',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        textAlign: 'center',
      }} className="fade-up">
        <div style={{
          width: 96, height: 96, borderRadius: 28,
          background: 'var(--accent-light)',
          border: '2px solid rgba(79,70,229,0.15)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 52, marginBottom: 20,
          boxShadow: 'var(--shadow)',
        }}>
          {habit?.emoji || '👥'}
        </div>

        <div style={{
          fontSize: 12, fontWeight: 700, letterSpacing: 1.4, textTransform: 'uppercase',
          color: 'var(--accent)', marginBottom: 10,
        }}>
          You're invited!
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 30,
          color: 'var(--text)', marginBottom: 8, lineHeight: 1.2,
        }}>
          {group?.name}
        </h1>

        {habit && (
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: '#ffffff', border: '1px solid var(--border)',
            padding: '6px 14px', borderRadius: 99,
            fontSize: 14, color: 'var(--text2)', fontWeight: 500,
            boxShadow: 'var(--shadow-sm)',
          }}>
            {habit.emoji} {habit.name}
          </div>
        )}
      </div>

      {/* CTA area */}
      <div style={{
        flex: 1, padding: '36px 24px 48px',
        maxWidth: 360, width: '100%', margin: '0 auto',
        display: 'flex', flexDirection: 'column', gap: 16,
      }}>
        <div className="fade-up-2" style={{
          background: 'var(--accent-light)',
          border: '1px solid rgba(79,70,229,0.15)',
          borderRadius: 16, padding: '16px 20px',
        }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: '#3730a3', lineHeight: 1.6 }}>
            ✨ Join this group to check in together and keep each other accountable. Your streak matters here!
          </div>
        </div>

        {error && (
          <div style={{
            fontSize: 14, color: 'var(--red)',
            background: 'var(--red-light)',
            border: '1px solid rgba(239,68,68,0.2)',
            padding: '11px 16px', borderRadius: 12, fontWeight: 500,
          }}>
            {error}
          </div>
        )}

        <Button fullWidth loading={joining} onClick={handleJoin}>
          Join group 🚀
        </Button>

        <button
          onClick={() => router.push('/home')}
          style={{
            background: 'none', border: 'none', color: 'var(--muted)',
            fontSize: 14, fontWeight: 500, cursor: 'pointer', textAlign: 'center',
          }}
        >
          Maybe later
        </button>
      </div>
    </div>
  )
}
