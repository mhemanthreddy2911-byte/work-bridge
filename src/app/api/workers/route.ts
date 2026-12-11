import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/auth'
import { findWorkers } from '@/lib/workers'
import { failure, unauthorized } from '@/lib/api'

export async function GET(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    return NextResponse.json({ workers: await findWorkers(user.id) })
  } catch (err) {
    return failure(err)
  }
}
