'use server'

import { db } from '@/lib/db'
import { z } from 'zod'
import { headers } from 'next/headers'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { syncAllParticipantsToSheet } from '@/lib/sheets'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

const redisUrl = process.env.UPSTASH_REDIS_REST_URL
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN

let redis: Redis | null = null
let registerRatelimit: Ratelimit | null = null

if (redisUrl && redisToken) {
  redis = new Redis({ url: redisUrl, token: redisToken })
  registerRatelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1 h'),
  })
}

const participantSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email"),
  phone: z.string().min(10, "Valid phone number required"),
  collegeId: z.string().min(2, "College/University required"),
  course: z.string().min(2, "Course/Stream required"),
  year: z.string().min(1, "Year required"),
  parentsName: z.string().optional(),
  parentsContactNumber: z.string().optional(),
})

const registrationSchema = z.object({
  eventId: z.string().min(1, "Event is required"),
  teamName: z.string().min(2, "Team name is required"),
  participants: z.array(participantSchema).min(1, "At least 1 participant required").max(5, "Maximum 5 participants allowed")
})

export async function submitRegistration(formData: z.infer<typeof registrationSchema>) {
  const session = await getServerSession(authOptions)
  const isVolunteerOrAdmin = session?.user?.role === 'VOLUNTEER' || session?.user?.role === 'ADMIN'

  if (registerRatelimit && !isVolunteerOrAdmin) {
    const headersList = await headers()
    const ip = headersList.get('x-forwarded-for') ?? '127.0.0.1'
    const { success } = await registerRatelimit.limit(`register_${ip}`)
    if (!success) {
      return { error: 'You are being rate limited, please try sometime later.' }
    }
  }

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

    // Ensure participants are not already registered in any event
    const participantEmails = validatedData.participants.map(p => p.email)
    const participantPhones = validatedData.participants.map(p => p.phone)

    const existingParticipants = await db.participant.findMany({
      where: {
        OR: [
          { email: { in: participantEmails } },
          { phone: { in: participantPhones } }
        ]
      }
    })

    if (existingParticipants.length > 0) {
      const duplicateNames = Array.from(new Set(existingParticipants.map(ep => ep.name))).join(', ')
      return { error: `The following members are already registered in an event: ${duplicateNames}. A person can only participate in one event.` }
    }

    // Generate team code e.g. EVT-01-042 and create Team
    let team;
    let retries = 3;

    while (retries > 0) {
      try {
        // Find ALL teams for this event and extract the highest sequence number
        const existingTeams = await db.team.findMany({
          where: { eventId: event.id },
          select: { teamCode: true }
        });

        let maxSeq = 0;
        for (const t of existingTeams) {
          const parts = t.teamCode.split('-');
          const seq = parseInt(parts[parts.length - 1] || '0', 10);
          if (!isNaN(seq) && seq > maxSeq) {
            maxSeq = seq;
          }
        }

        const sequence = (maxSeq + 1).toString().padStart(3, '0');
        const teamCode = `${event.code}-${sequence}`;

        team = await db.team.create({
          data: {
            eventId: event.id,
            teamName: validatedData.teamName,
            teamCode,
            participants: {
              create: validatedData.participants
            }
          }
        });
        
        break; // Successfully created, exit loop
      } catch (e: any) {
        if (e?.code === 'P2002') {
          // Identify which unique constraint was violated
          const target = e?.meta?.target;
          const targetStr = Array.isArray(target) ? target.join(',') : String(target || '');

          // If it's the teamName constraint, no amount of retries will help
          if (targetStr.includes('teamName') || targetStr.includes('eventId_teamName')) {
            return { error: 'Team name is already taken for this event. Please choose a different name.' };
          }

          // If it's the teamCode constraint, retry with a fresh sequence
          if (retries > 1) {
            retries--;
            await new Promise(res => setTimeout(res, Math.random() * 50 + 50));
            continue;
          }

          return { error: 'Registration failed due to a temporary issue. Please try submitting again.' };
        }
        throw e;
      }
    }

    if (!team) {
      throw new Error("Failed to create team after retries");
    }

    // Await the Google Sheets sync so Vercel doesn't kill the background task
    await syncAllParticipantsToSheet()

    // Trigger automated emails via Apps Script Webhook
    if (process.env.GOOGLE_APPS_SCRIPT_URL) {
      try {
        await fetch(process.env.GOOGLE_APPS_SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventName: event.name,
            teamName: validatedData.teamName,
            teamCode: team.teamCode,
            participants: validatedData.participants
          })
        });
      } catch (err) {
        console.error("Failed to trigger email webhook:", err);
      }
    }

    return { success: true, teamCode: team.teamCode }
  } catch (error: any) {
    console.error("Registration error:", error)
    return { error: "Failed to register team. Please try again or contact support if the issue persists." }
  }
}
