import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getUser } from '@/lib/auth'
import { failure, unauthorized } from '@/lib/api'

const schema = z.object({
  title: z.string().trim().min(1).max(200),
  category: z.string().min(1).max(100),
  requiredAbilities: z.array(z.string()).default([]),
  workScope: z.string().max(2000).default(''),
  timePeriod: z.enum(['HOURLY', 'DAILY_WAGE', 'WEEKLY', 'LONG_TERM_MONTHLY']),
  location: z.string().trim().min(1).max(200),
  wageAmount: z.coerce.number().positive().max(10_000_000),
  crewSize: z.coerce.number().int().min(1).max(500).default(1),
  isUrgent: z.boolean().default(false),
})

export async function GET(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    const q = req.nextUrl.searchParams
    const category = q.get('category')
    const search = q.get('search')
    const mine = q.get('mine') === 'true'
    const jobs = await prisma.jobPost.findMany({
      where: {
        status: 'OPEN',
        hirerId: mine ? user.id : undefined,
        category: category ? { contains: category, mode: 'insensitive' } : undefined,
        isUrgent: q.get('urgent') === 'true' ? true : undefined,
        OR: search
          ? [{ title: { contains: search, mode: 'insensitive' } }, { location: { contains: search, mode: 'insensitive' } }]
          : undefined,
      },
      include: { hirer: { select: { profileId: true, name: true, ratingAvg: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    })
    return NextResponse.json({ jobs })
  } catch (err) {
    return failure(err)
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    const data = schema.parse(await req.json())
    const job = await prisma.jobPost.create({
      data: { ...data, isCrewMode: data.crewSize > 1, hirerId: user.id },
    })
    return NextResponse.json({ job }, { status: 201 })
  } catch (err) {
    return failure(err)
  }
}
