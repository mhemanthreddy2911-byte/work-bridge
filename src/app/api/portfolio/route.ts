import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getUserFromToken, getTokenFromHeader } from '@/lib/auth'

async function getUser(req: NextRequest) {
  const token = getTokenFromHeader(req.headers.get('authorization')) || req.cookies.get('wb_token')?.value
  if (!token) return null
  return getUserFromToken(token)
}

const portfolioSchema = z.object({
  mediaType: z.enum(['VIDEO', 'IMAGE', 'TEXT']),
  title: z.string().min(1),
  description: z.string().optional(),
  skillTag: z.string().optional(),
  mediaUrl: z.string(),
  thumbnailUrl: z.string().optional(),
  durationSec: z.coerce.number().optional(),
  isPublic: z.boolean().default(true),
})

export async function GET(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const ownerId = searchParams.get('ownerId') || user.id

  const items = await prisma.portfolioItem.findMany({
    where: { userId: ownerId, isPublic: true },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ items })
}

export async function POST(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  try {
    const body = await req.json()
    const data = portfolioSchema.parse(body)

    const item = await prisma.portfolioItem.create({
      data: {
        userId: user.id,
        mediaType: data.mediaType,
        title: data.title,
        description: data.description,
        skillTag: data.skillTag,
        mediaUrl: data.mediaUrl,
        thumbnailUrl: data.thumbnailUrl,
        durationSec: data.durationSec,
        isPublic: data.isPublic,
      },
    })

    return NextResponse.json({ item }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to upload portfolio item' }, { status: 400 })
  }
}
