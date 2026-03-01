export interface User {
  id: string
  name: string
  avatar_emoji: string
  created_at: string
}

export interface Habit {
  id: string
  user_id: string
  name: string
  emoji: string
  frequency: 'daily' | 'weekly'
  created_at: string
  streak?: number
  checked_in_today?: boolean
}

export interface Group {
  id: string
  name: string
  created_by: string
  habit_id: string
  created_at: string
  habit?: Habit
  member_count?: number
}

export interface GroupMember {
  id: string
  group_id: string
  user_id: string
  joined_at: string
  user?: User
}

export interface CheckIn {
  id: string
  user_id: string
  habit_id: string
  group_id: string | null
  photo_url: string | null
  checked_in_at: string
  user?: User
  habit?: Habit
}
