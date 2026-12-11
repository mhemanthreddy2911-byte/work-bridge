import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getUser } from '@/lib/auth'
import { ApiError, failure, unauthorized } from '@/lib/api'

const schema = z.object({
  bookingId: z.string(),
  stars: z.coerce.number().int().min(1).max(5),
  comment: z.string().max(1000).default(''),
})

export async function POST(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    const data = schema.parse(await req.json())
    const booking = await prisma.booking.findUnique({ where: { id: data.bookingId } })
    if (!booking || (booking.workerId !== user.id && booking.hirerId !== user.id)) {
      throw new ApiError('Booking not found', 404)
    }
    if (booking.status !== 'COMPLETED') throw new ApiError('You can review after the work is completed')
    if (await prisma.review.findFirst({ where: { bookingId: booking.id, reviewerId: user.id } })) {
      throw new ApiError('You already reviewed this booking', 409)
    }
    const revieweeId = booking.workerId === user.id ? booking.hirerId : booking.workerId
    await prisma.review.create({ data: { ...data, reviewerId: user.id, revieweeId } })
    const stats = await prisma.review.aggregate({ where: { revieweeId }, _avg: { stars: true }, _count: true })
    await prisma.user.update({
      where: { id: revieweeId },
      data: { ratingAvg: (stats._avg.stars ?? 0).toFixed(2), totalReviews: stats._count },
    })
    return NextResponse.json({ success: true }, { status: 201 })
  } catch (err) {
    return failure(err)
  }
}
