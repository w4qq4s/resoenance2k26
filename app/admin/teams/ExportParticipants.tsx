'use client'

import { exportToCSV, exportToPDF } from '@/lib/exportUtils'

type Participant = { id: string, name: string, email: string, phone: string, collegeId: string, course: string, year: string }
type Team = { id: string, teamCode: string, teamName: string, participants: Participant[] }
type Event = { id: string, code: string, name: string, teamSizeMin: number, teamSizeMax: number, teams: Team[] }

export default function ExportParticipants({ events }: { events: Event[] }) {
  const handleExport = (type: 'csv' | 'pdf') => {
    const headers = ['Event Code', 'Team Name', 'Team Code', 'Participant Name', 'Email', 'Phone', 'College ID', 'Stream', 'Year']
    const data: (string | number)[][] = []
    
    events.forEach(event => {
      event.teams.forEach(team => {
        team.participants.forEach(p => {
          data.push([
            event.code,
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
  }

  return (
    <div className="flex gap-4 mt-4">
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
