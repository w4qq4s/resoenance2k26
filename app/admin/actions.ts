'use server'

import { db } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import bcrypt from 'bcryptjs'

async function checkAdmin() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    throw new Error('Unauthorized')
  }
}

export async function createJudge(data: { email: string, passwordRaw: string }) {
  await checkAdmin()
  
  const existing = await db.user.findUnique({ where: { email: data.email } })
  if (existing) {
    return { error: 'User with this email already exists' }
  }

  const passwordHash = await bcrypt.hash(data.passwordRaw, 10)
  
  await db.user.create({
    data: {
      email: data.email,
      passwordHash,
      role: 'JUDGE'
    }
  })

  revalidatePath('/admin')
  return { success: true }
}

export async function assignJudgeToEvent(data: { userId: string, eventId: string }) {
  await checkAdmin()

  const existing = await db.judgeAssignment.findUnique({
    where: {
      judgeId_eventId: {
        judgeId: data.userId,
        eventId: data.eventId
      }
    }
  })

  if (existing) {
    return { error: 'Judge is already assigned to this event' }
  }

  await db.judgeAssignment.create({
    data: {
      judgeId: data.userId,
      eventId: data.eventId
    }
  })

  revalidatePath('/admin')
  return { success: true }
}

export async function revokeJudgeAssignment(data: { userId: string, eventId: string }) {
  await checkAdmin()

  await db.judgeAssignment.delete({
    where: {
      judgeId_eventId: {
        judgeId: data.userId,
        eventId: data.eventId
      }
    }
  })

  revalidatePath('/admin')
  return { success: true }
}
