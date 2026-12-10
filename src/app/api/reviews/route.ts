import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getUserFromToken, getTokenFromHeader } from '@/lib/auth'

async function getUser(req: NextRequest) {
  const token = getTokenFromHeader(req.headers.get('authorization')) || req.cookies.get('wb_token')?.value
  if (!token) return null
  return getUserFromToken(token)
}

const reviewSchema = z.object({
  bookingId: z.string(),
  stars: z.coerce.number().min(1).max(5),
  skillTags: z.array(z.string()).default([]),
  comment: z.string().optional(),
})

export async function GET(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const revieweeId = searchParams.get('revieweeId')
  const limit = parseInt(searchParams.get('limit') || '50')

  const reviews = await prisma.review.findMany({
    where: revieweeId ? { revieweeId } : {},
    include: {
      reviewer: { select: { profileId: true, name: true, profileImageUrl: true } },
      reviewee: { select: { profileId: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })

  return NextResponse.json({ reviews })
}

export async function POST(req: NextRequest) {
  const user = await getUser(req)
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  try {
    const body = await req.json()
    const data = reviewSchema.parse(body)

    const booking = await prisma.booking.findUnique({ where: { id: data.bookingId } })
    if (!booking) return NextResponse.json({ error: 'Booking not found' }, { status: 404 })

    const revieweeId = booking.workerId === user.id ? booking.hirerId : booking.workerId

    const review = await prisma.review.create({
      data: {
        bookingId: data.bookingId,
        reviewerId: user.id,
        revieweeId,
        stars: data.stars,
        skillTags: data.skillTags,
        comment: data.comment || '',
      },
      include: {
        reviewer: { select: { profileId: true, name: true } },
        reviewee: { select: { profileId: true, name: true } },
      },
    })

    // Update reviewee rating
    const allReviews = await prisma.review.findMany({ where: { revieweeId } })
    const avg = allReviews.reduce((sum, r) => sum + r.stars, 0) / allReviews.length
    await prisma.user.update({
      where: { id: revieweeId },
      data: {
        ratingAvg: avg.toFixed(2),
        totalReviews: allReviews.length,
      },
    })

    return NextResponse.json({ review }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to submit review' }, { status: 400 })
  }
}
