import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { userName, habitNames, checkedInCount, totalHabits, streak } = await req.json()

    const allDone = checkedInCount >= totalHabits
    const noneYet = checkedInCount === 0

    const prompt = `You are the heart of "Showup", a fun social habit accountability app. Write a short, punchy, personalized morning nudge (1-2 sentences MAX) for ${userName}.

Their habits: ${habitNames.join(', ')}.
Today: they've checked in ${checkedInCount} of ${totalHabits} habits.
Current streak: ${streak} days.
${allDone ? "They've already completed all habits today — hype them up!" : noneYet ? "They haven't started yet — give them a playful push." : "They're partway there — encourage them to finish."}

Be warm, playful, maybe a tiny bit competitive. No hashtags. Keep it under 30 words. Start with a single emoji.`

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 80,
      temperature: 0.9,
    })

    const nudge = response.choices[0]?.message?.content?.trim() || 'Today is your day. Show up.'
    return NextResponse.json({ nudge })
  } catch (err) {
    console.error('Nudge error:', err)
    return NextResponse.json({ nudge: 'Your streak is waiting. Go show up. 🔥' })
  }
}
