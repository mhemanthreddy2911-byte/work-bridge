import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getUserFromToken, getTokenFromHeader } from '@/lib/auth'

async function getUser(req: NextRequest) {
  const token = getTokenFromHeader(req.headers.get('authorization')) || req.cookies.get('wb_token')?.value
  if (!token) return null
  return getUserFromToken(token)
}

const jobSchema = z.object({
  title: z.string().min(1),
  category: z.string().min(1),
  requiredAbilities: z.array(z.string()).default([]),
  workScope: z.string().optional(),
  timePeriod: z.enum(['HOURLY', 'DAILY_WAGE', 'WEEKLY', 'LONG_TERM_MONTHLY']),
  location: z.string().min(1),
  wageAmount: z.coerce.number().positive(),
  isCrewMode: z.boolean().default(false),
  crewSize: z.coerce.number().min(1).default(1),
  isUrgent: z.boolean().default(false),
})

export async function GET(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const category = searchParams.get('category')
  const status = (searchParams.get('status') || 'OPEN') as any
  const minWage = searchParams.get('minWage')
  const maxWage = searchParams.get('maxWage')
  const urgent = searchParams.get('urgent') === 'true'
  const search = searchParams.get('search')

  const jobs = await prisma.jobPost.findMany({
    where: {
      status,
      category: category ? { contains: category } : undefined,
      isUrgent: urgent ? true : undefined,
      wageAmount: {
        gte: minWage ? parseFloat(minWage) : undefined,
        lte: maxWage ? parseFloat(maxWage) : undefined,
      },
      title: search ? { contains: search, mode: 'insensitive' } : undefined,
    },
    include: { hirer: { select: { profileId: true, name: true, ratingAvg: true, totalReviews: true, badges: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ jobs })
}

export async function POST(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  try {
    const body = await req.json()
    const data = jobSchema.parse(body)

    const job = await prisma.jobPost.create({
      data: {
        hirerId: user.id,
        title: data.title,
        category: data.category,
        requiredAbilities: data.requiredAbilities,
        workScope: data.workScope || '',
        timePeriod: data.timePeriod,
        location: data.location,
        wageAmount: data.wageAmount.toString(),
        isCrewMode: data.isCrewMode,
        crewSize: data.crewSize,
        isUrgent: data.isUrgent,
      },
      include: { hirer: { select: { profileId: true, name: true } } },
    })

    return NextResponse.json({ job }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create job' }, { status: 400 })
  }
}
