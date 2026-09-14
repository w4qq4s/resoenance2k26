import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding events...')

  const events = [
    { code: 'EVT-01', name: 'SOEark TANK', category: 'ENTREPRENEURSHIP & INNOVATION', time: '10:30am to 2:00pm', description: 'Theme: Healthcare, Education, Campus Tech, Sustainable Tech, Open innovation. Select a theme, identify a pressing real-world problem, and pitch an innovative, feasible, and impactful solution.', teamSizeMin: 2, teamSizeMax: 4 },
    { code: 'EVT-02', name: 'Cascade', category: 'TECHNICAL', time: 'TBA', description: 'The evolution of technology—from the first spark of innovation to the age of Artificial Intelligence.', teamSizeMin: 8, teamSizeMax: 10 },
    { code: 'EVT-07', name: 'ReelGear', category: 'CREATIVE', time: 'TBA', description: 'Capture and creatively showcase the major events and activities of Resonance 2026. The reel should capture the energy, atmosphere, highlights, and overall fest experience.', teamSizeMin: 2, teamSizeMax: 2 },
    { code: 'EVT-03', name: 'Load Till It Folds', category: 'ENGINEERING', time: '11am to 2.30pm', description: 'Design and construct a bridge model from non-metallic materials. Then watch it break. Evaluated on innovation, structural performance, and creativity.', teamSizeMin: 2, teamSizeMax: 4 },
    { code: 'EVT-04', name: 'Event Horizon', category: 'SCIENCE', time: 'TBA', description: 'Present a scientific or engineering project — a working model that demonstrates real knowledge, innovation, and practical application.', teamSizeMin: 2, teamSizeMax: 4 },
    { code: 'EVT-05', name: 'KartKraft', category: 'FABRICATION', time: 'TBA', description: 'Build a remote-controlled kart from scratch and race it through an obstacle course. No pre-built chassis — fabricate everything yourself.', teamSizeMin: 2, teamSizeMax: 2 },
    { code: 'EVT-06', name: 'MindForge', category: 'QUIZ', time: 'TBA', description: 'An engineering-themed quiz covering technology, innovation, and everything in between. Two minds per team.', teamSizeMin: 2, teamSizeMax: 2 },
  ]

  for (const event of events) {
    await prisma.event.upsert({
      where: { code: event.code },
      update: event,
      create: event,
    })
  }

  // Seed default admin user
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@resoenance.edu'

  if (!process.env.ADMIN_PASSWORD) {
    console.warn("⚠️ WARNING: ADMIN_PASSWORD environment variable not set. Skipping admin user creation.")
  } else {
    const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10)

    await prisma.user.upsert({
      where: { email: adminEmail },
      update: {
        passwordHash: adminPassword,
      },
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
