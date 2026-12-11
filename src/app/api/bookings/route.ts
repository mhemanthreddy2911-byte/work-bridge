import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getUser } from '@/lib/auth'
import { ApiError, failure, unauthorized } from '@/lib/api'

const createSchema = z.object({ jobId: z.string(), workerProfileId: z.string().optional() })
const actionSchema = z.object({ bookingId: z.string(), action: z.enum(['accept', 'complete', 'cancel']) })

type Tx = Prisma.TransactionClient
type Money = { id: string; hirerId: string; jobId: string; agreedAmount: Prisma.Decimal }

const OPEN_STATES = ['PENDING', 'ACTIVE'] as const

async function lockEscrow(tx: Tx, booking: Money) {
  const amount = booking.agreedAmount
  // The balance check and the debit are one statement, so two requests cannot spend the same money.
  const debited = await tx.wallet.updateMany({
    where: { userId: booking.hirerId, availableBalance: { gte: amount } },
    data: { availableBalance: { decrement: amount }, escrowBalance: { increment: amount } },
  })
  if (!debited.count) throw new ApiError('Not enough wallet balance. Add demo funds in Wallet first.')
  const wallet = await tx.wallet.findUniqueOrThrow({ where: { userId: booking.hirerId } })
  await tx.transaction.create({
    data: { walletId: wallet.id, jobId: booking.jobId, bookingId: booking.id, type: 'ESCROW_LOCK', amount, status: 'COMPLETED', description: 'Locked in escrow' },
  })
}

export async function GET(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    const bookings = await prisma.booking.findMany({
      where: { OR: [{ workerId: user.id }, { hirerId: user.id }] },
      include: {
        job: { select: { title: true, location: true } },
        worker: { select: { profileId: true, name: true } },
        hirer: { select: { profileId: true, name: true } },
        reviews: { where: { reviewerId: user.id }, select: { id: true } },
      },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json({ bookings })
  } catch (err) {
    return failure(err)
  }
}

// A worker applies to a job (PENDING). A hirer hires a worker for their own job (ACTIVE, escrow locked).
export async function POST(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    const { jobId, workerProfileId } = createSchema.parse(await req.json())
    const job = await prisma.jobPost.findUnique({ where: { id: jobId } })
    if (!job || job.status !== 'OPEN') throw new ApiError('This job is not open', 404)

    let workerId = user.id
    if (workerProfileId) {
      if (job.hirerId !== user.id) throw new ApiError('You can only hire for your own jobs', 403)
      const worker = await prisma.user.findUnique({ where: { profileId: workerProfileId } })
      if (!worker) throw new ApiError('Worker not found', 404)
      workerId = worker.id
    }
    if (workerId === job.hirerId) throw new ApiError('You cannot book your own job')
    const existing = await prisma.booking.findFirst({ where: { jobId, workerId, status: { in: [...OPEN_STATES] } } })
    if (existing) throw new ApiError('This booking already exists', 409)

    const booking = await prisma.$transaction(async (tx) => {
      const created = await tx.booking.create({
        data: {
          jobId, workerId, hirerId: job.hirerId, agreedAmount: job.wageAmount,
          ...(workerProfileId
            ? { status: 'ACTIVE' as const, escrowLocked: true, escrowAmount: job.wageAmount, startedAt: new Date() }
            : {}),
        },
      })
      if (workerProfileId) await lockEscrow(tx, created)
      return created
    })
    return NextResponse.json({ booking }, { status: 201 })
  } catch (err) {
    return failure(err)
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getUser(req)
    if (!user) return unauthorized()
    const { bookingId, action } = actionSchema.parse(await req.json())
    const booking = await prisma.booking.findUnique({ where: { id: bookingId } })
    if (!booking || (booking.hirerId !== user.id && booking.workerId !== user.id)) {
      throw new ApiError('Booking not found', 404)
    }
    if (action !== 'cancel' && booking.hirerId !== user.id) throw new ApiError('Only the hirer can do this', 403)

    const from = action === 'accept' ? ['PENDING' as const] : action === 'complete' ? ['ACTIVE' as const] : [...OPEN_STATES]
    // A worker may not cancel after completion, and each change happens at most once.
    await prisma.$transaction(async (tx) => {
      const changed = await tx.booking.updateMany({
        where: { id: booking.id, status: { in: from }, escrowLocked: booking.escrowLocked },
        data:
          action === 'accept'
            ? { status: 'ACTIVE', escrowLocked: true, escrowAmount: booking.agreedAmount, startedAt: new Date() }
            : action === 'complete'
              ? { status: 'COMPLETED', escrowLocked: false, completedAt: new Date() }
              : { status: 'CANCELLED', escrowLocked: false },
      })
      if (!changed.count) throw new ApiError('This booking has already changed. Refresh and try again.', 409)

      if (action === 'accept') return lockEscrow(tx, booking)
      if (!booking.escrowLocked) return

      const amount = booking.escrowAmount ?? booking.agreedAmount
      const hirer = await tx.wallet.update({
        where: { userId: booking.hirerId },
        data: {
          escrowBalance: { decrement: amount },
          ...(action === 'cancel' ? { availableBalance: { increment: amount } } : {}),
        },
      })
      const receiver =
        action === 'cancel'
          ? hirer
          : await tx.wallet.update({
              where: { userId: booking.workerId },
              data: { availableBalance: { increment: amount }, totalEarnings: { increment: amount } },
            })
      await tx.transaction.create({
        data: {
          walletId: receiver.id, jobId: booking.jobId, bookingId: booking.id, amount, status: 'COMPLETED',
          type: action === 'cancel' ? 'ESCROW_RELEASE' : 'PAYOUT',
          description: action === 'cancel' ? 'Escrow refunded' : 'Payment for completed work',
        },
      })
    })
    return NextResponse.json({ success: true })
  } catch (err) {
    return failure(err)
  }
}
