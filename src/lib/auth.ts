import jwt from 'jsonwebtoken'
import { prisma } from './prisma'

const JWT_SECRET = process.env.JWT_SECRET || 'workbridge-dev-secret'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'

export interface TokenPayload {
  userId: string
  profileId: string
  email: string
  role: string
}

export function generateToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET as unknown as string, {
    expiresIn: JWT_EXPIRES_IN,
  } as any) as string
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET as unknown as string) as TokenPayload
  } catch {
    return null
  }
}

export function getTokenFromHeader(authHeader: string | null | undefined): string | null {
  if (!authHeader) return null
  const parts = authHeader.split(' ')
  if (parts.length === 2 && parts[0] === 'Bearer') return parts[1]
  return null
}

export async function getUserFromToken(token: string) {
  const payload = verifyToken(token)
  if (!payload) return null
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      profileId: true,
      name: true,
      email: true,
      role: true,
      isVerified: true,
      ratingAvg: true,
      totalReviews: true,
      badges: true,
      skills: true,
      workType: true,
      isAvailableNow: true,
      location: true,
      wallet: { select: { availableBalance: true, escrowBalance: true, totalEarnings: true } },
    },
  })
  return user
}

export function generateProfileId(): string {
  const prefix = 'WB-'
  const digits = Math.floor(100000 + Math.random() * 900000).toString()
  return `${prefix}${digits}`
}

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function createSession(userId: string, token: string, expiresIn: string) {
  const expiresAt = new Date()
  const ms = parseExpiresIn(expiresIn)
  expiresAt.setTime(expiresAt.getTime() + ms)
  return prisma.session.create({
    data: { userId, token, expiresAt },
  })
}

function parseExpiresIn(str: string): number {
  const match = str.match(/^(\d+)([dhms])$/)
  if (!match) return 7 * 24 * 60 * 60 * 1000
  const val = parseInt(match[1], 10)
  const unit = match[2]
  const mult = { s: 1000, m: 60000, h: 3600000, d: 86400000 }[unit] || 86400000
  return val * mult
}

export async function invalidateSession(token: string) {
  await prisma.session.deleteMany({ where: { token } })
}

export async function invalidateAllUserSessions(userId: string) {
  await prisma.session.deleteMany({ where: { userId } })
}
