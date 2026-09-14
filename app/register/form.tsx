'use client'

import { useEffect, useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { submitRegistration } from './actions'
import Image from 'next/image'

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

type FormValues = z.infer<typeof registrationSchema>

const emptyParticipant = () => ({ name: "", email: "", phone: "", collegeId: "", course: "", year: "", parentsName: "", parentsContactNumber: "" })

export default function RegisterForm({ events, onSuccess }: { events: any[], onSuccess?: () => void }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successCode, setSuccessCode] = useState<string | null>(null)

  const { register, control, handleSubmit, watch, setValue, getValues, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      eventId: events[0]?.id || "",
      teamName: "",
      participants: Array.from({ length: events[0]?.teamSizeMin || 1 }, () => emptyParticipant())
    }
  })

  const { fields, append, remove, replace } = useFieldArray({
    name: "participants",
    control
  })

  const selectedEventId = watch("eventId")
  const currentTeamName = watch("teamName")
  const selectedEvent = events.find(e => e.id === selectedEventId)
  const minMembers = selectedEvent?.teamSizeMin ?? 1
  const maxMembers = selectedEvent?.teamSizeMax ?? 5
  const isLocked = minMembers === maxMembers

  // When the event changes, enforce the new event's team size constraints
  useEffect(() => {
    if (!selectedEvent) return

    const currentCount = fields.length

    if (currentCount < selectedEvent.teamSizeMin) {
      // Need to add more participants to meet minimum
      const newParticipants = Array.from({ length: selectedEvent.teamSizeMin }, () => emptyParticipant())
      replace(newParticipants)
    } else if (currentCount > selectedEvent.teamSizeMax) {
      // Need to trim excess participants
      const newParticipants = Array.from({ length: selectedEvent.teamSizeMax }, () => emptyParticipant())
      replace(newParticipants)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEventId])
  

  const onSubmit = async (data: FormValues) => {
    setLoading(true)
    setError(null)
    const res = await submitRegistration(data)
    if (res.error) {
      setError(res.error)
    } else if (res.success && res.teamCode) {
      setSuccessCode(res.teamCode)
      // Call onSuccess to allow modal to close or parent component to refresh
      if (onSuccess) onSuccess()
    }
    setLoading(false)
  }

  if (successCode) {
    return (
      <div className="border border-gold/40 bg-gold/10 p-8 text-center rounded-sm">
        <h2 className="text-2xl font-display text-gold mb-4">Registration Successful</h2>
        <p className="text-muted font-mono text-sm mb-6">Your transmission has been logged. Save this team code for the event:</p>
        <div className="text-4xl font-mono text-white tracking-widest bg-background/80 py-4 border border-line">{successCode}</div>
        <p className="text-muted font-mono text-xs mt-6 mb-2">Present this code to the judges at the venue.</p>
        <p className="text-gold font-mono text-xs mb-2">Please check your email for the confirmation details (check your spam folder just in case!).</p>
        <button onClick={() => window.location.href = '/'} className="mt-8 text-xs font-mono text-gold hover:text-white transition-colors">
          RETURN TO MISSION CONTROL ↗
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 font-mono text-sm relative z-10">
      {error && (
        <div className="border border-red-500/50 bg-red-500/10 text-red-400 p-4 rounded-sm space-y-2">
          <p>{error}</p>
          <p className="text-red-400/70 text-xs">If you are unable to register online, come to the event tomorrow and get yourself registered on-site.</p>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <label className="text-gold text-[10px] tracking-widest uppercase flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-gold inline-block" /> Select Event
          </label>
          <div className="relative">
            <select 
              {...register("eventId")} 
              className="w-full bg-background/50 border border-line p-4 text-foreground focus:border-gold outline-none transition-colors appearance-none"
            >
              {events.map(e => (
                <option key={e.id} value={e.id}>{e.name} ({e.teamSizeMin === e.teamSizeMax ? `${e.teamSizeMin} members` : `${e.teamSizeMin}-${e.teamSizeMax} members`})</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-gold">▼</div>
          </div>
          {errors.eventId && <p className="text-red-400 text-[10px] uppercase tracking-widest">{errors.eventId.message}</p>}
        </div>

        <div className="space-y-3">
          <label className="text-gold text-[10px] tracking-widest uppercase flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-gold inline-block" /> Team Name
          </label>
          <input 
            {...register("teamName")} 
            className="w-full bg-background/50 border border-line p-4 text-foreground focus:border-gold focus:bg-background outline-none transition-all placeholder:text-muted/50"
            placeholder="e.g. Cyberdyne Systems"
          />
          {errors.teamName && <p className="text-red-400 text-[10px] uppercase tracking-widest">{errors.teamName.message}</p>}
        </div>
      </div>

      <div className="pt-10 mt-10 border-t border-line relative">
        <div className="absolute top-0 left-0 w-full flex justify-center items-start pointer-events-none" style={{ marginTop: '-0.45rem' }}>
          <div className="bg-surface px-4 text-muted text-[10px] tracking-widest uppercase">
            Mission Personnel
          </div>
        </div>
        
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-xl md:text-2xl text-foreground font-light tracking-wide">Participants <span className="text-gold">({fields.length})</span></h2>
            {isLocked && (
              <p className="text-[10px] text-gold/70 tracking-widest uppercase mt-1">
                LOCKED — THIS EVENT REQUIRES EXACTLY {minMembers} {minMembers === 1 ? 'MEMBER' : 'MEMBERS'}
              </p>
            )}
          </div>
          {!isLocked && fields.length < maxMembers && (
            <button 
              type="button" 
              onClick={() => append(emptyParticipant())}
              className="text-[10px] tracking-widest border border-line px-4 py-2 hover:border-gold hover:text-gold transition-colors flex items-center gap-2"
            >
              <span className="text-gold">+</span> ADD MEMBER
            </button>
          )}
        </div>

        <div className="space-y-8">
          {fields.map((field, index) => (
            <div key={field.id} className="p-6 border border-line bg-background/30 relative group hover:border-line/80 transition-colors">
              <div className="absolute top-0 left-0 w-1 h-full bg-line group-hover:bg-gold/30 transition-colors" />
              
              <div className="flex justify-between items-center mb-6">
                <h4 className="text-muted text-[10px] tracking-widest flex items-center gap-2">
                  <span className="text-gold">0{index + 1}</span> // MEMBER {index === 0 && "(LEADER)"}
                </h4>
                {!isLocked && index >= minMembers && (
                  <button 
                    type="button" 
                    onClick={() => remove(index)}
                    className="text-[10px] tracking-widest text-red-400/70 hover:text-red-400 transition-colors"
                  >
                    [REMOVE]
                  </button>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <input {...register(`participants.${index}.name`)} placeholder="Full Name" className="w-full bg-background/50 border border-line p-3 text-foreground focus:border-gold focus:bg-background outline-none placeholder:text-muted/50 transition-colors" />
                <input {...register(`participants.${index}.email`)} type="email" placeholder="Email Address" className="w-full bg-background/50 border border-line p-3 text-foreground focus:border-gold focus:bg-background outline-none placeholder:text-muted/50 transition-colors" />
                <input {...register(`participants.${index}.phone`)} placeholder="Phone Number" className="w-full bg-background/50 border border-line p-3 text-foreground focus:border-gold focus:bg-background outline-none placeholder:text-muted/50 transition-colors" />
                <input {...register(`participants.${index}.collegeId`)} placeholder="College / University" className="w-full bg-background/50 border border-line p-3 text-foreground focus:border-gold focus:bg-background outline-none placeholder:text-muted/50 transition-colors" />
                <input {...register(`participants.${index}.course`)} placeholder="Course / Stream (e.g. CS)" className="w-full bg-background/50 border border-line p-3 text-foreground focus:border-gold focus:bg-background outline-none placeholder:text-muted/50 transition-colors" />
                <input {...register(`participants.${index}.year`)} placeholder="Year (e.g. 1st Year)" className="w-full bg-background/50 border border-line p-3 text-foreground focus:border-gold focus:bg-background outline-none placeholder:text-muted/50 transition-colors" />
                <input {...register(`participants.${index}.parentsName`)} placeholder="Parent's Name (Optional)" className="w-full bg-background/50 border border-line p-3 text-foreground focus:border-gold focus:bg-background outline-none placeholder:text-muted/50 transition-colors md:col-span-1" />
                <input {...register(`participants.${index}.parentsContactNumber`)} placeholder="Parent's Contact Number (Optional)" className="w-full bg-background/50 border border-line p-3 text-foreground focus:border-gold focus:bg-background outline-none placeholder:text-muted/50 transition-colors md:col-span-2" />
              </div>
              {errors.participants?.[index] && (
                <div className="text-red-400 text-[10px] tracking-widest uppercase mt-4 border border-red-500/20 bg-red-500/5 p-2">Error: Please fill all fields correctly.</div>
              )}
            </div>
          ))}
        </div>
        {errors.participants && <p className="text-red-400 text-xs mt-4">{errors.participants.message}</p>}
      </div>



      <button 
        type="submit" 
        disabled={loading}
        className="w-full relative overflow-hidden group bg-gold/5 text-gold border border-gold p-5 text-xs tracking-[0.2em] uppercase transition-all duration-300 hover:shadow-[0_0_20px_rgba(230,164,94,0.3)] disabled:opacity-50 disabled:cursor-not-allowed mt-12 hover:scale-[1.01]"
      >
        <span className="relative z-10 font-bold flex items-center justify-center gap-3 group-hover:text-black transition-colors duration-300">
          {loading ? 'TRANSMITTING...' : 'INITIATE REGISTRATION'}
          {!loading && <span className="transform group-hover:translate-x-2 group-hover:scale-110 transition-all duration-300">↗</span>}
        </span>
        <div className="absolute top-0 left-0 h-full w-0 bg-gold group-hover:w-full transition-all duration-500 ease-out z-0" />
      </button>
    </form>
  )
}
