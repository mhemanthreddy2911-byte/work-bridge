import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getUser } from '@/lib/auth'
import { ApiError, failure, unauthorized } from '@/lib/api'

const MAX_DEMO_BALANCE = 100_000
const schema = z.object({ amount: z.coerce.number().int().positive().max(10_000) })

export async function GET(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    return NextResponse.json({ wallet: user.wallet })
  } catch (err) {
    return failure(err)
  }
}

// Adds play money only. No payment provider is connected.
export async function POST(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    const { amount } = schema.parse(await req.json())
    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } })
    if (!wallet) throw new ApiError('Wallet not found', 404)
    if (Number(wallet.availableBalance) + amount > MAX_DEMO_BALANCE) throw new ApiError('Demo balance limit reached')
    await prisma.$transaction([
      prisma.wallet.update({ where: { id: wallet.id }, data: { availableBalance: { increment: amount } } }),
      prisma.transaction.create({
        data: { walletId: wallet.id, type: 'DEPOSIT', amount, status: 'COMPLETED', description: 'Demo funds' },
      }),
    ])
    return NextResponse.json({ success: true }, { status: 201 })
  } catch (err) {
    return failure(err)
  }
}
