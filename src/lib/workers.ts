import { prisma } from './prisma'

// Public fields only: never email, password hash or wallet.
export async function findWorkers(excludeId: string) {
  return prisma.user.findMany({
    where: { role: { in: ['WORKER', 'BOTH'] }, id: { not: excludeId } },
    select: {
      profileId: true, name: true, skills: true, location: true, experienceYears: true,
      ratingAvg: true, totalReviews: true, isAvailableNow: true,
    },
    orderBy: [{ isAvailableNow: 'desc' }, { ratingAvg: 'desc' }],
    take: 100,
  })
}
