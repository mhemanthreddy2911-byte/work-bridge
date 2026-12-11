import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/auth'
import { failure, unauthorized } from '@/lib/api'

export async function GET(req: NextRequest) {
  try {
    const user = await getUser(req)
    return user ? NextResponse.json({ user }) : unauthorized()
  } catch (err) {
    return failure(err)
  }
}
