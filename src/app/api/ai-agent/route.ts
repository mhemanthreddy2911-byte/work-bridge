import { NextRequest, NextResponse } from 'next/server'
import { parseIntent, executeIntent } from '@/lib/ai-agent'
import { getUserFromToken, getTokenFromHeader } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const token = getTokenFromHeader(req.headers.get('authorization')) || req.cookies.get('wb_token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const user = await getUserFromToken(token)
    if (!user) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 })
    }

    const body = await req.json()
    const { message } = body
    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    const intent = parseIntent(message)
    const result = await executeIntent(intent, {
      ...user,
      token,
    } as any)

    return NextResponse.json({ intent, result })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'AI agent error' }, { status: 500 })
  }
}
