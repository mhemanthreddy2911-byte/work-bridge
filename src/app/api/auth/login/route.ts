import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { setSessionCookie } from '@/lib/auth'
import { ApiError, failure } from '@/lib/api'

const schema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(72) })

export async function POST(req: NextRequest) {
  try {
    const { email, password } = schema.parse(await req.json())
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user?.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new ApiError('Wrong email or password', 401)
    }
    const res = NextResponse.json({ success: true })
    setSessionCookie(res, user.id)
    return res
  } catch (err) {
    return failure(err)
  }
}
