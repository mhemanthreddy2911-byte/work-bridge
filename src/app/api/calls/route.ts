import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getUserFromToken, getTokenFromHeader } from '@/lib/auth'

async function getUser(req: NextRequest) {
  const token = getTokenFromHeader(req.headers.get('authorization')) || req.cookies.get('wb_token')?.value
  if (!token) return null
  return getUserFromToken(token)
}

const callSchema = z.object({
  receiverProfileId: z.string(),
  bookingId: z.string().optional(),
})

export async function GET(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const limit = parseInt(searchParams.get('limit') || '50')

  const calls = await prisma.callLog.findMany({
    where: { OR: [{ callerProfileId: user.profileId }, { receiverProfileId: user.profileId }] },
    include: {
      booking: { select: { id: true, status: true, agreedAmount: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })

  return NextResponse.json({ calls })
}

export async function POST(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  try {
    const body = await req.json()
    const { receiverProfileId, bookingId } = callSchema.parse(body)

    const receiver = await prisma.user.findUnique({ where: { profileId: receiverProfileId } })
    if (!receiver) return NextResponse.json({ error: 'Receiver not found' }, { status: 404 })

    const call = await prisma.callLog.create({
      data: {
        callerProfileId: user.profileId,
        receiverProfileId,
        callerId: user.id,
        receiverId: receiver.id,
        bookingId,
        status: 'INITIATED',
      },
    })

    return NextResponse.json({ call }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to initiate call' }, { status: 400 })
  }
}
