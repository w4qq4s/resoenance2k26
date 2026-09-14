'use client'

import { useState, useMemo, useDeferredValue } from 'react'
import { useRouter } from 'next/navigation'
import { deleteTeam, removeParticipant, addParticipant, adminCreateTeam, updateTeamDetails, updateParticipantDetails } from '@/app/admin/actions'

type Participant = { id: string, name: string, email: string, phone: string, collegeId: string, course: string, year: string, parentsName: string, parentsContactNumber: string }
type Team = { id: string, teamCode: string, teamName: string, participants: Participant[] }
type Event = { id: string, code: string, name: string, teamSizeMin: number, teamSizeMax: number, teams: Team[] }

export default function TeamManager({ events }: { events: Event[] }) {
  const [loading, setLoading] = useState<string | boolean>(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const deferredSearchQuery = useDeferredValue(searchQuery)
  const router = useRouter()
  
  // State for adding a participant
  const [addingToTeam, setAddingToTeam] = useState<string | null>(null)
  const [newPart, setNewPart] = useState({ name: '', email: '', phone: '', collegeId: '', course: '', year: '', parentsName: '', parentsContactNumber: '' })

  // State for creating a team
  const [creatingTeamFor, setCreatingTeamFor] = useState<string | null>(null)
  const [newTeam, setNewTeam] = useState({ teamName: '', participants: [] as any[] })

  // State for editing
  const [editingTeam, setEditingTeam] = useState<string | null>(null)
  const [editTeamName, setEditTeamName] = useState('')
  const [editingPart, setEditingPart] = useState<string | null>(null)
  const [editPartData, setEditPartData] = useState<any>({})

  const handleDeleteTeam = async (teamId: string) => {
    if (!confirm('Delete this entire team permanently?')) return
    setLoading(teamId)
    const res = await deleteTeam({ teamId })
    if (res?.error) setError(res.error)
    else {
      setSuccess('Team successfully deleted.')
      setTimeout(() => setSuccess(''), 4000)
      router.refresh()
    }
    setLoading(false)
  }

  const handleRemoveParticipant = async (participantId: string, teamId: string) => {
    if (!confirm('Remove this member from the team?')) return
    setLoading(`part-${participantId}`)
    const res = await removeParticipant({ participantId }) as { success?: boolean; error?: string }
    if (res?.error) setError(res.error)
    else {
      setSuccess('Participant successfully removed.')
      setTimeout(() => setSuccess(''), 4000)
      router.refresh()
    }
    setLoading(false)
  }

  const handleAddParticipant = async (e: React.FormEvent, teamId: string) => {
    e.preventDefault()
    setLoading(`add-${teamId}`)
    const res = await addParticipant({ teamId, ...newPart })
    if (res?.error) setError(res.error)
    else {
      setAddingToTeam(null)
      setNewPart({ name: '', email: '', phone: '', collegeId: '', course: '', year: '', parentsName: '', parentsContactNumber: '' })
      setSuccess('Participant added successfully.')
      setTimeout(() => setSuccess(''), 4000)
      router.refresh()
    }
    setLoading(false)
  }

  const initCreateTeam = (event: Event) => {
    setCreatingTeamFor(event.id)
    const initialParts = Array.from({ length: event.teamSizeMin }).map(() => ({
      name: '', email: '', phone: '', collegeId: '', course: '', year: '', parentsName: '', parentsContactNumber: ''
    }))
    setNewTeam({ teamName: '', participants: initialParts })
  }

  const handleCreateTeamSubmit = async (e: React.FormEvent, eventId: string) => {
    e.preventDefault()
    setLoading(`create-${eventId}`)
    const res = await adminCreateTeam({ eventId, teamName: newTeam.teamName, participants: newTeam.participants })
    if (res?.error) setError(res.error)
    else {
      setCreatingTeamFor(null)
      router.refresh()
    }
    setLoading(false)
  }

  const handleUpdateTeam = async (e: React.FormEvent, teamId: string) => {
    e.preventDefault()
    setLoading(`editTeam-${teamId}`)
    const res = await updateTeamDetails(teamId, { teamName: editTeamName })
    if (res?.error) setError(res.error)
    else {
      setEditingTeam(null)
      router.refresh()
    }
    setLoading(false)
  }

  const handleUpdateParticipant = async (e: React.FormEvent, participantId: string) => {
    e.preventDefault()
    setLoading(`editPart-${participantId}`)
    const res = await updateParticipantDetails(participantId, editPartData)
    if (res?.error) setError(res.error)
    else {
      setEditingPart(null)
      router.refresh()
    }
    setLoading(false)
  }

  const filteredEvents = useMemo(() => {
    const query = deferredSearchQuery.toLowerCase().trim()
    if (!query) return events

    return events.map(event => {
      const filteredTeams = event.teams.filter(team => {
        const matchTeamName = team.teamName.toLowerCase().includes(query)
        const matchTeamCode = team.teamCode.toLowerCase().includes(query)
        const matchParticipant = team.participants.some(p => 
          p.name.toLowerCase().includes(query) ||
          p.email.toLowerCase().includes(query) ||
          p.phone.includes(query) ||
          p.collegeId.toLowerCase().includes(query)
        )
        return matchTeamName || matchTeamCode || matchParticipant
      })

      return { ...event, teams: filteredTeams }
    }).filter(event => event.teams.length > 0)
  }, [events, deferredSearchQuery])

  return (
    <div className="space-y-12">
      {error && (
        <div className="text-red-400 bg-red-400/10 border border-red-400/20 p-4 mb-4 text-xs font-mono uppercase tracking-widest flex justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')} className="hover:text-red-300">✕</button>
        </div>
      )}
      {success && (
        <div className="text-green-400 bg-green-400/10 border border-green-400/20 p-4 mb-4 text-xs font-mono uppercase tracking-widest flex justify-between shadow-lg">
          <span>{success}</span>
          <button onClick={() => setSuccess('')} className="hover:text-green-300">✕</button>
        </div>
      )}

      <div className="mb-8">
        <input 
          type="text" 
          placeholder="Search by team name, code, or participant..." 
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full bg-surface border border-line p-4 text-foreground focus:border-gold outline-none font-mono text-sm tracking-widest uppercase placeholder:text-muted/50"
        />
      </div>

      {filteredEvents.map(event => (
        <section key={event.id} className="border border-line bg-surface/80 p-6 shadow-2xl">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-line">
            <h2 className="text-xl text-gold tracking-widest uppercase break-all">
              {event.code} // {event.name}
            </h2>
            <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
              <span className="text-xs text-muted tracking-widest uppercase">{event.teams.length} Teams</span>
              <button 
                onClick={() => creatingTeamFor === event.id ? setCreatingTeamFor(null) : initCreateTeam(event)}
                className="text-[10px] bg-gold/10 text-gold border border-gold px-3 py-1 hover:bg-gold hover:text-black transition-colors tracking-widest uppercase"
              >
                {creatingTeamFor === event.id ? 'CANCEL' : '+ NEW TEAM'}
              </button>
            </div>
          </div>
          
          {/* Create Team Form */}
          {creatingTeamFor === event.id && (
            <div className="mb-8 border border-gold/30 bg-gold/5 p-4">
              <h3 className="text-sm text-gold tracking-widest uppercase mb-4">Create New Team for {event.code}</h3>
              <form onSubmit={(e) => handleCreateTeamSubmit(e, event.id)} className="space-y-4">
                <div>
                  <label className="text-[10px] text-muted tracking-widest uppercase mb-1 block">Team Name</label>
                  <input required placeholder="E.g. The Innovators" value={newTeam.teamName} onChange={e => setNewTeam({...newTeam, teamName: e.target.value})} className="w-full bg-surface border border-line p-2 text-foreground focus:border-gold outline-none font-mono text-xs" />
                </div>
                
                <div className="space-y-4">
                  <label className="text-[10px] text-muted tracking-widest uppercase block">Participants (Min: {event.teamSizeMin}, Max: {event.teamSizeMax})</label>
                  {newTeam.participants.map((p, idx) => (
                    <div key={idx} className="bg-background border border-line/50 p-3">
                      <div className="text-[10px] text-gold tracking-widest uppercase mb-2">Member {idx + 1}</div>
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2 text-xs font-mono">
                        <input required placeholder="Name" value={p.name} onChange={e => { const parts = [...newTeam.participants]; parts[idx].name = e.target.value; setNewTeam({...newTeam, participants: parts}) }} className="bg-surface border border-line p-2 text-foreground focus:border-gold outline-none" />
                        <input required placeholder="Email" type="email" value={p.email} onChange={e => { const parts = [...newTeam.participants]; parts[idx].email = e.target.value; setNewTeam({...newTeam, participants: parts}) }} className="bg-surface border border-line p-2 text-foreground focus:border-gold outline-none" />
                        <input required placeholder="Phone" value={p.phone} onChange={e => { const parts = [...newTeam.participants]; parts[idx].phone = e.target.value; setNewTeam({...newTeam, participants: parts}) }} className="bg-surface border border-line p-2 text-foreground focus:border-gold outline-none" />
                        <input required placeholder="College ID" value={p.collegeId} onChange={e => { const parts = [...newTeam.participants]; parts[idx].collegeId = e.target.value; setNewTeam({...newTeam, participants: parts}) }} className="bg-surface border border-line p-2 text-foreground focus:border-gold outline-none" />
                        <input required placeholder="Course/Stream" value={p.course} onChange={e => { const parts = [...newTeam.participants]; parts[idx].course = e.target.value; setNewTeam({...newTeam, participants: parts}) }} className="bg-surface border border-line p-2 text-foreground focus:border-gold outline-none" />
                        <input required placeholder="Year" value={p.year} onChange={e => { const parts = [...newTeam.participants]; parts[idx].year = e.target.value; setNewTeam({...newTeam, participants: parts}) }} className="bg-surface border border-line p-2 text-foreground focus:border-gold outline-none" />
                        <input placeholder="Parent's Name" value={p.parentsName} onChange={e => { const parts = [...newTeam.participants]; parts[idx].parentsName = e.target.value; setNewTeam({...newTeam, participants: parts}) }} className="bg-surface border border-line p-2 text-foreground focus:border-gold outline-none md:col-span-1" />
                        <input placeholder="Parent's Contact" value={p.parentsContactNumber} onChange={e => { const parts = [...newTeam.participants]; parts[idx].parentsContactNumber = e.target.value; setNewTeam({...newTeam, participants: parts}) }} className="bg-surface border border-line p-2 text-foreground focus:border-gold outline-none md:col-span-2" />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  {newTeam.participants.length < event.teamSizeMax && (
                    <button type="button" onClick={() => setNewTeam({...newTeam, participants: [...newTeam.participants, { name: '', email: '', phone: '', collegeId: '', course: '', year: '', parentsName: '', parentsContactNumber: '' }]})} className="text-[10px] bg-line/10 text-muted border border-line px-4 py-2 hover:text-foreground tracking-widest uppercase transition-colors w-full sm:w-auto">
                      + Add Member
                    </button>
                  )}
                  {newTeam.participants.length > event.teamSizeMin && (
                    <button type="button" onClick={() => setNewTeam({...newTeam, participants: newTeam.participants.slice(0, -1)})} className="text-[10px] text-red-400 border border-red-400/30 px-4 py-2 hover:bg-red-400/10 tracking-widest uppercase transition-colors w-full sm:w-auto">
                      - Remove
                    </button>
                  )}
                  <div className="hidden sm:block flex-1"></div>
                  <button type="submit" disabled={loading === `create-${event.id}`} className="text-[10px] bg-gold text-black px-6 py-2 tracking-widest uppercase font-bold hover:bg-white transition-colors w-full sm:w-auto mt-2 sm:mt-0">
                    {loading === `create-${event.id}` ? 'CREATING...' : 'CREATE TEAM'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {event.teams.length === 0 ? (
            <p className="text-xs text-muted font-mono p-4 bg-background/50 border border-line border-dashed uppercase tracking-widest">No teams registered for this event yet.</p>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {event.teams.map(team => (
                <div key={team.id} className="border border-line bg-background p-4 relative group flex flex-col transition-all">
                  <div className="absolute top-0 left-0 w-1 h-full bg-line group-hover:bg-gold/50 transition-colors" />
                  
                  {/* Team Header */}
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                    <div className="w-full sm:w-auto">
                      {editingTeam === team.id ? (
                        <form onSubmit={e => handleUpdateTeam(e, team.id)} className="flex items-center gap-2 mb-1 w-full">
                          <input required value={editTeamName} onChange={e => setEditTeamName(e.target.value)} className="bg-surface border border-line p-1 text-xs text-foreground focus:border-gold outline-none w-full sm:w-auto" />
                          <button type="submit" disabled={loading === `editTeam-${team.id}`} className="text-[10px] text-gold border border-gold/30 px-2 py-1 hover:bg-gold/10">SAVE</button>
                          <button type="button" onClick={() => setEditingTeam(null)} className="text-[10px] text-muted border border-line px-2 py-1 hover:text-foreground">CANCEL</button>
                        </form>
                      ) : (
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-foreground tracking-widest uppercase text-sm font-bold break-all">{team.teamName}</h3>
                          <button onClick={() => { setEditingTeam(team.id); setEditTeamName(team.teamName) }} className="text-[10px] text-muted hover:text-gold uppercase tracking-widest">Edit</button>
                        </div>
                      )}
                      <div className="flex items-center gap-4 mt-1 text-[10px] tracking-widest">
                        <p className="text-muted">CODE: <span className="text-gold">{team.teamCode}</span></p>

                      </div>
                    </div>
                    <div className="flex items-center justify-between w-full sm:w-auto gap-2 border-t border-line sm:border-0 pt-2 sm:pt-0 mt-2 sm:mt-0">
                      <span className="text-[10px] text-muted tracking-widest bg-surface px-2 py-1 border border-line uppercase">
                        {team.participants.length} / {event.teamSizeMax} Mbrs
                      </span>
                      <button 
                        onClick={() => handleDeleteTeam(team.id)}
                        disabled={loading === team.id}
                        className="text-[10px] text-red-400 border border-red-400/30 px-2 py-1 hover:bg-red-400/10 transition-colors"
                      >
                        {loading === team.id ? '...' : 'DEL'}
                      </button>
                    </div>
                  </div>
                  
                  <div className="space-y-2 border-t border-line/50 pt-4 mt-auto">
                    {team.participants.map(p => (
                      <div key={p.id} className="bg-surface/50 border border-line/50 p-3 text-xs font-mono">
                        {editingPart === p.id ? (
                          <form onSubmit={e => handleUpdateParticipant(e, p.id)} className="space-y-2">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                              <input required placeholder="Name" value={editPartData.name} onChange={e=>setEditPartData({...editPartData, name: e.target.value})} className="bg-surface border border-line p-1" />
                              <input required placeholder="Email" type="email" value={editPartData.email} onChange={e=>setEditPartData({...editPartData, email: e.target.value})} className="bg-surface border border-line p-1" />
                              <input required placeholder="Phone" value={editPartData.phone} onChange={e=>setEditPartData({...editPartData, phone: e.target.value})} className="bg-surface border border-line p-1" />
                              <input required placeholder="College ID" value={editPartData.collegeId} onChange={e=>setEditPartData({...editPartData, collegeId: e.target.value})} className="bg-surface border border-line p-1" />
                              <input required placeholder="Course" value={editPartData.course} onChange={e=>setEditPartData({...editPartData, course: e.target.value})} className="bg-surface border border-line p-1" />
                              <input required placeholder="Year" value={editPartData.year} onChange={e=>setEditPartData({...editPartData, year: e.target.value})} className="bg-surface border border-line p-1" />
                              <input placeholder="Parent Name" value={editPartData.parentsName} onChange={e=>setEditPartData({...editPartData, parentsName: e.target.value})} className="bg-surface border border-line p-1 lg:col-span-1" />
                              <input placeholder="Parent Contact" value={editPartData.parentsContactNumber} onChange={e=>setEditPartData({...editPartData, parentsContactNumber: e.target.value})} className="bg-surface border border-line p-1 lg:col-span-2" />
                            </div>
                            <div className="flex gap-2">
                              <button type="submit" disabled={loading === `editPart-${p.id}`} className="text-[10px] text-gold border border-gold/30 px-3 py-1 hover:bg-gold/10">SAVE</button>
                              <button type="button" onClick={() => setEditingPart(null)} className="text-[10px] text-muted border border-line px-3 py-1 hover:text-foreground">CANCEL</button>
                            </div>
                          </form>
                        ) : (
                          <>
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-foreground font-bold tracking-widest uppercase">{p.name}</span>
                                <button onClick={() => { setEditingPart(p.id); setEditPartData(p) }} className="text-[10px] text-muted hover:text-gold uppercase tracking-widest">Edit</button>
                              </div>
                              <button 
                                onClick={() => handleRemoveParticipant(p.id, team.id)}
                                disabled={loading === `part-${p.id}`}
                                className="text-[10px] text-red-400/50 hover:text-red-400 uppercase tracking-widest transition-colors"
                              >
                                Remove
                              </button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] text-muted tracking-wider break-all">
                              <p>ID: <span className="text-gold/80">{p.collegeId}</span></p>
                              <p>PH: <span className="text-foreground/80">{p.phone}</span></p>
                              <p className="sm:col-span-2">EM: <span className="text-foreground/80 lowercase">{p.email}</span></p>
                              <p>STREAM: <span className="text-foreground/80">{p.course}</span></p>
                              <p>YEAR: <span className="text-foreground/80">{p.year}</span></p>
                              <p>PRNT NAME: <span className="text-foreground/80">{p.parentsName}</span></p>
                              <p>PRNT PH: <span className="text-foreground/80">{p.parentsContactNumber}</span></p>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Add Participant Block */}
                  {addingToTeam === team.id ? (
                    <form onSubmit={(e) => handleAddParticipant(e, team.id)} className="mt-4 pt-4 border-t border-line border-dashed space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                        <input required placeholder="Name" value={newPart.name} onChange={e=>setNewPart({...newPart, name: e.target.value})} className="bg-surface border border-line p-2 text-foreground focus:border-gold outline-none" />
                        <input required placeholder="Email" type="email" value={newPart.email} onChange={e=>setNewPart({...newPart, email: e.target.value})} className="bg-surface border border-line p-2 text-foreground focus:border-gold outline-none" />
                        <input required placeholder="Phone" value={newPart.phone} onChange={e=>setNewPart({...newPart, phone: e.target.value})} className="bg-surface border border-line p-2 text-foreground focus:border-gold outline-none" />
                        <input required placeholder="College ID" value={newPart.collegeId} onChange={e=>setNewPart({...newPart, collegeId: e.target.value})} className="bg-surface border border-line p-2 text-foreground focus:border-gold outline-none" />
                        <input required placeholder="Course/Stream" value={newPart.course} onChange={e=>setNewPart({...newPart, course: e.target.value})} className="bg-surface border border-line p-2 text-foreground focus:border-gold outline-none" />
                        <input required placeholder="Year" value={newPart.year} onChange={e=>setNewPart({...newPart, year: e.target.value})} className="bg-surface border border-line p-2 text-foreground focus:border-gold outline-none" />
                        <input placeholder="Parent's Name" value={newPart.parentsName} onChange={e=>setNewPart({...newPart, parentsName: e.target.value})} className="bg-surface border border-line p-2 text-foreground focus:border-gold outline-none md:col-span-1" />
                        <input placeholder="Parent's Contact" value={newPart.parentsContactNumber} onChange={e=>setNewPart({...newPart, parentsContactNumber: e.target.value})} className="bg-surface border border-line p-2 text-foreground focus:border-gold outline-none md:col-span-2" />
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <button type="submit" disabled={loading === `add-${team.id}`} className="flex-1 text-[10px] bg-gold/10 text-gold border border-gold/30 hover:bg-gold hover:text-black py-2 tracking-widest uppercase transition-colors">
                          {loading === `add-${team.id}` ? 'Saving...' : 'Save'}
                        </button>
                        <button type="button" onClick={() => setAddingToTeam(null)} className="flex-1 text-[10px] bg-line/20 text-muted border border-line hover:text-foreground py-2 tracking-widest uppercase transition-colors">
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="mt-4 pt-4 border-t border-line border-dashed">
                      {team.participants.length < event.teamSizeMax ? (
                        <button 
                          onClick={() => setAddingToTeam(team.id)}
                          className="w-full text-center text-[10px] tracking-widest uppercase text-muted hover:text-gold transition-colors py-1"
                        >
                          + Add Member
                        </button>
                      ) : (
                        <p className="text-center text-[10px] tracking-widest uppercase text-muted/50">Team is Full</p>
                      )}
                    </div>
                  )}

                </div>
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  )
}
