import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getUser } from '@/lib/auth'
import { ApiError, failure, unauthorized } from '@/lib/api'

const schema = z.object({ to: z.string(), content: z.string().trim().min(1).max(2000) })
const person = { select: { profileId: true, name: true } }

async function findOther(profileId: string) {
  const other = await prisma.user.findUnique({ where: { profileId }, select: { id: true, profileId: true, name: true } })
  if (!other) throw new ApiError('No user has that Profile ID', 404)
  return other
}

// With ?with=WB-123456 returns that conversation, otherwise the list of conversations.
export async function GET(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    const withId = req.nextUrl.searchParams.get('with')

    if (withId) {
      const other = await findOther(withId)
      const latest = await prisma.message.findMany({
        where: { OR: [{ senderId: user.id, receiverId: other.id }, { senderId: other.id, receiverId: user.id }] },
        orderBy: { createdAt: 'desc' },
        take: 100,
      })
      await prisma.message.updateMany({ where: { senderId: other.id, receiverId: user.id, isRead: false }, data: { isRead: true } })
      return NextResponse.json({ other, messages: latest.reverse() })
    }

    const recent = await prisma.message.findMany({
      where: { OR: [{ senderId: user.id }, { receiverId: user.id }] },
      include: { sender: person, receiver: person },
      orderBy: { createdAt: 'desc' },
      take: 200,
    })
    const conversations = new Map<string, { profileId: string; name: string; last: string }>()
    for (const m of recent) {
      const other = m.senderId === user.id ? m.receiver : m.sender
      if (!conversations.has(other.profileId)) conversations.set(other.profileId, { ...other, last: m.content ?? '' })
    }
    return NextResponse.json({ conversations: [...conversations.values()] })
  } catch (err) {
    return failure(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    const { to, content } = schema.parse(await req.json())
    const other = await findOther(to)
    const message = await prisma.message.create({ data: { senderId: user.id, receiverId: other.id, content } })
    return NextResponse.json({ message }, { status: 201 })
  } catch (err) {
    return failure(err)
  }
}
