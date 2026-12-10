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

  const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } })
  if (!wallet) {
    return NextResponse.json({
      availableBalance: '0',
      escrowBalance: '0',
      totalEarnings: '0',
    })
  }

  return NextResponse.json({ wallet })
}

export async function POST(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  try {
    const body = await req.json()
    const { type, amount, description } = body

    const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } })
    if (!wallet) return NextResponse.json({ error: 'Wallet not found' }, { status: 404 })

    const amt = parseFloat(amount)
    let update: any = {}
    if (type === 'DEPOSIT') {
      update.availableBalance = (parseFloat(wallet.availableBalance.toString()) + amt).toString()
    }

    const tx = await prisma.transaction.create({
      data: {
        walletId: wallet.id,
        type,
        amount: amt.toString(),
        status: 'COMPLETED',
        description,
      },
    })

    await prisma.wallet.update({
      where: { id: wallet.id },
      data: update,
    })

    return NextResponse.json({ transaction: tx, wallet: { ...wallet, ...update } }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Transaction failed' }, { status: 400 })
  }
}
