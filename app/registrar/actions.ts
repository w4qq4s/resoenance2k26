'use server'

import { db } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function toggleParticipantCheckIn(participantId: string, checkedIn: boolean) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user.role !== 'VOLUNTEER' && session.user.role !== 'ADMIN')) {
    return { error: 'Unauthorized' }
  }

  try {
    await db.participant.update({
      where: { id: participantId },
      data: { checkedIn }
    })
    return { success: true }
  } catch (error) {
    console.error('Check-in error:', error)
    return { error: 'Failed to update check-in status' }
  }
}

export async function getParticipants(query: string = '') {
  const session = await getServerSession(authOptions)
  if (!session || (session.user.role !== 'VOLUNTEER' && session.user.role !== 'ADMIN')) {
    throw new Error('Unauthorized')
  }

  const participants = await db.participant.findMany({
    where: {
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { team: { teamName: { contains: query, mode: 'insensitive' } } },
        { team: { teamCode: { contains: query, mode: 'insensitive' } } },
      ]
    },
    include: {
      team: {
        include: {
          event: true
        }
      }
    },
    orderBy: {
      name: 'asc'
    },
    take: 50 // Limit to avoid massive payloads
  })

  return participants
}
