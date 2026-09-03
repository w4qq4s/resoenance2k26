'use client'

import { useState } from 'react'
import { exportToCSV, exportToPDF } from '@/lib/exportUtils'
import { fetchEventParticipants } from '../actions'

type Participant = { id: string, name: string, email: string, phone: string, collegeId: string, course: string, year: string }
type Team = { id: string, teamCode: string, teamName: string, participants: Participant[] }
type Event = { id: string, code: string, name: string, teamSizeMin: number, teamSizeMax: number, teams: Team[] }

export default function ExportParticipants({ events }: { events: Event[] }) {
  const [isExporting, setIsExporting] = useState(false)

  const handleExport = async (type: 'csv' | 'pdf') => {
    setIsExporting(true)
    try {
      const allEvents = await fetchEventParticipants()
      const headers = ['Event Name', 'Team Name', 'Team Code', 'Participant Name', 'Email', 'Phone', 'College ID', 'Stream', 'Year']
      const data: (string | number)[][] = []
      
      allEvents.forEach((event: any) => {
      event.teams.forEach(team => {
        team.participants.forEach(p => {
          data.push([
            event.name,
            team.teamName,
            team.teamCode,
            p.name,
            p.email,
            p.phone,
            p.collegeId,
            p.course,
            p.year
          ])
        })
      })
    })

    if (type === 'csv') {
      exportToCSV('All_Participants', headers, data)
    } else {
      exportToPDF('All_Participants', 'Global Registered Participants', headers, data)
    }
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="flex gap-4 mt-4 relative">
      {isExporting && (
        <span className="absolute -top-6 text-gold text-[10px] uppercase tracking-widest animate-pulse">Fetching Data...</span>
      )}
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
  )
}
