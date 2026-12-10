import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getUserFromToken, getTokenFromHeader } from '@/lib/auth'

async function getUser(req: NextRequest) {
  const token = getTokenFromHeader(req.headers.get('authorization')) || req.cookies.get('wb_token')?.value
  if (!token) return null
  return getUserFromToken(token)
}

const bookingSchema = z.object({
  jobId: z.string(),
  workerId: z.string().optional(),
  agreedAmount: z.coerce.number().positive(),
})

export async function GET(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')
  const role = searchParams.get('role') // worker | hirer

  const where: any = {}
  if (status) where.status = status
  if (role === 'worker') where.workerId = user.id
  else if (role === 'hirer') where.hirerId = user.id
  else {
    where.OR = [{ workerId: user.id }, { hirerId: user.id }]
  }

  const bookings = await prisma.booking.findMany({
    where,
    include: {
      job: { include: { hirer: { select: { profileId: true, name: true, ratingAvg: true } } } },
      worker: { select: { profileId: true, name: true, ratingAvg: true, skills: true, profileImageUrl: true } },
      hirer: { select: { profileId: true, name: true, ratingAvg: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ bookings })
}

export async function POST(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  try {
    const body = await req.json()
    const data = bookingSchema.parse(body)

    const job = await prisma.jobPost.findUnique({ where: { id: data.jobId } })
    if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 })

    const booking = await prisma.booking.create({
      data: {
        jobId: data.jobId,
        workerId: data.workerId || user.id,
        hirerId: job.hirerId,
        status: 'PENDING',
        agreedAmount: data.agreedAmount.toString(),
        escrowLocked: false,
      },
      include: {
        job: true,
        worker: { select: { profileId: true, name: true } },
        hirer: { select: { profileId: true, name: true } },
      },
    })

    return NextResponse.json({ booking }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create booking' }, { status: 400 })
  }
}
