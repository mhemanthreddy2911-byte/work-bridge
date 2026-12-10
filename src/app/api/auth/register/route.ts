import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { generateOTP, generateProfileId } from '@/lib/auth'

const registerSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  location: z.string().min(1, 'Location is required'),
  pincode: z.string().optional(),
  education: z.string().min(1, 'Education level is required'),
  experienceYears: z.coerce.number().min(0),
  primarySkill: z.string().min(1, 'Primary skill is required'),
  specialSkills: z.array(z.string()).default([]),
  workType: z.enum(['DAILY_SHIFT', 'LONG_TERM', 'BOTH']),
  bio: z.string().optional(),
  isAvailableNow: z.boolean().default(false),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = registerSchema.parse(body)

    const existing = await prisma.user.findUnique({ where: { email: data.email } })
    if (existing) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 })
    }

    const otp = generateOTP()
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000)
    const profileId = generateProfileId()

    const allSkills = [data.primarySkill, ...data.specialSkills].filter(Boolean)

    const user = await prisma.user.create({
      data: {
        profileId,
        name: data.name,
        email: data.email,
        otpCode: otp,
        otpExpiresAt,
        isVerified: false,
        role: data.workType === 'BOTH' ? 'BOTH' : data.workType === 'DAILY_SHIFT' ? 'WORKER' : 'HIRER',
        education: data.education,
        experienceYears: data.experienceYears,
        location: data.location,
        pincode: data.pincode || '',
        skills: allSkills,
        workType: data.workType,
        bio: data.bio || '',
        isAvailableNow: data.isAvailableNow,
      },
    })

    await prisma.wallet.create({
      data: {
        userId: user.id,
        availableBalance: '0',
        escrowBalance: '0',
        totalEarnings: '0',
      },
    })

    console.log(`[OTP] ${data.email}: ${otp}`)

    return NextResponse.json({
      success: true,
      message: 'OTP sent to email',
      email: data.email,
      profileId,
      otp: process.env.NODE_ENV === 'development' ? otp : undefined,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Registration failed' }, { status: 400 })
  }
}
