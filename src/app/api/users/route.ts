import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getUserFromToken, getTokenFromHeader } from '@/lib/auth'

async function getUser(req: NextRequest) {
  const token = getTokenFromHeader(req.headers.get('authorization')) || req.cookies.get('wb_token')?.value
  if (!token) return null
  return getUserFromToken(token)
}

const updateProfileSchema = z.object({
  name: z.string().optional(),
  location: z.string().optional(),
  pincode: z.string().optional(),
  education: z.string().optional(),
  experienceYears: z.coerce.number().optional(),
  bio: z.string().optional(),
  isAvailableNow: z.boolean().optional(),
  skills: z.array(z.string()).optional(),
  workType: z.enum(['DAILY_SHIFT', 'LONG_TERM', 'BOTH']).optional(),
  profileImageUrl: z.string().optional(),
})

export async function GET(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const profileId = searchParams.get('profileId')

  if (profileId) {
    const target = await prisma.user.findUnique({
      where: { profileId },
      select: {
        profileId: true, name: true, email: true, role: true, education: true,
        experienceYears: true, location: true, pincode: true, skills: true,
        workType: true, bio: true, isAvailableNow: true, ratingAvg: true,
        totalReviews: true, badges: true, profileImageUrl: true, createdAt: true,
        wallet: { select: { availableBalance: true, escrowBalance: true } },
        portfolioItems: { where: { isPublic: true }, orderBy: { createdAt: 'desc' } },
      },
    })
    if (!target) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    return NextResponse.json({ user: target })
  }

  return NextResponse.json({ user })
}

export async function PATCH(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  try {
    const body = await req.json()
    const data = updateProfileSchema.parse(body)

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: data.name,
        location: data.location,
        pincode: data.pincode,
        education: data.education,
        experienceYears: data.experienceYears,
        bio: data.bio,
        isAvailableNow: data.isAvailableNow,
        skills: data.skills,
        workType: data.workType,
        profileImageUrl: data.profileImageUrl,
      },
    })

    return NextResponse.json({ user: updated })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Update failed' }, { status: 400 })
  }
}
