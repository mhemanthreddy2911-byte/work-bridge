import jwt from 'jsonwebtoken'
import type { NextRequest, NextResponse } from 'next/server'
import { prisma } from './prisma'

const WEEK_SECONDS = 7 * 24 * 60 * 60

function secret(): string {
  const value = process.env.JWT_SECRET
  if (value) return value
  if (process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET is not set')
  return 'workbridge-local-only'
}

export async function getUser(req: NextRequest) {
  const token = req.cookies.get('wb_token')?.value
  if (!token) return null
  let userId: string
  try {
    userId = (jwt.verify(token, secret()) as { userId: string }).userId
  } catch {
    return null
  }
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, profileId: true, name: true, email: true, role: true,
      ratingAvg: true, totalReviews: true, badges: true, skills: true,
      workType: true, isAvailableNow: true, location: true, education: true,
      experienceYears: true, bio: true,
      wallet: { select: { availableBalance: true, escrowBalance: true, totalEarnings: true } },
    },
  })
}

export type SessionUser = NonNullable<Awaited<ReturnType<typeof getUser>>>

export function setSessionCookie(res: NextResponse, userId: string) {
  res.cookies.set('wb_token', jwt.sign({ userId }, secret(), { expiresIn: WEEK_SECONDS }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: WEEK_SECONDS,
    path: '/',
  })
}

export function generateProfileId(): string {
  return `WB-${Math.floor(100000 + Math.random() * 900000)}`
}
