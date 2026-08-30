'use client'

import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { submitRegistration } from './actions'

const participantSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email"),
  phone: z.string().min(10, "Valid phone number required"),
  collegeId: z.string().min(2, "College/University required"),
})

const registrationSchema = z.object({
  eventId: z.string().min(1, "Event is required"),
  teamName: z.string().min(2, "Team name is required"),
  participants: z.array(participantSchema).min(2, "At least 2 participants required").max(4, "Maximum 4 participants allowed"),
})

type FormValues = z.infer<typeof registrationSchema>

export default function RegisterForm({ events }: { events: any[] }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successCode, setSuccessCode] = useState<string | null>(null)

  const { register, control, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      eventId: events[0]?.id || "",
      teamName: "",
      participants: [
        { name: "", email: "", phone: "", collegeId: "" },
        { name: "", email: "", phone: "", collegeId: "" },
      ]
    }
  })

  const { fields, append, remove } = useFieldArray({
    name: "participants",
    control
  })

  const selectedEventId = watch("eventId")
  const selectedEvent = events.find(e => e.id === selectedEventId)
  
  const onSubmit = async (data: FormValues) => {
    setLoading(true)
    setError(null)
    const res = await submitRegistration(data)
    if (res.error) {
      setError(res.error)
    } else if (res.success && res.teamCode) {
      setSuccessCode(res.teamCode)
    }
    setLoading(false)
  }

  if (successCode) {
    return (
      <div className="border border-gold/40 bg-gold/10 p-8 text-center rounded-sm">
        <h2 className="text-2xl font-mono text-gold mb-4">Registration Successful</h2>
        <p className="text-muted font-mono text-sm mb-6">Your transmission has been logged. Save this team code for the event:</p>
        <div className="text-4xl font-mono text-white tracking-widest bg-background/80 py-4 border border-line">{successCode}</div>
        <p className="text-muted font-mono text-xs mt-6">Present this code to the judges at the venue.</p>
        <button onClick={() => window.location.href = '/'} className="mt-8 text-xs font-mono text-gold hover:text-white transition-colors">
          RETURN TO MISSION CONTROL ↗
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 font-mono text-sm relative z-10">
      {error && <div className="border border-red-500/50 bg-red-500/10 text-red-400 p-4 rounded-sm">{error}</div>}
      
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
                <option key={e.id} value={e.id}>{e.name} ({e.teamSizeMin}-{e.teamSizeMax} members)</option>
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
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-surface px-4 text-muted text-[10px] tracking-widest uppercase">
          Mission Personnel
        </div>
        
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-xl md:text-2xl text-foreground font-light tracking-wide">Participants <span className="text-gold">({fields.length})</span></h2>
          </div>
          {selectedEvent && fields.length < selectedEvent.teamSizeMax && (
            <button 
              type="button" 
              onClick={() => append({ name: "", email: "", phone: "", collegeId: "" })}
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
                {index >= (selectedEvent?.teamSizeMin || 2) && (
                  <button 
                    type="button" 
                    onClick={() => remove(index)}
                    className="text-[10px] tracking-widest text-red-400/70 hover:text-red-400 transition-colors"
                  >
                    [REMOVE]
                  </button>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <input {...register(`participants.${index}.name`)} placeholder="Full Name" className="w-full bg-background/50 border border-line p-3 text-foreground focus:border-gold focus:bg-background outline-none placeholder:text-muted/50 transition-colors" />
                <input {...register(`participants.${index}.email`)} type="email" placeholder="Email Address" className="w-full bg-background/50 border border-line p-3 text-foreground focus:border-gold focus:bg-background outline-none placeholder:text-muted/50 transition-colors" />
                <input {...register(`participants.${index}.phone`)} placeholder="Phone Number" className="w-full bg-background/50 border border-line p-3 text-foreground focus:border-gold focus:bg-background outline-none placeholder:text-muted/50 transition-colors" />
                <input {...register(`participants.${index}.collegeId`)} placeholder="College / University" className="w-full bg-background/50 border border-line p-3 text-foreground focus:border-gold focus:bg-background outline-none placeholder:text-muted/50 transition-colors" />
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
        className="w-full relative overflow-hidden group bg-gold/5 text-gold border border-gold p-5 text-xs tracking-[0.2em] uppercase hover:bg-gold hover:text-black transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-12"
      >
        <span className="relative z-10 font-bold">{loading ? 'TRANSMITTING...' : 'INITIATE REGISTRATION'}</span>
        <div className="absolute inset-0 h-full w-0 bg-gold group-hover:w-full transition-all duration-300 ease-out z-0" />
      </button>
    </form>
  )
}
