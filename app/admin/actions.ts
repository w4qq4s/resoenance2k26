'use server'

import { db } from '@/lib/db'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { syncAllParticipantsToSheet } from '@/lib/sheets'

const participantSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email'),
  phone: z.string().min(10, 'Valid phone number required'),
  collegeId: z.string().min(2, 'College/University required'),
  course: z.string().min(2, 'Course/Stream required'),
  year: z.string().min(1, 'Year required'),
  parentsName: z.string().optional(),
  parentsContactNumber: z.string().optional(),
})

async function checkAdmin() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    throw new Error('Unauthorized')
  }
  return session.user.id
}

async function checkAdminOrVolunteer() {
  const session = await getServerSession(authOptions)
  if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'VOLUNTEER')) {
    throw new Error('Unauthorized')
  }
  return session.user.id
}

async function logAdminAction(userId: string, action: string, details: string) {
  await db.auditLog.create({
    data: {
      userId,
      action,
      details
    }
  })
}

// Added role parameter to support multi-admin
export async function createUserAccount(data: { email: string, passwordRaw: string, role: 'ADMIN' | 'JUDGE' | 'VOLUNTEER' }) {
  const adminId = await checkAdmin()
  
  const existing = await db.user.findUnique({ where: { email: data.email } })
  if (existing) {
    return { error: 'User with this email already exists' }
  }

  const passwordHash = await bcrypt.hash(data.passwordRaw, 10)
  
  await db.user.create({
    data: {
      email: data.email,
      passwordHash,
      role: data.role
    }
  })

  await logAdminAction(adminId, 'CREATE_ACCOUNT', `Created ${data.role} account: ${data.email}`)

  revalidatePath('/admin')
  return { success: true }
}

export async function assignJudgeToEvent(data: { userId: string, eventId: string }) {
  const adminId = await checkAdmin()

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

  const judge = await db.user.findUnique({ where: { id: data.userId } })
  const event = await db.event.findUnique({ where: { id: data.eventId } })
  const judgeName = judge?.email || data.userId
  const eventName = event?.name || data.eventId

  await logAdminAction(adminId, 'ASSIGN_JUDGE', `Assigned judge ${judgeName} to event ${eventName}`)

  revalidatePath('/admin')
  return { success: true }
}

export async function revokeJudgeAssignment(data: { userId: string, eventId: string }) {
  const adminId = await checkAdmin()

  await db.judgeAssignment.delete({
    where: {
      judgeId_eventId: {
        judgeId: data.userId,
        eventId: data.eventId
      }
    }
  })

  const judge = await db.user.findUnique({ where: { id: data.userId } })
  const event = await db.event.findUnique({ where: { id: data.eventId } })
  const judgeName = judge?.email || data.userId
  const eventName = event?.name || data.eventId

  await logAdminAction(adminId, 'REVOKE_JUDGE', `Revoked judge ${judgeName} from event ${eventName}`)

  revalidatePath('/admin')
  return { success: true }
}

export async function addScoreCriterion(data: { eventId: string, label: string, maxScore: number }) {
  const adminId = await checkAdmin()

  if (!data.label.trim()) {
    return { error: 'Criterion label is required' }
  }

  if (data.maxScore < 1 || data.maxScore > 100) {
    return { error: 'Max score must be between 1 and 100' }
  }

  await db.scoreCriterion.create({
    data: {
      eventId: data.eventId,
      label: data.label.trim(),
      maxScore: data.maxScore,
    }
  })

  await logAdminAction(adminId, 'ADD_CRITERION', `Added criterion "${data.label}" to event ${data.eventId}`)

  revalidatePath('/admin')
  return { success: true }
}

export async function deleteScoreCriterion(data: { criterionId: string }) {
  const adminId = await checkAdmin()

  await db.scoreCriterion.delete({
    where: { id: data.criterionId }
  })

  await logAdminAction(adminId, 'DELETE_CRITERION', `Deleted criterion ${data.criterionId}`)

  revalidatePath('/admin')
  return { success: true }
}

export async function deleteJudge(data: { userId: string }) {
  const adminId = await checkAdmin()

  // Prevent deleting admins just in case
  const user = await db.user.findUnique({ where: { id: data.userId } })
  if (!user || user.role === 'ADMIN') {
    return { error: 'Cannot delete an Admin account' }
  }

  await db.user.delete({
    where: { id: data.userId }
  })

  await logAdminAction(adminId, 'DELETE_ACCOUNT', `Deleted JUDGE account: ${user.email}`)

  revalidatePath('/admin')
  return { success: true }
}

export async function deleteTeam(data: { teamId: string }) {
  const adminId = await checkAdminOrVolunteer()
  const team = await db.team.findUnique({ where: { id: data.teamId }})
  
  if (!team) return { error: 'Team not found' }

  await db.team.delete({ where: { id: data.teamId } })
  
  await logAdminAction(adminId, 'DELETE_TEAM', `Deleted team: ${team.teamName} (${team.teamCode})`)
  
  await syncAllParticipantsToSheet()
  revalidatePath('/admin/teams')
  return { success: true }
}

export async function removeParticipant(data: { participantId: string }) {
  const adminId = await checkAdminOrVolunteer()
  const participant = await db.participant.findUnique({ where: { id: data.participantId }})
  
  await db.participant.delete({ where: { id: data.participantId } })
  
  if (participant) {
    await logAdminAction(adminId, 'REMOVE_PARTICIPANT', `Removed participant: ${participant.name} from team ${participant.teamId}`)
  }
  
  await syncAllParticipantsToSheet()
  revalidatePath('/admin/teams')
  return { success: true }
}

export async function addParticipant(data: { teamId: string, name: string, email: string, phone: string, collegeId: string, course: string, year: string, parentsName: string, parentsContactNumber: string }) {
  const adminId = await checkAdminOrVolunteer()

  // M-5: Validate participant fields
  const parsed = participantSchema.safeParse(data)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Invalid participant data' }
  }

  await db.participant.create({
    data: {
      teamId: data.teamId,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      collegeId: parsed.data.collegeId,
      course: parsed.data.course,
      year: parsed.data.year,
      parentsName: parsed.data.parentsName || '',
      parentsContactNumber: parsed.data.parentsContactNumber || '',
    }
  })
  
  await logAdminAction(adminId, 'ADD_PARTICIPANT', `Added participant ${data.name} to team ${data.teamId}`)
  
  await syncAllParticipantsToSheet()
  revalidatePath('/admin/teams')
  return { success: true }
}

export async function adminCreateTeam(data: { eventId: string, teamName: string, participants: any[] }) {
  const adminId = await checkAdminOrVolunteer()
  
  const event = await db.event.findUnique({ where: { id: data.eventId } })
  if (!event) return { error: 'Event not found' }

  // M-5: Validate each participant
  for (const p of data.participants) {
    const parsed = participantSchema.safeParse(p)
    if (!parsed.success) {
      return { error: `Participant data invalid: ${parsed.error.issues[0]?.message}` }
    }
  }

  const existingTeam = await db.team.findUnique({
    where: { eventId_teamName: { eventId: data.eventId, teamName: data.teamName } }
  })
  if (existingTeam) return { error: 'Team name already exists in this event' }

  // Generate team code
  const existingTeamsCount = await db.team.count({ where: { eventId: data.eventId } })
  const teamCode = `${event.code}-${String(existingTeamsCount + 1).padStart(3, '0')}`

  try {
    await db.team.create({
      data: {
        eventId: data.eventId,
        teamName: data.teamName,
        teamCode,
        participants: {
          create: data.participants
        }
      }
    })
  } catch (e: any) {
    // M-1: Race condition — teamCode collision under concurrent load
    if (e?.code === 'P2002') {
      return { error: 'A team was registered simultaneously. Please try again.' }
    }
    throw e
  }
  
  await logAdminAction(adminId, 'CREATE_TEAM', `Created team ${data.teamName} for event ${event.code}`)
  
  syncAllParticipantsToSheet().catch(console.error)
  revalidatePath('/admin/teams')
  return { success: true }
}

export async function updateTeamDetails(teamId: string, data: { teamName: string }) {
  const adminId = await checkAdminOrVolunteer()
  
  if (!data.teamName.trim()) {
    return { error: 'Team name cannot be empty' }
  }
  
  try {
    await db.team.update({
      where: { id: teamId },
      data: { teamName: data.teamName }
    })
    await logAdminAction(adminId, 'UPDATE_TEAM', `Updated team ${teamId} name to ${data.teamName}`)
    revalidatePath('/admin/teams')
    syncAllParticipantsToSheet().catch(console.error)
    return { success: true }
  } catch (error) {
    return { error: 'Failed to update team name' }
  }
}

export async function updateParticipantDetails(participantId: string, data: any) {
  const adminId = await checkAdminOrVolunteer()
  
  const parsed = participantSchema.safeParse(data)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Invalid participant data' }
  }
  
  try {
    await db.participant.update({
      where: { id: participantId },
      data: parsed.data
    })
    await logAdminAction(adminId, 'UPDATE_PARTICIPANT', `Updated participant ${participantId}`)
    revalidatePath('/admin/teams')
    syncAllParticipantsToSheet().catch(console.error)
    return { success: true }
  } catch (error) {
    return { error: 'Failed to update participant details' }
  }
}

export async function fetchEventLeaderboards() {
  await checkAdmin()
  const events = await db.event.findMany({
    include: {
      teams: {
        include: {
          scores: true
        }
      },
      judgeAssignments: true
    },
    orderBy: { time: 'asc' }
  })
  return events
}

export async function fetchEventParticipants() {
  await checkAdmin()
  const events = await db.event.findMany({
    include: {
      teams: {
        include: {
          participants: true
        }
      }
    },
    orderBy: { time: 'asc' }
  })
  return events
}
