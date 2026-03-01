'use client'
import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ChevronLeft, Link2, Crown, Trophy, Target, Users, CheckCircle2 } from 'lucide-react'
import { supabase, getGroup, getGroupMembers, getGroupCheckIns, checkIn, getUserGroups, joinGroup } from '@/lib/supabase'
import { Avatar, Button, Card } from '@/components/ui'
import type { Group, GroupMember, CheckIn } from '@/types'

// Crown replaces 👑 (index 0). 🥈 and 🥉 stay as emojis — not in the replacement table.
const RANK_BADGES = ['crown', '🥈', '🥉']
const RANK_BG = ['#fef9c3', '#f3f4f6', '#fef3e2']
const RANK_BORDER = ['rgba(251,191,36,0.35)', 'rgba(156,163,175,0.35)', 'rgba(205,127,50,0.35)']

export default function GroupPage() {
  const router = useRouter()
  const params = useParams()
  const groupId = params.id as string

  const [group, setGroup] = useState<Group | null>(null)
  const [members, setMembers] = useState<GroupMember[]>([])
  const [checkIns, setCheckIns] = useState<CheckIn[]>([])
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [tab, setTab] = useState<'feed' | 'board'>('feed')
  const [loading, setLoading] = useState(true)
  const [checkingIn, setCheckingIn] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.auth.getUser()
      if (!data.user) { router.push('/auth/login'); return }
      setCurrentUserId(data.user.id)

      const [g, m, c] = await Promise.all([
        getGroup(groupId),
        getGroupMembers(groupId),
        getGroupCheckIns(groupId),
      ])
      setGroup(g)
      setMembers(m)
      setCheckIns(c)
      setLoading(false)
    }
    load()
  }, [groupId])

  const myCheckIn = checkIns.find(c => c.user_id === currentUserId)
  const checkedIds = new Set(checkIns.map(c => c.user_id))

  const handleCheckIn = async () => {
    if (!currentUserId || !group || myCheckIn) return
    setCheckingIn(true)
    await checkIn(currentUserId, group.habit_id, groupId)
    const updated = await getGroupCheckIns(groupId)
    setCheckIns(updated)
    setCheckingIn(false)
  }

  const handleCopyInvite = () => {
    navigator.clipboard.writeText(`${window.location.origin}/group/${groupId}/join`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // ── Social nudge ordering ────────────────────────────────────────────────
  // NOT checked in → top of list (creates gentle social pressure)
  // Checked in     → bottom of list (reward, shows completion)
  const sortedFeedMembers = [...members].sort((a, b) => {
    const aChecked = checkedIds.has(a.user_id)
    const bChecked = checkedIds.has(b.user_id)
    if (aChecked === bChecked) return 0
    return aChecked ? 1 : -1  // not checked in floats to top
  })

  const leaderboard = members.map(m => ({
    ...m,
    checkedIn: checkedIds.has(m.user_id),
  })).sort((a, b) => (b.checkedIn ? 1 : 0) - (a.checkedIn ? 1 : 0))

  const groupProgress = Math.round(checkedIds.size / Math.max(members.length, 1) * 100)

  // ── Skeleton ──────────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      {/* Header skeleton */}
      <div style={{
        background: '#ffffff', borderBottom: '1px solid var(--border)',
        padding: '52px 24px 20px',
      }}>
        <div className="skeleton" style={{ width: 60, height: 12, marginBottom: 20, borderRadius: 99 }} />
        <div className="skeleton" style={{ width: 200, height: 28, marginBottom: 16, borderRadius: 12 }} />
        {/* Check-in button skeleton */}
        <div className="skeleton" style={{ width: '100%', height: 52, borderRadius: 99, marginBottom: 16 }} />
        {/* Progress bar skeleton */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <div className="skeleton" style={{ width: 120, height: 12, borderRadius: 99 }} />
          <div className="skeleton" style={{ width: 40, height: 12, borderRadius: 99 }} />
        </div>
        <div className="skeleton" style={{ width: '100%', height: 8, borderRadius: 99 }} />
      </div>
      {/* Tab skeletons */}
      <div style={{ background: '#ffffff', height: 48, borderBottom: '1px solid var(--border)' }} />
      {/* Card skeletons */}
      <div style={{ padding: '20px 24px' }}>
        {[1, 2, 3].map(i => (
          <div key={i} style={{
            background: '#ffffff', borderRadius: 20, overflow: 'hidden',
            border: '1px solid var(--border)', marginBottom: 12,
            display: 'flex', alignItems: 'center', gap: 16, padding: 16,
          }}>
            <div className="skeleton" style={{ width: 44, height: 44, borderRadius: '50%', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div className="skeleton" style={{ width: '55%', height: 16, borderRadius: 8, marginBottom: 8 }} />
              <div className="skeleton" style={{ width: '40%', height: 12, borderRadius: 99 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  if (!group) return (
    <div style={{ padding: '80px 24px', textAlign: 'center' }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>😕</div>
      <div style={{
        fontFamily: 'var(--font-display)', fontWeight: 800,
        fontSize: 16, color: 'var(--text)', marginBottom: 8,
      }}>
        Group not found
      </div>
      <p style={{ fontSize: 15, color: 'var(--muted)' }}>This group may no longer exist.</p>
    </div>
  )

  const habit = (group as any).habit

  return (
    <div style={{ paddingBottom: 40, background: 'var(--bg)' }}>

      {/* ── Header ── */}
      <div style={{
        // Spacing: 52px top, 24px sides, 20px bottom
        padding: '52px 24px 20px',
        background: '#ffffff',
        borderBottom: '1px solid var(--border)',
      }}>
        {/* Back button — ChevronLeft replaces ← */}
        <button
          onClick={() => router.back()}
          style={{
            background: 'none', border: 'none', color: 'var(--text2)',
            fontSize: 15, fontWeight: 600, marginBottom: 16,
            display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
            minHeight: 44,
          }}
        >
          <ChevronLeft size={20} strokeWidth={2} style={{ flexShrink: 0 }} />
          Back
        </button>

        <div style={{
          display: 'flex', alignItems: 'flex-start',
          justifyContent: 'space-between', marginBottom: 20,
        }}>
          <div>
            {habit && (
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                // Caption: 12px
                fontSize: 12, color: 'var(--text2)', fontWeight: 500,
                letterSpacing: 0.8, textTransform: 'uppercase',
                background: 'var(--bg2)', padding: '4px 12px', borderRadius: 99, marginBottom: 8,
              }}>
                {habit.emoji} {habit.name}
              </div>
            )}
            {/* Hero heading: 28px */}
            <h1 style={{
              fontFamily: 'var(--font-display)', fontWeight: 900,
              fontSize: 28, lineHeight: 1.2, color: 'var(--text)',
            }}>
              {group.name}
            </h1>
          </div>

          {/* Invite button */}
          <button
            onClick={handleCopyInvite}
            className="btn"
            style={{
              padding: '8px 16px', borderRadius: 99,
              background: copied ? 'var(--green-light)' : 'var(--bg2)',
              border: `1.5px solid ${copied ? 'rgba(34,197,94,0.3)' : 'var(--border)'}`,
              color: copied ? 'var(--green)' : 'var(--text2)',
              fontSize: 15, fontWeight: 700, whiteSpace: 'nowrap',
              cursor: 'pointer', transition: 'all 0.2s',
              fontFamily: 'var(--font-display)',
              // Touch target
              minHeight: 44, minWidth: 44,
              display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            {/* Link2 replaces 🔗; CheckCircle2 replaces ✓ */}
            {copied
              ? <><CheckCircle2 size={16} strokeWidth={2.5} style={{ flexShrink: 0 }} /> Copied!</>
              : <><Link2 size={16} strokeWidth={2} style={{ flexShrink: 0 }} /> Invite</>
            }
          </button>
        </div>

        {/* ── Hero action: group check-in button ── */}
        <button
          onClick={handleCheckIn}
          disabled={!!myCheckIn || checkingIn}
          className={myCheckIn ? '' : 'btn'}
          style={{
            width: '100%', padding: '16px',
            borderRadius: 99, border: 'none',
            background: myCheckIn ? 'var(--green-light)' : 'var(--accent)',
            color: myCheckIn ? 'var(--green)' : '#ffffff',
            fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 16,
            cursor: myCheckIn ? 'default' : 'pointer',
            boxShadow: myCheckIn ? 'none' : '0 4px 16px rgba(79,70,229,0.35)',
            transition: 'all 0.2s',
            border: myCheckIn ? '1.5px solid rgba(34,197,94,0.3)' : 'none',
            // Touch target
            minHeight: 52,
            // Flex for icon+text alignment
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          } as React.CSSProperties}
        >
          {/* CheckCircle2 replaces ✅ in done/button states; Target replaces 🎯 fallback */}
          {checkingIn ? (
            '⏳ Checking in...'
          ) : myCheckIn ? (
            <><CheckCircle2 size={18} strokeWidth={2.5} style={{ flexShrink: 0 }} /> You showed up!</>
          ) : (
            <>{habit?.emoji || <Target size={18} strokeWidth={2} style={{ flexShrink: 0 }} />} I showed up</>
          )}
        </button>

        {/* Group progress */}
        <div style={{ marginTop: 16 }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', marginBottom: 8,
          }}>
            <span style={{ fontSize: 15, color: 'var(--text2)', fontWeight: 500 }}>
              {checkedIds.size}/{members.length} showed up today
            </span>
            <span style={{
              fontSize: 12, fontWeight: 800,
              fontFamily: 'var(--font-display)',
              color: groupProgress === 100 ? 'var(--green)' : 'var(--accent)',
              background: groupProgress === 100 ? 'var(--green-light)' : 'var(--accent-light)',
              padding: '2px 8px', borderRadius: 99,
            }}>
              {groupProgress}%
            </span>
          </div>
          <div style={{ height: 8, borderRadius: 99, background: '#f0f0f0', overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 99,
              width: `${groupProgress}%`,
              background: groupProgress === 100
                ? 'linear-gradient(90deg, #4f46e5, #22c55e)'
                : 'var(--accent)',
              transition: 'width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }} />
          </div>
        </div>
      </div>

      {/* ── Inner tabs ── */}
      <div style={{ display: 'flex', background: '#ffffff', borderBottom: '1px solid var(--border)' }}>
        {(['feed', 'board'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: '16px 0',
            // Touch target: min 44px
            minHeight: 44,
            background: 'none', border: 'none',
            borderBottom: `3px solid ${tab === t ? 'var(--accent)' : 'transparent'}`,
            color: tab === t ? 'var(--accent)' : 'var(--muted)',
            fontFamily: 'var(--font-display)', fontWeight: 800,
            fontSize: 16,
            // Flex so icon + label sit inline
            display: 'flex', alignItems: 'center', gap: 8,
            transition: 'all 0.15s', cursor: 'pointer',
          }}>
            {/* Users replaces 👥, Trophy replaces 🏆 */}
            {t === 'feed'
              ? <><Users   size={18} strokeWidth={2} style={{ flexShrink: 0 }} /> Feed</>
              : <><Trophy  size={18} strokeWidth={2} style={{ flexShrink: 0 }} /> Board</>
            }
          </button>
        ))}
      </div>

      {/* ── Tab content ── */}
      <div style={{ padding: '20px 24px' }}>

        {/* ── FEED (social nudge ordering: not-checked-in FIRST) ── */}
        {tab === 'feed' && (
          <>
            {members.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 24px' }}>
                <div style={{ fontSize: 64, marginBottom: 16 }}>👀</div>
                <div style={{
                  fontFamily: 'var(--font-display)', fontWeight: 800,
                  fontSize: 16, color: 'var(--text)', marginBottom: 8,
                }}>
                  Be the first to show up
                </div>
                <p style={{ fontSize: 15, color: 'var(--muted)', lineHeight: 1.6 }}>
                  Check in and set the tone for your crew today.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {/* "Not checked in" section label */}
                {sortedFeedMembers.some(m => !checkedIds.has(m.user_id)) && (
                  <div style={{
                    fontSize: 12, fontWeight: 500, color: 'var(--muted)',
                    letterSpacing: 0.8, textTransform: 'uppercase',
                    marginBottom: 4,
                  }}>
                    Still waiting on
                  </div>
                )}

                {sortedFeedMembers.map((m, i) => {
                  const didCheckIn = checkedIds.has(m.user_id)
                  const ci = checkIns.find(c => c.user_id === m.user_id)

                  // Insert "Showed up" section label between the two groups
                  const prevCheckedIn = i > 0 ? checkedIds.has(sortedFeedMembers[i - 1].user_id) : false
                  const showDivider = didCheckIn && !prevCheckedIn && i > 0

                  return (
                    <div key={m.id}>
                      {showDivider && (
                        <div style={{
                          fontSize: 12, fontWeight: 500, color: 'var(--muted)',
                          letterSpacing: 0.8, textTransform: 'uppercase',
                          margin: '8px 0 4px',
                        }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          Showed up <CheckCircle2 size={12} strokeWidth={2.5} color="var(--green)" style={{ flexShrink: 0 }} />
                        </span>
                        </div>
                      )}
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: 16,
                        padding: '16px',
                        borderRadius: 20,
                        background: didCheckIn ? 'var(--green-light)' : '#ffffff',
                        border: `1px solid ${didCheckIn ? 'rgba(34,197,94,0.25)' : 'var(--border)'}`,
                        boxShadow: 'var(--shadow-sm)',
                        animation: `fadeUp 0.4s ${i * 0.07}s ease both`,
                      }}>
                        <Avatar emoji={(m as any).user?.avatar_emoji || '👤'} size={44} highlight={didCheckIn} />
                        <div style={{ flex: 1 }}>
                          <div style={{
                            fontFamily: 'var(--font-display)', fontWeight: 800,
                            fontSize: 16, color: 'var(--text)',
                            display: 'flex', alignItems: 'center', gap: 8,
                          }}>
                            {(m as any).user?.name || 'Member'}
                            {m.user_id === currentUserId && (
                              <span style={{
                                fontSize: 12, color: 'var(--accent)',
                                background: 'var(--accent-light)',
                                padding: '2px 8px', borderRadius: 99,
                                fontFamily: 'var(--font-display)', fontWeight: 800,
                              }}>
                                you
                              </span>
                            )}
                          </div>
                          <div style={{
                            fontSize: 12, fontWeight: 500,
                            color: didCheckIn ? '#16a34a' : 'var(--muted)',
                            marginTop: 4,
                          }}>
                            {didCheckIn
                              ? `✓ Checked in at ${new Date(ci!.checked_in_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`
                              : "👀 Hasn't shown up yet..."}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}

        {/* ── LEADERBOARD ── */}
        {tab === 'board' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {leaderboard.map((m, i) => {
              const isMe = m.user_id === currentUserId
              const isTop3 = i < 3
              return (
                <div key={m.id} style={{
                  display: 'flex', alignItems: 'center', gap: 16,
                  padding: '16px',
                  borderRadius: 20,
                  background: isMe ? 'var(--accent-light)' : '#ffffff',
                  border: `1px solid ${isMe ? 'rgba(79,70,229,0.2)' : 'var(--border)'}`,
                  boxShadow: isTop3 ? 'var(--shadow)' : 'var(--shadow-sm)',
                  animation: `fadeUp 0.4s ${i * 0.07}s ease both`,
                }}>
                  {/* Rank badge */}
                  {isTop3 ? (
                    <div style={{
                      width: 36, height: 36, borderRadius: 12, flexShrink: 0,
                      background: RANK_BG[i],
                      border: `1.5px solid ${RANK_BORDER[i]}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 20,
                    }}>
                      {/* Crown replaces 👑 at rank 1; 🥈 🥉 stay as emojis */}
                      {i === 0
                        ? <Crown size={18} color="#f59e0b" strokeWidth={2} style={{ flexShrink: 0 }} />
                        : RANK_BADGES[i]
                      }
                    </div>
                  ) : (
                    <div style={{
                      width: 36, height: 36, borderRadius: 12, flexShrink: 0,
                      background: 'var(--bg2)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 800,
                      color: 'var(--muted)',
                    }}>
                      {i + 1}
                    </div>
                  )}

                  <Avatar emoji={(m as any).user?.avatar_emoji || '👤'} size={40} />

                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontFamily: 'var(--font-display)', fontWeight: 800,
                      fontSize: 16, color: 'var(--text)',
                      display: 'flex', alignItems: 'center', gap: 8,
                    }}>
                      {(m as any).user?.name}
                      {isMe && (
                        <span style={{
                          fontSize: 12, color: 'var(--accent)',
                          background: '#ddd6fe',
                          padding: '2px 8px', borderRadius: 99,
                          fontFamily: 'var(--font-display)', fontWeight: 800,
                        }}>
                          you
                        </span>
                      )}
                    </div>
                    <div style={{
                      fontSize: 12, fontWeight: 500,
                      color: m.checkedIn ? '#16a34a' : 'var(--muted)',
                      marginTop: 4,
                    }}>
                      {m.checkedIn ? '✓ Showed up today' : 'Not yet today'}
                    </div>
                  </div>

                  {/* Status indicator */}
                  <div style={{
                    width: 12, height: 12, borderRadius: '50%',
                    background: m.checkedIn ? 'var(--green)' : '#e5e7eb',
                    flexShrink: 0,
                    boxShadow: m.checkedIn ? '0 0 0 3px rgba(34,197,94,0.2)' : 'none',
                  }} />
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
