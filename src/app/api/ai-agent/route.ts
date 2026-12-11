import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getUser } from '@/lib/auth'
import { answer } from '@/lib/ai-agent'
import { failure, unauthorized } from '@/lib/api'

const schema = z.object({ message: z.string().trim().min(1).max(500) })

export async function POST(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    const { message } = schema.parse(await req.json())
    return NextResponse.json({ result: await answer(message, user) })
  } catch (err) {
    return failure(err)
  }
}
