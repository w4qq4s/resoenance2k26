'use client'

import { useState, useEffect } from 'react'
import { getParticipants, toggleParticipantCheckIn } from './actions'

type Participant = {
  id: string
  name: string
  email: string
  phone: string
  collegeId: string
  checkedIn: boolean
  parentsName: string
  parentsContactNumber: string
  team: {
    teamName: string
    teamCode: string
    event: {
      name: string
    }
  }
}

export default function ClientDashboard() {
  const [query, setQuery] = useState('')
  const [participants, setParticipants] = useState<Participant[]>([])
  const [loading, setLoading] = useState(false)
  const [debouncedQuery, setDebouncedQuery] = useState('')

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query)
    }, 300)
    return () => clearTimeout(handler)
  }, [query])

  useEffect(() => {
    async function fetchParticipants() {
      setLoading(true)
      try {
        const data = await getParticipants(debouncedQuery)
        setParticipants(data as unknown as Participant[])
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    fetchParticipants()
  }, [debouncedQuery])

  const handleCheckIn = async (id: string, currentStatus: boolean) => {
    const original = [...participants]
    // Optimistic UI update
    setParticipants(pts => pts.map(p => p.id === id ? { ...p, checkedIn: !currentStatus } : p))
    
    const res = await toggleParticipantCheckIn(id, !currentStatus)
    if (res?.error) {
      // Revert if error
      setParticipants(original)
      alert(res.error)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-l-2 border-gold pl-6 mb-8">
        <div>
          <h1 className="text-3xl font-display text-foreground mb-2 uppercase">
            Participant <span className="text-gold">Check-In</span>
          </h1>
          <p className="text-muted font-mono text-sm tracking-wide">Search for participants to mark their attendance.</p>
        </div>
      </div>

      <div className="w-full max-w-xl relative">
        <input 
          type="text"
          placeholder="Search by name, team name, or team code..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-surface border border-line p-4 pl-12 text-foreground focus:border-gold outline-none transition-colors"
        />
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gold">🔍</span>
      </div>

      <div className="bg-surface border border-line overflow-x-auto">
        <table className="w-full text-left text-sm font-mono">
          <thead className="bg-background/50 border-b border-line text-xs tracking-widest text-gold uppercase">
            <tr>
              <th className="p-4 font-normal">Name</th>
              <th className="p-4 font-normal">Team</th>
              <th className="p-4 font-normal">Event</th>
              <th className="p-4 font-normal">Parent Info</th>
              <th className="p-4 font-normal text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/50">
            {loading && participants.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-muted">Loading...</td>
              </tr>
            ) : participants.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-muted">No participants found.</td>
              </tr>
            ) : (
              participants.map(p => (
                <tr key={p.id} className="hover:bg-background/30 transition-colors">
                  <td className="p-4">
                    <div className="font-bold">{p.name}</div>
                    <div className="text-xs text-muted">{p.email} | {p.phone}</div>
                    <div className="text-[10px] text-muted">{p.collegeId}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-bold">{p.team.teamName}</div>
                    <div className="text-xs text-muted font-mono text-gold/70">{p.team.teamCode}</div>
                  </td>
                  <td className="p-4 text-xs text-muted">{p.team.event.name}</td>
                  <td className="p-4 text-xs">
                    <div className="text-muted">{p.parentsName || 'N/A'}</div>
                    <div className="text-muted">{p.parentsContactNumber || 'N/A'}</div>
                  </td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => handleCheckIn(p.id, p.checkedIn)}
                      className={`px-4 py-2 text-[10px] tracking-widest uppercase border transition-colors ${
                        p.checkedIn 
                        ? 'border-gold bg-gold/10 text-gold hover:bg-gold/20' 
                        : 'border-line text-muted hover:border-gold hover:text-gold'
                      }`}
                    >
                      {p.checkedIn ? 'CHECKED IN' : 'CHECK IN'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
