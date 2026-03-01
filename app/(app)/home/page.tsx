'use client'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  Home, Users, User as UserIcon, Plus, AlertTriangle,
  CheckCircle2, Sprout, Lock, ChevronRight, Target,
} from 'lucide-react'
import {
  supabase, getUser, getHabits, getTodayCheckIns,
  checkIn, calculateStreak, createHabit, getUserGroups
} from '@/lib/supabase'
import { HabitCard } from '@/components/HabitCard'
import { CreateHabitModal } from '@/components/CreateHabitModal'
import { NudgeCard } from '@/components/NudgeCard'
import { Avatar, TabBar } from '@/components/ui'
import type { User, Habit, Group } from '@/types'

// Icons are ReactNodes — TabBar accepts React.ReactNode for icon
const TABS = [
  { id: 'home',    label: 'Home',    icon: <Home    size={22} strokeWidth={2} /> },
  { id: 'groups',  label: 'Groups',  icon: <Users   size={22} strokeWidth={2} /> },
  { id: 'profile', label: 'Profile', icon: <UserIcon size={22} strokeWidth={2} /> },
]

export default function HomePage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [habits, setHabits] = useState<Habit[]>([])
  const [groups, setGroups] = useState<Group[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('home')
  const [showCreate, setShowCreate] = useState(false)

  // ── Celebration states ──────────────────────────
  const [showAllDoneBanner, setShowAllDoneBanner] = useState(false)

  // ── Streak anxiety ──────────────────────────────
  const [streakWarningDismissed, setStreakWarningDismissed] = useState(false)

  const loadData = useCallback(async (userId: string) => {
    const [userData, habitsData, checkInsData, groupsData] = await Promise.all([
      getUser(userId),
      getHabits(userId),
      getTodayCheckIns(userId),
      getUserGroups(userId),
    ])

    const checkedInIds = new Set(checkInsData.map(c => c.habit_id))

    const habitsWithMeta = await Promise.all(
      habitsData.map(async (h) => ({
        ...h,
        checked_in_today: checkedInIds.has(h.id),
        streak: await calculateStreak(userId, h.id),
      }))
    )

    setUser(userData)
    setHabits(habitsWithMeta)
    setGroups(groupsData)
    setLoading(false)
  }, [])

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { router.push('/auth/login'); return }
      loadData(data.user.id)
    })
  }, [])

  const handleCheckIn = async (habitId: string) => {
    const { data } = await supabase.auth.getUser()
    if (!data.user) return
    await checkIn(data.user.id, habitId)
    setHabits(prev => prev.map(h =>
      h.id === habitId ? { ...h, checked_in_today: true, streak: (h.streak || 0) + 1 } : h
    ))
  }

  // Called by HabitCard after optimistic + API success
  const handleCheckInSuccess = () => {
    setHabits(prev => {
      const allDoneNow = prev.every(h => h.checked_in_today)
      if (allDoneNow && prev.length > 0 && !showAllDoneBanner) {
        setShowAllDoneBanner(true)
        setTimeout(() => setShowAllDoneBanner(false), 3000)
      }
      return prev
    })
  }

  const handleCreateHabit = async (name: string, emoji: string, frequency: 'daily' | 'weekly') => {
    const { data } = await supabase.auth.getUser()
    if (!data.user) return
    const newHabit = await createHabit(data.user.id, name, emoji, frequency)
    setHabits(prev => [...prev, { ...newHabit, streak: 0, checked_in_today: false }])
  }

  const checkedInCount = habits.filter(h => h.checked_in_today).length
  const allDone = habits.length > 0 && checkedInCount === habits.length
  const progress = habits.length > 0 ? Math.round(checkedInCount / habits.length * 100) : 0
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
  const bestStreak = Math.max(0, ...habits.map(h => h.streak || 0))

  // Streak anxiety: after 6pm, unchecked habits that have a streak to lose
  const hour = new Date().getHours()
  const habitsAtRisk = habits.filter(h => !h.checked_in_today && (h.streak || 0) > 0)
  const showStreakWarning = !streakWarningDismissed && hour >= 18 && habitsAtRisk.length > 0

  if (loading) return <LoadingShell />

  return (
    <>
      {/* ── All-done celebration banner (slides down from top) ── */}
      {showAllDoneBanner && (
        <div style={{
          position: 'fixed', top: 0, left: '50%', transform: 'translateX(-50%)',
          width: '100%', maxWidth: 'var(--max-w)',
          background: 'var(--green)', color: '#ffffff',
          padding: '16px 24px',
          fontFamily: 'var(--font-display)', fontWeight: 900,
          fontSize: 16,
          // CheckCircle2 + text centered
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          zIndex: 600,
          animation: 'slideDown 0.4s ease both',
          boxShadow: '0 4px 16px rgba(34,197,94,0.35)',
        }}>
          {/* CheckCircle2 replaces ✅ */}
          <CheckCircle2 size={20} strokeWidth={2.5} style={{ flexShrink: 0 }} />
          You showed up today! Every habit done.
        </div>
      )}

      <div style={{ paddingBottom: 100 }}>

        {/* ── HOME TAB ── */}
        {tab === 'home' && (
          <div>
            {/* Header */}
            <div
              className="fade-up"
              style={{
                // Spacing: 56px top (status bar), 24px sides
                padding: '56px 24px 0',
                background: '#ffffff',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div style={{
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between',
                // Spacing: 24px bottom
                marginBottom: 24,
              }}>
                <div>
                  {/* Caption: 12px uppercase */}
                  <div style={{
                    fontSize: 12, color: 'var(--muted)', marginBottom: 8,
                    fontWeight: 500, letterSpacing: 0.8, textTransform: 'uppercase',
                  }}>
                    {today}
                  </div>
                  {/* Hero heading: 28px Nunito 900 */}
                  <h1 style={{
                    fontFamily: 'var(--font-display)', fontSize: 28,
                    fontWeight: 900, lineHeight: 1.15, color: 'var(--text)',
                  }}>
                    Hey {user?.name?.split(' ')[0]} 👋
                  </h1>
                </div>
                <Avatar emoji={user?.avatar_emoji || '👤'} size={52} highlight />
              </div>

              {/* Progress bar */}
              <div style={{ paddingBottom: 20 }}>
                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', marginBottom: 8,
                }}>
                  {/* Body: 15px */}
                  <span style={{ fontSize: 15, color: 'var(--text2)', fontWeight: 500 }}>
                    {allDone
                      ? '🎉 All habits done!'
                      : `${checkedInCount} of ${habits.length} done`}
                  </span>
                  <span style={{
                    fontSize: 12, fontWeight: 800,
                    fontFamily: 'var(--font-display)',
                    color: allDone ? 'var(--green)' : 'var(--accent)',
                    background: allDone ? 'var(--green-light)' : 'var(--accent-light)',
                    padding: '2px 8px', borderRadius: 99,
                  }}>
                    {progress}%
                  </span>
                </div>
                {/* Progress bar: 8px height */}
                <div style={{
                  height: 8, borderRadius: 99, background: '#f0f0f0', overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%',
                    width: `${progress}%`,
                    background: allDone
                      ? 'linear-gradient(90deg, #4f46e5, #22c55e)'
                      : 'var(--accent)',
                    borderRadius: 99,
                    transition: 'width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
                  }} />
                </div>
              </div>
            </div>

            {/* Streak anxiety warning — after 6pm, dismissable */}
            {showStreakWarning && (
              <div style={{
                margin: '16px 24px 0',
                padding: '12px 16px', borderRadius: 16,
                background: 'var(--orange-light)',
                border: '1px solid rgba(249,115,22,0.25)',
                display: 'flex', alignItems: 'center', gap: 12,
                animation: 'fadeUp 0.35s ease both',
              }}>
                {/* AlertTriangle replaces ⚠️ */}
              <AlertTriangle size={20} color="var(--orange)" strokeWidth={2} style={{ flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: 15, color: 'var(--orange)', fontWeight: 500 }}>
                  Don't break your streak — it resets at midnight
                </span>
                <button
                  onClick={() => setStreakWarningDismissed(true)}
                  style={{
                    background: 'none', border: 'none',
                    color: 'var(--orange)', fontSize: 20,
                    cursor: 'pointer',
                    // Touch target: 44x44
                    minWidth: 44, minHeight: 44,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  ×
                </button>
              </div>
            )}

            {/* AI Nudge */}
            {habits.length > 0 && (
              <div style={{ padding: '20px 24px 0' }} className="fade-up-2">
                <NudgeCard
                  userName={user?.name || ''}
                  habitNames={habits.map(h => h.name)}
                  checkedInCount={checkedInCount}
                  totalHabits={habits.length}
                  streak={bestStreak}
                />
              </div>
            )}

            {/* Habits list */}
            <div style={{ padding: '24px 24px 0' }}>
              <div style={{
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', marginBottom: 16,
              }}>
                {/* Section label in display font at body size */}
                <h2 style={{
                  fontFamily: 'var(--font-display)', fontWeight: 900,
                  fontSize: 16, color: 'var(--text)',
                }}>
                  Your habits
                </h2>
                <span style={{
                  fontSize: 12, color: 'var(--text2)', fontWeight: 700,
                  background: 'var(--bg2)', padding: '4px 12px', borderRadius: 99,
                }}>
                  {habits.length} total
                </span>
              </div>

              {habits.length === 0 ? (
                // ── Empty state (new user) ──
                <EmptyHabitsState onCreateHabit={() => setShowCreate(true)} />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {habits.map((h, i) => (
                    <div key={h.id} style={{ animation: `fadeUp 0.4s ${i * 0.08}s ease both` }}>
                      <HabitCard
                        habit={h}
                        onCheckIn={handleCheckIn}
                        onCheckInSuccess={handleCheckInSuccess}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── GROUPS TAB ── */}
        {tab === 'groups' && (
          <div style={{ padding: '56px 24px 0' }}>
            <div className="fade-up">
              {/* Hero heading: 28px */}
              <h1 style={{
                fontFamily: 'var(--font-display)', fontSize: 28,
                fontWeight: 900, marginBottom: 8, color: 'var(--text)',
              }}>
                Groups
              </h1>
              {/* Body: 15px */}
              <p style={{ color: 'var(--text2)', marginBottom: 32, fontSize: 15, fontWeight: 500 }}>
                Build habits with your crew 👥
              </p>
            </div>

            {/* Progressive disclosure: lock groups if no habits yet */}
            {habits.length === 0 ? (
              <div style={{
                textAlign: 'center', padding: '48px 24px',
                background: '#ffffff', borderRadius: 20,
                border: '1px solid var(--border)',
                boxShadow: 'var(--shadow-sm)',
              }} className="fade-up-2">
                {/* Lock replaces 🔒 */}
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
                  <Lock size={48} color="var(--muted)" strokeWidth={1.5} />
                </div>
                {/* Body heading */}
                <div style={{
                  fontFamily: 'var(--font-display)', fontWeight: 800,
                  fontSize: 16, color: 'var(--text)', marginBottom: 8,
                }}>
                  Create a habit first
                </div>
                <p style={{ fontSize: 15, color: 'var(--muted)', marginBottom: 24, lineHeight: 1.6 }}>
                  You need at least one habit before you can start a group challenge.
                </p>
                <button
                  onClick={() => { setTab('home'); setShowCreate(true) }}
                  style={{
                    padding: '16px 32px', borderRadius: 99,
                    background: 'var(--accent)', border: 'none',
                    color: '#ffffff', fontFamily: 'var(--font-display)',
                    fontWeight: 800, fontSize: 16,
                    boxShadow: '0 4px 16px rgba(79,70,229,0.3)',
                    cursor: 'pointer', minHeight: 44,
                  }}
                >
                  Create a habit first
                </button>
              </div>
            ) : groups.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 24px' }} className="fade-up-2">
                {/* Users replaces 👯 */}
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
                  <Users size={64} color="var(--muted)" strokeWidth={1.5} />
                </div>
                <div style={{
                  fontFamily: 'var(--font-display)', fontWeight: 800,
                  fontSize: 16, color: 'var(--text)', marginBottom: 8,
                }}>
                  Bring your crew in
                </div>
                <p style={{ fontSize: 15, color: 'var(--muted)', marginBottom: 24, lineHeight: 1.6 }}>
                  Share a habit with friends and keep each other honest.
                </p>
                <button
                  onClick={() => router.push('/habits')}
                  style={{
                    padding: '16px 32px', borderRadius: 99,
                    background: 'var(--accent)', border: 'none',
                    color: '#ffffff', fontFamily: 'var(--font-display)',
                    fontWeight: 800, fontSize: 16,
                    boxShadow: '0 4px 16px rgba(79,70,229,0.3)',
                    cursor: 'pointer', minHeight: 44,
                  }}
                >
                  Create a group
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {groups.map((g: Group, i) => (
                  <button
                    key={g.id}
                    onClick={() => router.push(`/group/${g.id}`)}
                    className="btn"
                    style={{
                      background: '#ffffff', border: '1px solid var(--border)',
                      borderRadius: 20, padding: '16px 20px',
                      display: 'flex', alignItems: 'center', gap: 16,
                      textAlign: 'left', width: '100%',
                      boxShadow: 'var(--shadow-sm)',
                      cursor: 'pointer',
                      // Touch target: min 44px
                      minHeight: 44,
                      animation: `fadeUp 0.4s ${i * 0.08}s ease both`,
                    }}
                  >
                    <div style={{
                      width: 48, height: 48, borderRadius: 16,
                      background: 'var(--accent-light)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24,
                    }}>
                      {/* Target replaces 🎯 default habit icon fallback */}
                      {(g as any).habit?.emoji || <Target size={24} strokeWidth={2} color="var(--accent)" />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontFamily: 'var(--font-display)', fontWeight: 800,
                        fontSize: 16, color: 'var(--text)',
                      }}>
                        {g.name}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4, fontWeight: 500 }}>
                        {(g as any).habit?.name || 'Group challenge'}
                      </div>
                    </div>
                    {/* ChevronRight replaces › */}
                    <ChevronRight size={20} color="var(--muted)" strokeWidth={2} style={{ flexShrink: 0 }} />
                  </button>
                ))}

                <button
                  onClick={() => router.push('/habits')}
                  style={{
                    marginTop: 8, width: '100%', padding: '16px',
                    borderRadius: 20, border: '2px dashed #d1d5db',
                    background: 'transparent', color: 'var(--text2)',
                    fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16,
                    cursor: 'pointer', minHeight: 44,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  }}
                >
                  {/* Plus replaces + prefix */}
                  <Plus size={18} strokeWidth={2.5} style={{ flexShrink: 0 }} />
                  Start a group challenge
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── PROFILE TAB ── */}
        {tab === 'profile' && (
          <div style={{ padding: '56px 24px 0' }}>
            {/* Avatar + name */}
            <div className="fade-up" style={{
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', paddingTop: 24, marginBottom: 32,
            }}>
              <Avatar emoji={user?.avatar_emoji || '👤'} size={80} highlight />
              {/* Hero heading: 28px */}
              <h2 style={{
                fontFamily: 'var(--font-display)', fontWeight: 900,
                fontSize: 28, marginTop: 16, color: 'var(--text)',
              }}>
                {user?.name}
              </h2>
              {/* Caption: 12px */}
              <p style={{ color: 'var(--muted)', fontSize: 12, marginTop: 4, fontWeight: 500, letterSpacing: 0.8 }}>
                MEMBER SINCE {new Date(user?.created_at || '').toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase()}
              </p>
            </div>

            {/* Stats grid */}
            <div className="fade-up-2" style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
              gap: 12, marginBottom: 32,
            }}>
              {[
                { label: 'HABITS', value: habits.length, icon: '🎯', color: 'var(--accent)', bg: 'var(--accent-light)' },
                { label: 'DONE TODAY', value: checkedInCount, icon: '✅', color: 'var(--green)', bg: 'var(--green-light)' },
                { label: 'BEST STREAK', value: bestStreak, icon: '🔥', color: 'var(--orange)', bg: 'var(--orange-light)' },
              ].map(s => (
                <div key={s.label} style={{
                  background: '#ffffff', border: '1px solid var(--border)',
                  borderRadius: 20, padding: '16px 12px', textAlign: 'center',
                  boxShadow: 'var(--shadow-sm)',
                }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 12,
                    background: s.bg,
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: 20,
                    margin: '0 auto 12px',
                  }}>
                    {s.icon}
                  </div>
                  {/* Hero heading size for stat numbers */}
                  <div style={{
                    fontFamily: 'var(--font-display)', fontWeight: 900,
                    fontSize: 28, color: s.color,
                  }}>
                    {s.value}
                  </div>
                  {/* Caption: 12px uppercase */}
                  <div style={{
                    fontSize: 12, color: 'var(--muted)', marginTop: 4,
                    fontWeight: 500, letterSpacing: 0.8, textTransform: 'uppercase',
                  }}>
                    {s.label}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={async () => { await supabase.auth.signOut(); router.push('/auth/login') }}
              className="btn fade-up-3"
              style={{
                width: '100%', padding: '16px', borderRadius: 99,
                background: 'var(--red-light)', border: '1.5px solid rgba(239,68,68,0.2)',
                color: 'var(--red)', fontFamily: 'var(--font-display)',
                fontWeight: 800, fontSize: 16,
                cursor: 'pointer', minHeight: 44,
              }}
            >
              Sign out
            </button>
          </div>
        )}
      </div>

      {/* FAB — only on home tab when habits exist */}
      {tab === 'home' && habits.length > 0 && (
        <button
          onClick={() => setShowCreate(true)}
          className="btn"
          style={{
            position: 'fixed', bottom: 72, right: 24,
            // Touch target: 56×56
            width: 56, height: 56, minWidth: 56, minHeight: 56,
            borderRadius: '50%',
            background: 'var(--accent)', border: 'none', color: '#ffffff',
            boxShadow: '0 4px 20px rgba(79,70,229,0.45)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 50, cursor: 'pointer',
            transition: 'transform 0.15s',
          }}
        >
          {/* Plus replaces + */}
          <Plus size={24} strokeWidth={2.5} style={{ flexShrink: 0 }} />
        </button>
      )}

      <CreateHabitModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={handleCreateHabit}
      />
      <TabBar tabs={TABS} active={tab} onChange={setTab} />
    </>
  )
}

// ── Empty state for zero habits ───────────────────────────────────────────────
function EmptyHabitsState({ onCreateHabit }: { onCreateHabit: () => void }) {
  return (
    <div className="fade-up-2">
      {/* Endowed progress — shows user they've already started */}
      <div style={{
        background: '#ffffff', borderRadius: 20,
        border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)',
        padding: '24px', marginBottom: 24,
      }}>
        {/* Section label */}
        <div style={{
          fontSize: 12, fontWeight: 500, color: 'var(--muted)',
          letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 16,
        }}>
          Your progress
        </div>
        {[
          { done: true,  label: 'Created your account', icon: '✅' },
          { done: false, label: 'Create your first habit', icon: '⬜' },
          { done: false, label: 'Invite a friend', icon: '⬜' },
        ].map((step, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '12px 0',
            borderBottom: i < 2 ? '1px solid var(--border)' : 'none',
          }}>
            <span style={{ fontSize: 20 }}>{step.icon}</span>
            <span style={{
              fontSize: 15, fontWeight: step.done ? 600 : 400,
              color: step.done ? 'var(--text)' : 'var(--text2)',
              textDecoration: step.done ? 'none' : 'none',
            }}>
              {step.label}
            </span>
          </div>
        ))}
      </div>

      {/* Hero empty state */}
      <div style={{ textAlign: 'center', padding: '32px 24px' }}>
        {/* Sprout replaces 🌱 */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
          <Sprout size={64} color="var(--green)" strokeWidth={1.5} />
        </div>
        {/* Hero heading */}
        <div style={{
          fontFamily: 'var(--font-display)', fontWeight: 800,
          fontSize: 28, color: 'var(--text)', marginBottom: 8,
        }}>
          Start your first habit
        </div>
        <p style={{
          fontSize: 15, lineHeight: 1.6, color: 'var(--muted)',
          marginBottom: 32, maxWidth: 260, margin: '0 auto 32px',
        }}>
          Pick something small. Show up every day. Watch it compound.
        </p>
        {/* Hero action — this is the most prominent element on this screen */}
        <button
          onClick={onCreateHabit}
          className="btn"
          style={{
            padding: '16px 32px', borderRadius: 99,
            background: 'var(--accent)', border: 'none', color: '#ffffff',
            fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16,
            boxShadow: '0 4px 16px rgba(79,70,229,0.35)',
            cursor: 'pointer', minHeight: 44,
          }}
        >
          Create habit ✨
        </button>
      </div>
    </div>
  )
}

// ── Skeleton loading — matches exact content shape ────────────────────────────
function LoadingShell() {
  return (
    <div>
      {/* Header skeleton */}
      <div style={{
        background: '#ffffff', borderBottom: '1px solid var(--border)',
        padding: '56px 24px 20px',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <div className="skeleton" style={{ width: 100, height: 12, marginBottom: 12, borderRadius: 99 }} />
            <div className="skeleton" style={{ width: 180, height: 28, borderRadius: 12 }} />
          </div>
          <div className="skeleton" style={{ width: 52, height: 52, borderRadius: '50%' }} />
        </div>
        {/* Progress bar skeleton */}
        <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between' }}>
          <div className="skeleton" style={{ width: 120, height: 12, borderRadius: 99 }} />
          <div className="skeleton" style={{ width: 40, height: 12, borderRadius: 99 }} />
        </div>
        <div className="skeleton" style={{ width: '100%', height: 8, borderRadius: 99 }} />
      </div>

      <div style={{ padding: '20px 24px 0' }}>
        {/* Nudge card skeleton */}
        <div className="skeleton" style={{ width: '100%', height: 88, borderRadius: 20, marginBottom: 24 }} />

        {/* Section header skeleton */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <div className="skeleton" style={{ width: 100, height: 16, borderRadius: 8 }} />
          <div className="skeleton" style={{ width: 50, height: 16, borderRadius: 99 }} />
        </div>

        {/* Habit card skeletons — exact shape */}
        {[1, 2, 3].map(i => (
          <div key={i} style={{
            background: '#ffffff', borderRadius: 20, overflow: 'hidden',
            border: '1px solid var(--border)', marginBottom: 12,
            display: 'flex', alignItems: 'center',
          }}>
            <div style={{ width: 4, height: 80, background: '#e5e7eb', flexShrink: 0 }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px', flex: 1 }}>
              <div className="skeleton" style={{ width: 48, height: 48, borderRadius: 16, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div className="skeleton" style={{ width: '60%', height: 16, borderRadius: 8, marginBottom: 8 }} />
                <div className="skeleton" style={{ width: '40%', height: 12, borderRadius: 99 }} />
              </div>
              <div className="skeleton" style={{ width: 52, height: 52, borderRadius: '50%', flexShrink: 0 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
