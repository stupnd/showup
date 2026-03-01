import { createClient } from '@supabase/supabase-js'
import type { Habit, CheckIn, Group, GroupMember, User } from '@/types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// ─── AUTH ────────────────────────────────────────────────────────────────────

export async function signUp(email: string, password: string, name: string, avatarEmoji: string) {
  return supabase.auth.signUp({
    email,
    password,
    options: { data: { name, avatar_emoji: avatarEmoji } },
  })
}

export async function signIn(email: string, password: string) {
  return supabase.auth.signInWithPassword({ email, password })
}

export async function signOut() {
  return supabase.auth.signOut()
}

export async function getSession() {
  const { data } = await supabase.auth.getSession()
  return data.session
}

// ─── USERS ───────────────────────────────────────────────────────────────────

export async function getUser(userId: string): Promise<User | null> {
  const { data } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single()
  return data
}

// ─── HABITS ──────────────────────────────────────────────────────────────────

export async function getHabits(userId: string): Promise<Habit[]> {
  const { data, error } = await supabase
    .from('habits')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data || []
}

export async function createHabit(
  userId: string,
  name: string,
  emoji: string,
  frequency: 'daily' | 'weekly'
): Promise<Habit> {
  const { data, error } = await supabase
    .from('habits')
    .insert({ user_id: userId, name, emoji, frequency })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteHabit(habitId: string) {
  return supabase.from('habits').delete().eq('id', habitId)
}

// ─── CHECK-INS ───────────────────────────────────────────────────────────────

export async function getTodayCheckIns(userId: string): Promise<CheckIn[]> {
  const today = new Date().toISOString().split('T')[0]
  const { data, error } = await supabase
    .from('checkins')
    .select('*')
    .eq('user_id', userId)
    .gte('checked_in_at', `${today}T00:00:00`)
    .lte('checked_in_at', `${today}T23:59:59`)
  if (error) throw error
  return data || []
}

export async function checkIn(
  userId: string,
  habitId: string,
  groupId?: string
): Promise<CheckIn> {
  const { data, error } = await supabase
    .from('checkins')
    .insert({
      user_id: userId,
      habit_id: habitId,
      group_id: groupId || null,
      checked_in_at: new Date().toISOString(),
    })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function calculateStreak(userId: string, habitId: string): Promise<number> {
  const { data, error } = await supabase
    .from('checkins')
    .select('checked_in_at')
    .eq('user_id', userId)
    .eq('habit_id', habitId)
    .order('checked_in_at', { ascending: false })
  if (error || !data || data.length === 0) return 0

  const dates = data.map((c) => new Date(c.checked_in_at).toISOString().split('T')[0])
  const unique = [...new Set(dates)]

  let streak = 0
  const today = new Date()
  for (let i = 0; i < unique.length; i++) {
    const expected = new Date(today)
    expected.setDate(today.getDate() - i)
    const expectedStr = expected.toISOString().split('T')[0]
    if (unique[i] === expectedStr) {
      streak++
    } else if (i === 0) {
      // didn't check in today but yesterday counts
      const yesterday = new Date(today)
      yesterday.setDate(today.getDate() - 1)
      if (unique[0] === yesterday.toISOString().split('T')[0]) {
        streak++
        continue
      }
      break
    } else {
      break
    }
  }
  return streak
}

// ─── GROUPS ──────────────────────────────────────────────────────────────────

export async function createGroup(
  name: string,
  habitId: string,
  createdBy: string
): Promise<Group> {
  const { data, error } = await supabase
    .from('groups')
    .insert({ name, habit_id: habitId, created_by: createdBy })
    .select()
    .single()
  if (error) throw error

  // auto-join creator
  await supabase.from('group_members').insert({ group_id: data.id, user_id: createdBy })
  return data
}

export async function getGroup(groupId: string): Promise<Group | null> {
  const { data } = await supabase
    .from('groups')
    .select('*, habit:habits(*)')
    .eq('id', groupId)
    .single()
  return data
}

export async function getUserGroups(userId: string): Promise<Group[]> {
  const { data, error } = await supabase
    .from('group_members')
    .select('group:groups(*, habit:habits(*))')
    .eq('user_id', userId)
  if (error) throw error
  return (data || []).map((d: any) => d.group).filter(Boolean)
}

export async function joinGroup(groupId: string, userId: string) {
  return supabase.from('group_members').insert({ group_id: groupId, user_id: userId })
}

export async function getGroupMembers(groupId: string): Promise<GroupMember[]> {
  const { data, error } = await supabase
    .from('group_members')
    .select('*, user:users(*)')
    .eq('group_id', groupId)
  if (error) throw error
  return data || []
}

export async function getGroupCheckIns(groupId: string): Promise<CheckIn[]> {
  const today = new Date().toISOString().split('T')[0]
  const { data, error } = await supabase
    .from('checkins')
    .select('*, user:users(*), habit:habits(*)')
    .eq('group_id', groupId)
    .gte('checked_in_at', `${today}T00:00:00`)
    .order('checked_in_at', { ascending: false })
  if (error) throw error
  return data || []
}
