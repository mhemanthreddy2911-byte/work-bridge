import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { generateToken, createSession } from '@/lib/auth'

const verifyOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, 'OTP must be 6 digits'),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, otp } = verifyOtpSchema.parse(body)

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    if (user.isVerified) {
      return NextResponse.json({ error: 'Already verified' }, { status: 400 })
    }

    if (!user.otpCode || !user.otpExpiresAt) {
      return NextResponse.json({ error: 'No OTP found. Register again.' }, { status: 400 })
    }

    if (user.otpCode !== otp) {
      return NextResponse.json({ error: 'Invalid OTP' }, { status: 400 })
    }

    if (new Date() > user.otpExpiresAt) {
      return NextResponse.json({ error: 'OTP expired' }, { status: 400 })
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true, otpCode: null, otpExpiresAt: null },
    })

    const token = generateToken({
      userId: user.id,
      profileId: user.profileId,
      email: user.email,
      role: user.role,
    })

    await createSession(user.id, token, '7d')

    const response = NextResponse.json({
      success: true,
      message: 'Account verified',
      token,
      user: {
        id: user.id,
        profileId: user.profileId,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: true,
      },
    })

    response.cookies.set('wb_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    })

    return response
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Verification failed' }, { status: 400 })
  }
}
