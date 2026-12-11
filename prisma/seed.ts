import bcrypt from 'bcryptjs'
import { PrismaClient, UserRole, WorkType, JobStatus, TimePeriod, BookingStatus, TransactionType, TransactionStatus, MediaType, MessageType } from '@prisma/client'

const prisma = new PrismaClient()

const CATEGORIES = [
  'Electrician', 'Plumber', 'Carpenter', 'Mason/Construction', 'Painting',
  'Tailoring', 'Driving', 'Delivery', 'Warehouse/Loading', 'Cleaning/Housekeeping',
  'Cooking/Catering', 'Farming/Agriculture', 'Retail Sales', 'Data Entry',
  'Office Admin', 'Security Guard', 'Mechanic', 'AC Technician',
]

const WORKER_SKILLS: Record<string, string[]> = {
  Electrician: ['Wiring', 'Panel Installation', 'Repair', 'Maintenance'],
  Plumber: ['Pipe Fixing', 'Leak Repair', 'Bathroom Fitting', 'Water Supply'],
  Carpenter: ['Furniture', 'Woodwork', 'Cabinetry', 'Door Repair'],
  'Mason/Construction': ['Brickwork', 'Plastering', 'Flooring', 'Concrete'],
  Painting: ['Wall Painting', 'Texture', 'Exterior', 'Interior'],
  Tailoring: ['Stitching', 'Alteration', 'Uniform', 'Custom Wear'],
  Driving: ['Light Vehicle', 'Heavy Vehicle', 'Drop Service', 'Tourist'],
  Delivery: ['Parcel', 'Food', 'Courier', 'Same-Day'],
  'Warehouse/Loading': ['Loading', 'Unloading', 'Packing', 'Inventory'],
  'Cleaning/Housekeeping': ['Home Cleaning', 'Office Cleaning', 'Deep Clean', 'Laundry'],
  'Cooking/Catering': ['Home Cooking', 'Catering', 'Events', 'Tiffin'],
  'Farming/Agriculture': ['Harvesting', 'Plantation', 'Crop Care', 'Dairy'],
  'Retail Sales': ['Sales', 'Customer Service', 'Billing', 'Stock'],
  'Data Entry': ['Typing', 'Excel', 'Billing', 'Documentation'],
  'Office Admin': ['Filing', 'Reception', 'Coordination', 'Documentation'],
  'Security Guard': ['Gate Keeping', 'Patrolling', 'CCTV', 'Event Security'],
  Mechanic: ['Bike Repair', 'Car Repair', 'Engine', 'Servicing'],
  'AC Technician': ['Installation', 'Servicing', 'Gas Refill', 'Repair'],
}

async function main() {
  console.log('🌱 Starting WorkBridge seed...')

  // Clear existing
  await prisma.review.deleteMany()
  await prisma.callLog.deleteMany()
  await prisma.message.deleteMany()
  await prisma.booking.deleteMany()
  await prisma.transaction.deleteMany()
  await prisma.portfolioItem.deleteMany()
  await prisma.jobPost.deleteMany()
  await prisma.bankAccount.deleteMany()
  await prisma.wallet.deleteMany()
  await prisma.session.deleteMany()
  await prisma.user.deleteMany()

  const users: any[] = []
  const wallets: any[] = []
  const bankAccounts: any[] = []
  const portfolioItems: any[] = []
  const jobPosts: any[] = []
  const bookings: any[] = []
  const messages: any[] = []
  const reviews: any[] = []

  // Create 8 workers + 4 hirers
  const workerData = [
    { name: 'Ramesh Kumar', email: 'ramesh@workbridge.local', skill: 'Electrician', city: 'Mumbai', exp: 6, rating: 4.7, reviews: 24, balance: 18500, escrow: 0 },
    { name: 'Sunita Devi', email: 'sunita@workbridge.local', skill: 'Tailoring', city: 'Delhi', exp: 4, rating: 4.9, reviews: 31, balance: 12400, escrow: 0 },
    { name: 'Arjun Patel', email: 'arjun@workbridge.local', skill: 'Plumber', city: 'Ahmedabad', exp: 8, rating: 4.6, reviews: 18, balance: 22100, escrow: 1500 },
    { name: 'Kavitha R', email: 'kavitha@workbridge.local', skill: 'Cooking/Catering', city: 'Chennai', exp: 5, rating: 4.8, reviews: 27, balance: 9800, escrow: 0 },
    { name: 'Mohammed Ali', email: 'mohammed@workbridge.local', skill: 'Driving', city: 'Hyderabad', exp: 7, rating: 4.5, reviews: 42, balance: 31200, escrow: 0 },
    { name: 'Lakshmi M', email: 'lakshmi@workbridge.local', skill: 'Cleaning/Housekeeping', city: 'Bangalore', exp: 3, rating: 4.4, reviews: 15, balance: 7600, escrow: 0 },
    { name: 'Rajesh Singh', email: 'rajesh@workbridge.local', skill: 'Mason/Construction', city: 'Pune', exp: 9, rating: 4.7, reviews: 38, balance: 25400, escrow: 2000 },
    { name: 'Priya Nair', email: 'priya@workbridge.local', skill: 'AC Technician', city: 'Kochi', exp: 4, rating: 4.6, reviews: 20, balance: 14300, escrow: 0 },
  ]

  const hirerData = [
    { name: 'Sharma Enterprises', email: 'hirer1@workbridge.local', role: 'HIRER' as UserRole, city: 'Mumbai', rating: 4.8, reviews: 12, balance: 50000 },
    { name: 'Green Homes Contractors', email: 'hirer2@workbridge.local', role: 'HIRER' as UserRole, city: 'Delhi', rating: 4.6, reviews: 9, balance: 42000 },
    { name: 'City Care Services', email: 'hirer3@workbridge.local', role: 'HIRER' as UserRole, city: 'Bangalore', rating: 4.7, reviews: 15, balance: 38000 },
    { name: 'Royal Events Catering', email: 'hirer4@workbridge.local', role: 'HIRER' as UserRole, city: 'Chennai', rating: 4.9, reviews: 8, balance: 55000 },
  ]

  let profileCounter = 104921

  for (const w of workerData) {
    const profileId = `WB-${profileCounter++}`
    const user = await prisma.user.create({
      data: {
        profileId,
        name: w.name,
        email: w.email,
        passwordHash: await bcrypt.hash('Demo@1234', 10),
        isVerified: true,
        role: 'WORKER',
        education: 'High School',
        experienceYears: w.exp,
        location: w.city,
        pincode: '400001',
        skills: [w.skill, ...WORKER_SKILLS[w.skill]],
        workType: 'BOTH',
        bio: `Experienced ${w.skill} with ${w.exp} years of work experience. Reliable and punctual professional.`,
        isAvailableNow: Math.random() > 0.5,
        ratingAvg: w.rating.toString(),
        totalReviews: w.reviews,
        badges: ['Verified Skill', 'Top Rated'],
      },
    })
    users.push(user)

    await prisma.wallet.create({
      data: {
        userId: user.id,
        availableBalance: w.balance.toString(),
        escrowBalance: w.escrow.toString(),
        totalEarnings: (w.balance + w.escrow).toString(),
      },
    })

    await prisma.bankAccount.create({
      data: {
        userId: user.id,
        accountHolder: w.name,
        accountNumberMasked: `****${Math.floor(1000 + Math.random() * 9000)}`,
        ifscCode: 'HDFC0001234',
        upiId: `${w.name.toLowerCase().replace(' ', '.')}@upi`,
        isVerified: true,
        isPrimary: true,
      },
    })

    // Portfolio items
    await prisma.portfolioItem.createMany({
      data: [
        {
          userId: user.id,
          mediaType: 'VIDEO',
          title: `${w.skill} Skill Reel`,
          description: `Proof of work - ${w.skill} demonstration`,
          skillTag: w.skill,
          mediaUrl: `/uploads/sample-reel.mp4`,
          thumbnailUrl: `/uploads/sample-thumb.jpg`,
          durationSec: 45,
          isPublic: true,
        },
        {
          userId: user.id,
          mediaType: 'IMAGE',
          title: `Before/After - ${w.skill}`,
          description: `Completed work photo`,
          skillTag: w.skill,
          mediaUrl: `/uploads/sample-work.jpg`,
          isPublic: true,
        },
        {
          userId: user.id,
          mediaType: 'TEXT',
          title: `Work Log - ${w.skill}`,
          description: `Written proof of work description`,
          skillTag: w.skill,
          mediaUrl: '',
          isPublic: true,
        },
      ],
    })
  }

  for (const h of hirerData) {
    const profileId = `WB-${204920 + users.length - workerData.length}`
    const user = await prisma.user.create({
      data: {
        profileId,
        name: h.name,
        email: h.email,
        passwordHash: await bcrypt.hash('Demo@1234', 10),
        isVerified: true,
        role: 'HIRER',
        education: 'Graduate',
        experienceYears: 5,
        location: h.city,
        pincode: '400001',
        skills: [],
        workType: 'BOTH',
        bio: 'Reliable hirer looking for skilled workers.',
        isAvailableNow: false,
        ratingAvg: h.rating.toString(),
        totalReviews: h.reviews,
        badges: ['Trusted Hirer'],
      },
    })
    users.push(user)

    await prisma.wallet.create({
      data: {
        userId: user.id,
        availableBalance: h.balance.toString(),
        escrowBalance: '0',
        totalEarnings: '0',
      },
    })

    await prisma.bankAccount.create({
      data: {
        userId: user.id,
        accountHolder: h.name,
        accountNumberMasked: `****${Math.floor(1000 + Math.random() * 9000)}`,
        ifscCode: 'ICICI0005678',
        upiId: `${h.name.toLowerCase().replace(' ', '.')}@upi`,
        isVerified: true,
        isPrimary: true,
      },
    })
  }

  // Create job posts
  const workers = users.filter((u) => u.role === 'WORKER')
  const hirers = users.filter((u) => u.role === 'HIRER')

  const jobTemplates = [
    { title: 'Home Wiring Repair', category: 'Electrician', timePeriod: 'DAILY_WAGE', wage: '1200', city: 'Mumbai', urgent: true },
    { title: 'Kitchen Plumbing Fix', category: 'Plumber', timePeriod: 'HOURLY', wage: '200', city: 'Delhi', urgent: false },
    { title: 'Wardrobe Carpentry', category: 'Carpenter', timePeriod: 'DAILY_WAGE', wage: '1500', city: 'Ahmedabad', urgent: false },
    { title: 'House Painting', category: 'Painting', timePeriod: 'WEEKLY', wage: '8000', city: 'Chennai', urgent: false },
    { title: 'Uniform Tailoring', category: 'Tailoring', timePeriod: 'LONG_TERM_MONTHLY', wage: '12000', city: 'Delhi', urgent: false },
    { title: 'School Drop Driver', category: 'Driving', timePeriod: 'LONG_TERM_MONTHLY', wage: '18000', city: 'Hyderabad', urgent: true },
    { title: 'Office Cleaning', category: 'Cleaning/Housekeeping', timePeriod: 'DAILY_WAGE', wage: '800', city: 'Bangalore', urgent: false },
    { title: 'Wall Construction', category: 'Mason/Construction', timePeriod: 'DAILY_WAGE', wage: '1400', city: 'Pune', urgent: false },
    { title: 'AC Installation', category: 'AC Technician', timePeriod: 'HOURLY', wage: '500', city: 'Kochi', urgent: true },
    { title: 'Event Catering Staff', category: 'Cooking/Catering', timePeriod: 'DAILY_WAGE', wage: '1000', city: 'Chennai', urgent: false },
  ]

  for (const jt of jobTemplates) {
    const hirer = hirers[jobTemplates.indexOf(jt) % hirers.length]
    const job = await prisma.jobPost.create({
      data: {
        hirerId: hirer.id,
        title: jt.title,
        category: jt.category,
        requiredAbilities: WORKER_SKILLS[jt.category] || ['General'],
        workScope: `Work scope for ${jt.title} at ${jt.city}`,
        timePeriod: jt.timePeriod as TimePeriod,
        location: jt.city,
        latitude: '19.0760'.toString(),
        longitude: '72.8777'.toString(),
        wageAmount: jt.wage,
        isCrewMode: Math.random() > 0.7,
        crewSize: Math.random() > 0.7 ? 3 : 1,
        status: 'OPEN',
        isUrgent: jt.urgent,
      },
    })
    jobPosts.push(job)
  }

  // Create some bookings with escrow
  for (let i = 0; i < 6; i++) {
    const job = jobPosts[i]
    const worker = workers[i % workers.length]
    const hirer = users.find((u) => u.id === job.hirerId)
    const status = i < 3 ? 'COMPLETED' : i < 5 ? 'ACTIVE' : 'PENDING'
    const booking = await prisma.booking.create({
      data: {
        jobId: job.id,
        workerId: worker.id,
        hirerId: job.hirerId,
        status,
        agreedAmount: job.wageAmount,
        escrowLocked: status !== 'PENDING',
        escrowAmount: status !== 'PENDING' ? job.wageAmount : null,
        completedAt: status === 'COMPLETED' ? new Date(Date.now() - 86400000) : null,
      },
    })
    bookings.push(booking)

    // Wallet transactions
    await prisma.transaction.create({
      data: {
        walletId: (await prisma.wallet.findUnique({ where: { userId: job.hirerId } }))!.id,
        jobId: job.id,
        bookingId: booking.id,
        type: status !== 'PENDING' ? 'ESCROW_LOCK' : 'DEPOSIT',
        amount: job.wageAmount,
        status: 'COMPLETED',
        description: `Escrow lock for ${job.title}`,
      },
    })

    if (status === 'COMPLETED') {
      await prisma.transaction.create({
        data: {
          walletId: (await prisma.wallet.findUnique({ where: { userId: worker.id } }))!.id,
          jobId: job.id,
          bookingId: booking.id,
          type: 'PAYOUT',
          amount: job.wageAmount,
          status: 'COMPLETED',
          description: `Payout for ${job.title}`,
        },
      })
      await prisma.transaction.create({
        data: {
          walletId: (await prisma.wallet.findUnique({ where: { userId: job.hirerId } }))!.id,
          jobId: job.id,
          bookingId: booking.id,
          type: 'ESCROW_RELEASE',
          amount: job.wageAmount,
          status: 'COMPLETED',
          description: `Escrow release for ${job.title}`,
        },
      })
    }
  }

  // Create messages
  for (let i = 0; i < 4; i++) {
    const worker = workers[i]
    const hirer = hirers[i % hirers.length]
    await prisma.message.create({
      data: {
        senderId: worker.id,
        receiverId: hirer.id,
        content: `Hello, I am interested in the work you posted.`,
        type: 'TEXT',
        isRead: false,
      },
    })
    await prisma.message.create({
      data: {
        senderId: hirer.id,
        receiverId: worker.id,
        content: 'Hi! When can you start the work?',
        type: 'TEXT',
        isRead: true,
      },
    })
  }

  // Create reviews
  const completedBookings = bookings.filter((b) => b.status === 'COMPLETED')
  for (const b of completedBookings) {
    const worker = users.find((u) => u.id === b.workerId)
    const hirer = users.find((u) => u.id === b.hirerId)
    await prisma.review.create({
      data: {
        bookingId: b.id,
        reviewerId: hirer.id,
        revieweeId: worker.id,
        stars: 5,
        skillTags: ['Punctual', 'Skilled'],
        comment: 'Great work, highly recommend!',
      },
    })
    await prisma.review.create({
      data: {
        bookingId: b.id,
        reviewerId: worker.id,
        revieweeId: hirer.id,
        stars: 4,
        skillTags: ['Fair Pay'],
        comment: 'Good hirer, timely payment.',
      },
    })
  }

  console.log(`✅ Seed complete: ${users.length} users, ${jobPosts.length} jobs, ${bookings.length} bookings`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
