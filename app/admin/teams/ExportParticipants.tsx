'use client'

import { useState } from 'react'
import { exportToCSV, exportToPDF } from '@/lib/exportUtils'
import { fetchEventParticipants } from '../actions'

type Participant = { id: string, name: string, email: string, phone: string, collegeId: string, course: string, year: string, checkedIn: boolean }
type Team = { id: string, teamCode: string, teamName: string, participants: Participant[] }
type Event = { id: string, code: string, name: string, teamSizeMin: number, teamSizeMax: number, teams: Team[] }

export default function ExportParticipants({ events }: { events: Event[] }) {
  const [isExporting, setIsExporting] = useState(false)
  const [selectedEventId, setSelectedEventId] = useState<string>('all')
  const [exportFilter, setExportFilter] = useState<'all' | 'checked-in'>('all')

  const handleExport = async (type: 'csv' | 'pdf') => {
    setIsExporting(true)
    try {
      const allEvents = await fetchEventParticipants()
      const eventsToExport = selectedEventId === 'all' 
        ? allEvents 
        : allEvents.filter((e: any) => e.id === selectedEventId)

      const headers = ['Event Name', 'Team Name', 'Team Code', 'Participant Name', 'Email', 'Phone', 'College ID', 'Stream', 'Year', 'Checked In']
      const data: (string | number)[][] = []
      
      eventsToExport.forEach((event: any) => {
      event.teams.forEach((team: any) => {
        team.participants.forEach((p: any) => {
          if (exportFilter === 'checked-in' && !p.checkedIn) return;

          data.push([
            event.name,
            team.teamName,
            team.teamCode,
            p.name,
            p.email,
            p.phone,
            p.collegeId,
            p.course,
            p.year,
            p.checkedIn ? 'YES' : 'NO'
          ])
        })
      })
    })

    const filenameBase = selectedEventId === 'all' ? 'All_Participants' : `${eventsToExport[0].name.replace(/\s+/g, '_')}_Participants`
    const filename = exportFilter === 'checked-in' ? `${filenameBase}_CheckedIn` : filenameBase
    const titleBase = selectedEventId === 'all' ? 'Global Registered Participants' : `${eventsToExport[0].name} Participants`
    const title = exportFilter === 'checked-in' ? `${titleBase} (Checked-In Only)` : titleBase

    if (type === 'csv') {
      exportToCSV(filename, headers, data)
    } else {
      exportToPDF(filename, title, headers, data)
    }
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="flex flex-col gap-4 mt-4 relative">
      {isExporting && (
        <span className="absolute -top-6 text-gold text-[10px] uppercase tracking-widest animate-pulse">Fetching Data...</span>
      )}
      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-4">
        <select 
          value={selectedEventId}
          onChange={(e) => setSelectedEventId(e.target.value)}
          className="bg-transparent border border-line text-foreground text-xs p-2 focus:outline-none focus:border-gold"
        >
          <option value="all" className="bg-background">All Events</option>
          {events.map(e => (
            <option key={e.id} value={e.id} className="bg-background">{e.name}</option>
          ))}
        </select>
        <select 
          value={exportFilter}
          onChange={(e) => setExportFilter(e.target.value as 'all' | 'checked-in')}
          className="bg-transparent border border-line text-foreground text-xs p-2 focus:outline-none focus:border-gold"
        >
          <option value="all" className="bg-background">All Statuses</option>
          <option value="checked-in" className="bg-background">Checked-In Only</option>
        </select>
        <button 
          onClick={() => handleExport('csv')}
          className="text-[10px] bg-gold/10 text-gold border border-gold px-4 py-2 hover:bg-gold hover:text-black transition-colors tracking-widest uppercase font-bold"
        >
          Download CSV
        </button>
        <button 
          onClick={() => handleExport('pdf')}
          className="text-[10px] bg-gold/10 text-gold border border-gold px-4 py-2 hover:bg-gold hover:text-black transition-colors tracking-widest uppercase font-bold"
        >
          Download PDF
        </button>
      </div>
    </div>
  )
}
