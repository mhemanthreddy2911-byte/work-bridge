import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getUser } from '@/lib/auth'
import { failure, unauthorized } from '@/lib/api'

const schema = z.object({ isAvailableNow: z.boolean() })

export async function PATCH(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    const { isAvailableNow } = schema.parse(await req.json())
    await prisma.user.update({ where: { id: user.id }, data: { isAvailableNow } })
    return NextResponse.json({ success: true })
  } catch (err) {
    return failure(err)
  }
}
