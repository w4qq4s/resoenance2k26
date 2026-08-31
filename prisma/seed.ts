import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding events...')

  const events = [
    { code: 'EVT-01', name: 'Business Battle', category: 'ENTREPRENEURSHIP', time: '15:00 — 18:00', description: 'An interactive business simulation. Lead a fictional company through escalating challenges — make decisions under pressure, manage limited resources, and defend your strategy before judges.', teamSizeMin: 2, teamSizeMax: 5 },
    { code: 'EVT-02', name: 'Gaming Tournament', category: 'GAMING', time: '11:00 — 15:00', description: 'A competitive mobile gaming tournament featuring Call of Duty: Mobile (5v5) and BGMI (4v4). Official clients only — no mods, no second chances.', teamSizeMin: 4, teamSizeMax: 5 },
    { code: 'EVT-03', name: 'Load Till It Folds', category: 'ENGINEERING', time: '13:00 — 17:00', description: 'Design and construct a bridge model from non-metallic materials. Then watch it break. Evaluated on innovation, structural performance, and creativity.', teamSizeMin: 1, teamSizeMax: 5 },
    { code: 'EVT-04', name: 'Event Horizon', category: 'SCIENCE', time: '10:00 — 17:00', description: 'Present a scientific or engineering project — a working model that demonstrates real knowledge, innovation, and practical application.', teamSizeMin: 2, teamSizeMax: 5 },
    { code: 'EVT-05', name: 'KartKraft', category: 'FABRICATION', time: '11:00 — 16:00', description: 'Build a remote-controlled kart from scratch and race it through an obstacle course. No pre-built chassis — fabricate everything yourself.', teamSizeMin: 1, teamSizeMax: 5 },
    { code: 'EVT-06', name: 'MindForge', category: 'QUIZ', time: '10:00 — 13:00', description: 'An engineering-themed quiz covering technology, innovation, and everything in between. Two minds per team. No devices, no notes — just what you know.', teamSizeMin: 2, teamSizeMax: 2 },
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
