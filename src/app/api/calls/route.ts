import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getUser } from '@/lib/auth'
import { ApiError, failure, unauthorized } from '@/lib/api'

const schema = z.object({ receiverProfileId: z.string() })

export async function GET(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    const calls = await prisma.callLog.findMany({
      where: { OR: [{ callerId: user.id }, { receiverId: user.id }] },
      include: { caller: { select: { profileId: true, name: true } }, receiver: { select: { profileId: true, name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 20,
    })
    return NextResponse.json({ calls })
  } catch (err) {
    return failure(err)
  }
}

// Records a call request. Live audio is not implemented.
export async function POST(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    const { receiverProfileId } = schema.parse(await req.json())
    const receiver = await prisma.user.findUnique({ where: { profileId: receiverProfileId } })
    if (!receiver) throw new ApiError('No user has that Profile ID', 404)
    if (receiver.id === user.id) throw new ApiError('That is your own Profile ID')
    await prisma.$transaction([
      prisma.callLog.create({
        data: { callerProfileId: user.profileId, receiverProfileId, callerId: user.id, receiverId: receiver.id },
      }),
      prisma.message.create({
        data: { senderId: user.id, receiverId: receiver.id, content: '📞 I tried to call you. Please reply when you are free.' },
      }),
    ])
    return NextResponse.json({ name: receiver.name }, { status: 201 })
  } catch (err) {
    return failure(err)
  }
}
