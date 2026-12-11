import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUser } from '@/lib/auth'
import { failure, unauthorized } from '@/lib/api'

export async function GET(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    const transactions = await prisma.transaction.findMany({
      where: { wallet: { userId: user.id } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })
    return NextResponse.json({ transactions })
  } catch (err) {
    return failure(err)
  }
}
