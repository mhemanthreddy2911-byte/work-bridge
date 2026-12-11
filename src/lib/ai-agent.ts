// Rule-based assistant: matches a few intents and answers from the database.
import { prisma } from './prisma'
import { findWorkers } from './workers'
import type { SessionUser } from './auth'
import { SKILLS } from './constants'

export interface Answer {
  message: string
  navigateTo?: string
}

const HELP = `I can help with:
• "Find electrician jobs"
• "Find plumber workers"
• "Post a job"
• "My wallet balance"
• "My profile"
• "My bookings"
• "Message WB-123456"`

export async function answer(text: string, user: SessionUser): Promise<Answer> {
  const t = text.toLowerCase()
  const skill = SKILLS.find((s) => s.toLowerCase().split('/').some((part) => t.includes(part)))
  const profileId = t.match(/wb-\d+/)?.[0].toUpperCase()

  if (profileId) return { message: `Opening your chat with ${profileId}.`, navigateTo: `/chat?with=${profileId}` }
  if (/wallet|balance|money|earning|escrow/.test(t)) {
    const w = user.wallet
    return {
      message: `Available ₹${w?.availableBalance ?? 0}, in escrow ₹${w?.escrowBalance ?? 0}, total earned ₹${w?.totalEarnings ?? 0}.`,
      navigateTo: '/wallet',
    }
  }
  if (/booking/.test(t)) return { message: 'Opening your bookings.', navigateTo: '/bookings' }
  if (/profile|who am i|account/.test(t)) {
    return { message: `${user.name}, your Profile ID is ${user.profileId}.`, navigateTo: '/profile' }
  }
  if (/post|create|give work/.test(t)) return { message: 'Opening the job posting form.', navigateTo: '/give-work' }
  if (/worker|hire/.test(t)) {
    const workers = (await findWorkers(user.id)).filter((w) => !skill || JSON.stringify(w.skills).includes(skill))
    const list = workers.slice(0, 5).map((w) => `• ${w.name} (${w.profileId}), ${w.location}`)
    return { message: list.length ? `Workers:\n${list.join('\n')}` : 'No matching workers yet.' }
  }
  if (/job|work/.test(t)) {
    const jobs = await prisma.jobPost.findMany({
      where: { status: 'OPEN', category: skill },
      orderBy: { createdAt: 'desc' },
      take: 5,
    })
    const list = jobs.map((j) => `• ${j.title}, ₹${j.wageAmount}, ${j.location}`)
    return { message: list.length ? `Open jobs:\n${list.join('\n')}` : 'No matching jobs right now.' }
  }
  return { message: HELP }
}
