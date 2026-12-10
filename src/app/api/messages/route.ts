import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getUserFromToken, getTokenFromHeader } from '@/lib/auth'

async function getUser(req: NextRequest) {
  const token = getTokenFromHeader(req.headers.get('authorization')) || req.cookies.get('wb_token')?.value
  if (!token) return null
  return getUserFromToken(token)
}

const messageSchema = z.object({
  receiverId: z.string(),
  jobId: z.string().optional(),
  bookingId: z.string().optional(),
  content: z.string().optional(),
  type: z.enum(['TEXT', 'IMAGE', 'VIDEO', 'VOICE_NOTE']).default('TEXT'),
  attachmentUrl: z.string().optional(),
  translatedContent: z.string().optional(),
})

export async function GET(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const otherId = searchParams.get('otherId')
  const jobId = searchParams.get('jobId')
  const limit = parseInt(searchParams.get('limit') || '100')

  const where: any = {}
  if (otherId) {
    where.OR = [
      { senderId: user.id, receiverId: otherId },
      { senderId: otherId, receiverId: user.id },
    ]
  }
  if (jobId) where.jobId = jobId

  const messages = await prisma.message.findMany({
    where,
    include: {
      sender: { select: { profileId: true, name: true, profileImageUrl: true } },
      receiver: { select: { profileId: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })

  if (otherId) {
    await prisma.message.updateMany({
      where: { receiverId: user.id, senderId: otherId, isRead: false },
      data: { isRead: true },
    })
  }

  return NextResponse.json({ messages })
}

export async function POST(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  try {
    const body = await req.json()
    const data = messageSchema.parse(body)

    const message = await prisma.message.create({
      data: {
        senderId: user.id,
        receiverId: data.receiverId,
        jobId: data.jobId,
        bookingId: data.bookingId,
        content: data.content,
        type: data.type,
        attachmentUrl: data.attachmentUrl,
        translatedContent: data.translatedContent,
      },
      include: {
        sender: { select: { profileId: true, name: true } },
        receiver: { select: { profileId: true, name: true } },
      },
    })

    return NextResponse.json({ message }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to send message' }, { status: 400 })
  }
}
