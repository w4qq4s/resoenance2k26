'use server'

import { db } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function submitScore(data: {
  teamId: string
  eventId: string
  scores: { criterionId: string, value: number }[]
}) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'JUDGE') {
    throw new Error('Unauthorized')
  }

  // Verify assignment
  const assignment = await db.judgeAssignment.findUnique({
    where: { judgeId_eventId: { judgeId: session.user.id, eventId: data.eventId } }
  })
  if (!assignment) {
    throw new Error('Not assigned to this event')
  }

  // H-3: Verify team belongs to this event
  const team = await db.team.findUnique({ where: { id: data.teamId } })
  if (!team || team.eventId !== data.eventId) {
    throw new Error('Team does not belong to this event')
  }

  // H-2: Validate score values against each criterion's maxScore
  const criteria = await db.scoreCriterion.findMany({ where: { eventId: data.eventId } })
  const criterionMap = new Map(criteria.map(c => [c.id, c]))
  for (const score of data.scores) {
    const criterion = criterionMap.get(score.criterionId)
    if (!criterion) throw new Error(`Invalid criterion: ${score.criterionId}`)
    if (score.value < 0 || score.value > criterion.maxScore) {
      throw new Error(`Score ${score.value} out of range for criterion "${criterion.label}" (max ${criterion.maxScore})`)
    }
  }

  // Upsert each score
  for (const score of data.scores) {
    await db.score.upsert({
      where: {
        judgeId_teamId_criterionId: {
          judgeId: session.user.id,
          teamId: data.teamId,
          criterionId: score.criterionId
        }
      },
      update: {
        value: score.value
      },
      create: {
        teamId: data.teamId,
        judgeId: session.user.id,
        criterionId: score.criterionId,
        value: score.value
      }
    })
  }

  await db.auditLog.create({
    data: {
      userId: session.user.id,
      action: 'JUDGE_SCORE',
      details: `Submitted/Updated scores for team ${data.teamId} in event ${data.eventId}`
    }
  })

  revalidatePath(`/judge/${data.eventId}`)
  return { success: true }
}
