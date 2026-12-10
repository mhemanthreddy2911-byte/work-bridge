import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { generateToken, createSession } from '@/lib/auth'

const loginSchema = z.object({
  email: z.string().email(),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email } = loginSchema.parse(body)

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000)

    await prisma.user.update({
      where: { id: user.id },
      data: { otpCode: otp, otpExpiresAt },
    })

    console.log(`[OTP-LOGIN] ${email}: ${otp}`)

    return NextResponse.json({
      success: true,
      message: 'OTP sent to email',
      email,
      otp: process.env.NODE_ENV === 'development' ? otp : undefined,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Login failed' }, { status: 400 })
  }
}
