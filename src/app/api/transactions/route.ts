import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getUserFromToken, getTokenFromHeader } from '@/lib/auth'

async function getUser(req: NextRequest) {
  const token = getTokenFromHeader(req.headers.get('authorization')) || req.cookies.get('wb_token')?.value
  if (!token) return null
  return getUserFromToken(token)
}

export async function GET(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const walletId = searchParams.get('walletId')
  const limit = parseInt(searchParams.get('limit') || '50')

  const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } })
  if (!wallet) return NextResponse.json({ transactions: [] })

  const transactions = await prisma.transaction.findMany({
    where: { walletId: walletId || wallet.id },
    include: { job: { select: { title: true, category: true } } },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })

  return NextResponse.json({ transactions })
}
