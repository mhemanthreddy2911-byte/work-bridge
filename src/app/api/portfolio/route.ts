import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getUser } from '@/lib/auth'
import { failure, unauthorized } from '@/lib/api'

const schema = z
  .object({
    mediaType: z.enum(['VIDEO', 'IMAGE', 'TEXT']),
    title: z.string().trim().min(1).max(200),
    description: z.string().max(2000).default(''),
    skillTag: z.string().max(100).default(''),
    mediaUrl: z.string().max(700_000, 'Image is too large').default(''),
  })
  .refine(
    (d) =>
      d.mediaType === 'TEXT' ||
      (d.mediaType === 'IMAGE' ? d.mediaUrl.startsWith('data:image/jpeg;base64,') : d.mediaUrl.startsWith('https://')),
    { message: 'Add a photo, or an https:// link for a video', path: ['mediaUrl'] },
  )

export async function GET(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    const items = await prisma.portfolioItem.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    })
    return NextResponse.json({ items })
  } catch (err) {
    return failure(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    const data = schema.parse(await req.json())
    const item = await prisma.portfolioItem.create({ data: { ...data, userId: user.id } })
    return NextResponse.json({ item: { id: item.id } }, { status: 201 })
  } catch (err) {
    return failure(err)
  }
}
