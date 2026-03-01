'use client'
import { useState } from 'react'
import { Modal, Input, Button, EmojiPicker } from '@/components/ui'

interface CreateHabitModalProps {
  open: boolean
  onClose: () => void
  onCreated: (name: string, emoji: string, frequency: 'daily' | 'weekly') => Promise<void>
}

export function CreateHabitModal({ open, onClose, onCreated }: CreateHabitModalProps) {
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('🎯')
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily')
  const [loading, setLoading] = useState(false)
  // Error is passed directly to Input so it auto-shakes
  const [nameError, setNameError] = useState('')

  const handleCreate = async () => {
    if (!name.trim()) {
      // Human micro-copy + triggers Input shake animation
      setNameError('Give it a name first!')
      return
    }
    setLoading(true)
    setNameError('')
    await onCreated(name.trim(), emoji, frequency)
    // Reset form
    setName('')
    setEmoji('🎯')
    setFrequency('daily')
    setLoading(false)
    onClose()
  }

  // Clear error as soon as user types
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value)
    if (nameError) setNameError('')
  }

  return (
    <Modal open={open} onClose={onClose} title="New habit ✨">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* Habit name — error auto-shakes the input */}
        <Input
          label="Habit name"
          // Encouraging placeholder, not an instruction
          placeholder="e.g. Morning walk, Read 20 pages…"
          value={name}
          onChange={handleNameChange}
          error={nameError}
          onKeyDown={e => e.key === 'Enter' && handleCreate()}
        />

        {/* Emoji picker */}
        <div>
          <label style={{
            // Caption: 12px uppercase
            fontSize: 12, fontWeight: 500, color: 'var(--muted)',
            letterSpacing: 0.8, textTransform: 'uppercase',
            display: 'block', marginBottom: 12,
          }}>
            Pick an emoji
          </label>
          <EmojiPicker type="habit" value={emoji} onChange={setEmoji} />
        </div>

        {/* Frequency toggle */}
        <div>
          <label style={{
            fontSize: 12, fontWeight: 500, color: 'var(--muted)',
            letterSpacing: 0.8, textTransform: 'uppercase',
            display: 'block', marginBottom: 12,
          }}>
            How often?
          </label>
          <div style={{ display: 'flex', gap: 12 }}>
            {(['daily', 'weekly'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFrequency(f)}
                className="btn"
                style={{
                  flex: 1,
                  // Spacing: 16px top/bottom (touch target)
                  padding: '16px',
                  minHeight: 44,
                  borderRadius: 16,
                  border: `2px solid ${frequency === f ? 'var(--accent)' : '#e5e7eb'}`,
                  background: frequency === f ? 'var(--accent-light)' : '#ffffff',
                  color: frequency === f ? 'var(--accent)' : 'var(--muted)',
                  fontFamily: 'var(--font-display)', fontWeight: 800,
                  // Body size for button text
                  fontSize: 16,
                  textTransform: 'capitalize', transition: 'all 0.15s',
                  cursor: 'pointer',
                }}
              >
                {f === 'daily' ? '📅 Daily' : '📆 Weekly'}
              </button>
            ))}
          </div>
        </div>

        {/* ── Hero action ── */}
        <Button fullWidth loading={loading} onClick={handleCreate}>
          Create habit ✨
        </Button>
      </div>
    </Modal>
  )
}
