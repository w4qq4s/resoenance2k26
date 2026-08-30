import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding events...')

  const events = [
    { code: 'EVT-01', name: 'Ideathon', category: 'TECHNICAL', time: '10:00 — 13:00', description: 'Turn bold ideas into solutions for problems that matter.', teamSizeMin: 2, teamSizeMax: 4 },
    { code: 'EVT-02', name: 'RC Car', category: 'GAMING', time: '11:00 — 15:00', description: 'Take control. Navigate the course. Outrun the competition.', teamSizeMin: 2, teamSizeMax: 4 },
    { code: 'EVT-03', name: 'Treasure Hunt', category: 'ADVENTURE', time: '12:00 — 16:00', description: 'Follow the clues, decode the signals, and find what lies beyond.', teamSizeMin: 2, teamSizeMax: 4 },
    { code: 'EVT-04', name: 'Scientific Exhibition', category: 'SCIENCE', time: '10:00 — 17:00', description: 'Explore discoveries, experiments, and ideas shaping our future.', teamSizeMin: 2, teamSizeMax: 4 },
    { code: 'EVT-05', name: 'Bridge Design — SDG', category: 'ENGINEERING', time: '13:00 — 17:00', description: 'Design, engineer, and build a bridge towards a sustainable future.', teamSizeMin: 2, teamSizeMax: 4 },
    { code: 'EVT-06', name: 'Business Battle', category: 'ENTREPRENEURSHIP', time: '15:00 — 18:00', description: 'Think like an entrepreneur. Pitch your vision. Defy the market.', teamSizeMin: 2, teamSizeMax: 4 },
  ]

  for (const event of events) {
    const createdEvent = await prisma.event.upsert({
      where: { code: event.code },
      update: event,
      create: event,
    })

    // Seed default score criteria for each event
    const defaultCriteria = ['Innovation', 'Execution', 'Presentation']
    for (const label of defaultCriteria) {
      // We don't use upsert here because there's no unique constraint on (eventId, label)
      // Instead, we check if it exists first
      const existing = await prisma.scoreCriterion.findFirst({
        where: { eventId: createdEvent.id, label }
      })
      
      if (!existing) {
        await prisma.scoreCriterion.create({
          data: {
            eventId: createdEvent.id,
            label,
            maxScore: 10
          }
        })
      }
    }
  }

  // Seed default admin user
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@resoenance.edu'
  
  if (!process.env.ADMIN_PASSWORD) {
    console.warn("⚠️ WARNING: ADMIN_PASSWORD environment variable not set. Skipping admin user creation.")
  } else {
    const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10)
    
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: {},
      create: {
        email: adminEmail,
        passwordHash: adminPassword,
        role: 'ADMIN'
      }
    })
    console.log(`Admin user seeded: ${adminEmail}`)
  }

  console.log('Seeding finished.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
