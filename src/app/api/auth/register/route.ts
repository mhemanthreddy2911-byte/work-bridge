import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { generateProfileId, setSessionCookie } from '@/lib/auth'
import { ApiError, failure } from '@/lib/api'

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8, 'Use at least 8 characters').max(72),
  role: z.enum(['WORKER', 'HIRER', 'BOTH']),
  location: z.string().trim().min(1).max(200),
  pincode: z.string().trim().max(20).default(''),
  education: z.string().max(100),
  experienceYears: z.coerce.number().int().min(0).max(70),
  primarySkill: z.string().max(100),
  specialSkills: z.string().max(500).default(''),
  workType: z.enum(['DAILY_SHIFT', 'LONG_TERM', 'BOTH']),
  bio: z.string().max(1000).default(''),
})

export async function POST(req: NextRequest) {
  try {
    const { password, primarySkill, specialSkills, ...data } = schema.parse(await req.json())
    if (await prisma.user.findUnique({ where: { email: data.email } })) {
      throw new ApiError('Email already registered', 409)
    }
    const user = await prisma.user.create({
      data: {
        ...data,
        profileId: generateProfileId(),
        passwordHash: await bcrypt.hash(password, 10),
        skills: [primarySkill, ...specialSkills.split(',').map((s) => s.trim())].filter(Boolean),
        wallet: { create: {} },
      },
    })
    const res = NextResponse.json({ success: true }, { status: 201 })
    setSessionCookie(res, user.id)
    return res
  } catch (err) {
    return failure(err)
  }
}
