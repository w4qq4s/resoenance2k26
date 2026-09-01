'use server'

import { db } from '@/lib/db'
import { z } from 'zod'

const participantSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email"),
  phone: z.string().min(10, "Valid phone number required"),
  collegeId: z.string().min(2, "College/University required"),
  course: z.string().min(2, "Course/Stream required"),
  year: z.string().min(1, "Year required"),
})

const registrationSchema = z.object({
  eventId: z.string().min(1, "Event is required"),
  teamName: z.string().min(2, "Team name is required"),
  participants: z.array(participantSchema).min(1, "At least 1 participant required").max(5, "Maximum 5 participants allowed"),
  transactionId: z.string().min(1, "Transaction ID is required"),
  paymentScreenshot: z.string().min(1, "Payment screenshot is required")
})

export async function submitRegistration(formData: z.infer<typeof registrationSchema>) {
  try {
    const validatedData = registrationSchema.parse(formData)
    
    // Validate team size limits against event
    const event = await db.event.findUnique({ where: { id: validatedData.eventId } })
    if (!event) return { error: "Event not found" }
    
    if (validatedData.participants.length < event.teamSizeMin || validatedData.participants.length > event.teamSizeMax) {
      return { error: `Team size must be between ${event.teamSizeMin} and ${event.teamSizeMax} for this event.` }
    }

    // Check unique team name within event
    const existingTeam = await db.team.findUnique({
      where: {
        eventId_teamName: {
          eventId: validatedData.eventId,
          teamName: validatedData.teamName
        }
      }
    })

    if (existingTeam) {
      return { error: "Team name is already taken for this event." }
    }

    // Generate team code e.g. EVT-01-042
    const eventCode = event.code
    const count = await db.team.count({ where: { eventId: event.id } })
    const sequence = (count + 1).toString().padStart(3, '0')
    const teamCode = `${eventCode}-${sequence}`

    // Create Team and Participants
    const team = await db.team.create({
      data: {
        eventId: event.id,
        teamName: validatedData.teamName,
        teamCode,
        transactionId: validatedData.transactionId,
        paymentScreenshot: validatedData.paymentScreenshot,
        participants: {
          create: validatedData.participants
        }
      }
    })

    return { success: true, teamCode: team.teamCode }
  } catch (error: any) {
    console.error("Registration error:", error)
    return { error: "Failed to register team. Please try again or contact support if the issue persists." }
  }
}
