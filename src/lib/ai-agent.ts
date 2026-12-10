// AI Agent - WorkBridge intelligent assistant
// Interprets user intents and executes actions via REST APIs.
// Works offline (rule-based) and is ready for LLM plug-in.

import { prisma } from '@/lib/prisma'

export type AITool =
  | 'search_jobs'
  | 'search_workers'
  | 'create_job'
  | 'create_booking'
  | 'get_wallet'
  | 'get_profile'
  | 'send_message'
  | 'get_bookings'
  | 'help'

export interface AIToolResult {
  success: boolean
  action: AITool
  message: string
  data?: any
  navigateTo?: string
}

export interface ParsedIntent {
  tool: AITool
  confidence: number
  params: Record<string, any>
  raw: string
}

const KEYWORDS: Record<AITool, string[]> = {
  search_jobs: ['find job', 'search job', 'browse job', 'job near me', 'work available', 'daily work', 'get work'],
  search_workers: ['find worker', 'hire worker', 'search worker', 'browse worker', 'worker near me', 'skilled worker'],
  create_job: ['post job', 'create job', 'give work', 'post a work', 'need worker', 'hire'],
  create_booking: ['book work', 'book worker', 'hire this worker', 'book this job', 'apply'],
  get_wallet: ['wallet', 'balance', 'my money', 'earnings', 'escrow', 'passbook'],
  get_profile: ['my profile', 'profile id', 'who am i', 'my account', 'my details'],
  send_message: ['message', 'chat', 'contact', 'talk to', 'send message'],
  get_bookings: ['my bookings', 'my jobs', 'active bookings', 'upcoming work'],
  help: ['help', 'what can you do', 'commands', 'guide', 'support'],
}

export function parseIntent(text: string): ParsedIntent {
  const t = text.toLowerCase().trim()
  let best: AITool = 'help'
  let bestScore = 0
  let bestMatches: string[] = []

  for (const [tool, kws] of Object.entries(KEYWORDS)) {
    let score = 0
    const matches: string[] = []
    for (const kw of kws) {
      if (t.includes(kw)) {
        score += 1
        matches.push(kw)
      }
    }
    if (score > bestScore) {
      bestScore = score
      best = tool as AITool
      bestMatches = matches
    }
  }

  const params: Record<string, any> = {}

  // Extract location
  const locMatch = t.match(/(?:in|at|near|around)\s+([a-zA-Z\s]+?)(?:\s|,|$)/)
  if (locMatch) params.location = locMatch[1].trim()

  // Extract category/skill
  const categories = [
    'electrician', 'plumber', 'carpenter', 'mason', 'construction', 'painting',
    'tailoring', 'driving', 'delivery', 'warehouse', 'cleaning', 'housekeeping',
    'cooking', 'catering', 'farming', 'agriculture', 'retail', 'data entry',
    'office admin', 'security', 'mechanic', 'ac technician',
  ]
  for (const cat of categories) {
    if (t.includes(cat)) {
      params.category = cat
      break
    }
  }

  // Extract wage/amount
  const amtMatch = t.match(/₹?\s*(\d{3,6})/)
  if (amtMatch) params.amount = parseInt(amtMatch[1], 10)

  // Extract time period
  const periods = ['hourly', 'daily', 'weekly', 'monthly', 'long-term']
  for (const p of periods) {
    if (t.includes(p)) {
      params.timePeriod = p
      break
    }
  }

  // Extract profile ID
  const pidMatch = t.match(/wb-\d+/i)
  if (pidMatch) params.profileId = pidMatch[0].toUpperCase()

  return { tool: best, confidence: bestScore > 0 ? 0.8 : 0.4, params, raw: text }
}

export async function executeIntent(
  intent: ParsedIntent,
  user: { id: string; profileId: string; name: string; email: string; role: string; ratingAvg?: any; totalReviews?: any; wallet?: any },
): Promise<AIToolResult> {
  const { tool, params } = intent

  switch (tool) {
    case 'help':
      return helpResult()

    case 'get_profile':
      return {
        success: true,
        action: 'get_profile',
        message: `Hello ${user.name}! Your Profile ID is ${user.profileId}. You are registered as a ${user.role}. Your rating is ${user.ratingAvg || 'N/A'} with ${user.totalReviews || 0} reviews.`,
        data: user,
      }

    case 'get_wallet': {
      const w = user.wallet || (await prisma.wallet.findUnique({ where: { userId: user.id } }))
      return {
        success: true,
        action: 'get_wallet',
        message: `Your wallet balance: Available ₹${w?.availableBalance || 0}, Escrow (locked) ₹${w?.escrowBalance || 0}, Total earnings ₹${w?.totalEarnings || 0}.`,
        data: w,
        navigateTo: '/wallet',
      }
    }

    case 'search_jobs': {
      const qs = new URLSearchParams()
      if (params.category) qs.set('category', params.category)
      if (params.location) qs.set('search', params.location)
      const jobsRes = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/jobs?${qs}`, {
        headers: { 'Cookie': `wb_token=${(user as any).token || ''}` },
      })
      const jobsData = await jobsRes.json()
      const jobs = jobsData.jobs || []
      if (jobs.length === 0) {
        return { success: true, action: 'search_jobs', message: 'No matching jobs found right now. Try broadening your search.' }
      }
      const list = jobs.slice(0, 5).map((j: any) => `• ${j.title} — ${j.category} — ₹${j.wageAmount} — ${j.location}`).join('\n')
      return {
        success: true,
        action: 'search_jobs',
        message: `Here are some matching jobs:\n${list}\n\nWould you like to book one?`,
        data: jobs,
        navigateTo: '/get-work',
      }
    }

    case 'search_workers': {
      // Return a list of available workers (from seed/demo data + DB)
      const workersRes = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/users?profileId=`, {
        headers: { 'Cookie': `wb_token=${(user as any).token || ''}` },
      })
      // We'll just guide to give-work page with filters
      const msg = params.category
        ? `I can help you find ${params.category} workers. Go to Give Work and filter by skill "${params.category}".`
        : 'Go to Give Work to browse and filter skilled workers by skill, distance, availability, and rating.'
      return {
        success: true,
        action: 'search_workers',
        message: msg,
        navigateTo: '/give-work',
      }
    }

    case 'create_job': {
      if (user.role !== 'HIRER' && user.role !== 'BOTH') {
        return { success: false, action: 'create_job', message: 'Job posting is available for hirers. Switch your role to Hirer or Both.' }
      }
      return {
        success: true,
        action: 'create_job',
        message: `I'll help you post a job. Please go to Give Work and fill in: title, category, required abilities, work scope, time period, location, and wage. I can pre-fill: ${params.category ? 'category: ' + params.category + '. ' : ''}${params.amount ? 'wage: ₹' + params.amount + '. ' : ''}${params.location ? 'location: ' + params.location + '.' : ''}`,
        navigateTo: '/give-work',
        data: params,
      }
    }

    case 'create_booking': {
      if (!params.profileId) {
        return {
          success: false,
          action: 'create_booking',
          message: 'To book a worker, I need their Profile ID (WB-XXXXXX) or the job ID. Please provide it.',
        }
      }
      return {
        success: true,
        action: 'create_booking',
        message: `I can help you book worker ${params.profileId}. Please go to the job/worker page and click "Book Work Online", or share the Job ID so I can create the booking for you.`,
        navigateTo: '/get-work',
      }
    }

    case 'send_message': {
      if (!params.profileId) {
        return {
          success: false,
          action: 'send_message',
          message: 'Who would you like to message? Please provide their Profile ID (WB-XXXXXX).',
        }
      }
      return {
        success: true,
        action: 'send_message',
        message: `Opening chat with ${params.profileId}. Go to Chat to send your message.`,
        navigateTo: `/chat?otherId=${params.profileId}`,
      }
    }

    case 'get_bookings': {
      return {
        success: true,
        action: 'get_bookings',
        message: 'Here are your recent bookings. Go to the Bookings section to check status, check-in, or complete shifts.',
        navigateTo: '/get-work',
      }
    }

    default:
      return helpResult()
  }
}

function helpResult(): AIToolResult {
  return {
    success: true,
    action: 'help',
    message: `I'm your WorkBridge AI assistant. I can help you:

• Find jobs — "Find electrician jobs in Mumbai"
• Find workers — "Find plumber workers in Delhi"
• Post a job — "Post a job for carpentry"
• Book a worker — "Book worker WB-104921"
• Check wallet — "What's my wallet balance?"
• My profile — "Show my profile"
• Send message — "Message WB-104922"
• My bookings — "Show my bookings"

Just type what you need in plain language!`,
    navigateTo: '/home',
  }
}
