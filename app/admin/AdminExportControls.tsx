'use client'

import { useState } from 'react'
import { exportToCSV, exportToPDF } from '@/lib/exportUtils'
import { fetchEventLeaderboards } from './actions'

type Score = { value: number, judgeId: string }
type Team = { id: string, teamName: string, teamCode: string, scores: Score[] }
type Event = { id: string, code: string, name: string, teams: Team[], judgeAssignments: any[] }

export default function AdminExportControls({ events }: { events: Event[] }) {
  const [isExporting, setIsExporting] = useState(false)

  const handleExport = async (type: 'csv' | 'pdf', event: Event) => {
    setIsExporting(true)
    try {
      const allEventsData = await fetchEventLeaderboards()
      const eventData = allEventsData.find(e => e.id === event.id)
      if (!eventData) return

      const totalJudges = eventData.judgeAssignments.length
    const headers = ['Rank', 'Team Code', 'Team Name', 'Cumulative Score', 'Judges Scored']
    
    // Calculate cumulative score and rank
    const leaderboard = eventData.teams.map((team: any) => {
      const cumulativeScore = team.scores.reduce((sum: number, s: any) => sum + s.value, 0)
      const judgesScored = new Set(team.scores.map((s: any) => s.judgeId)).size
      return { ...team, cumulativeScore, judgesScored }
    }).sort((a: any, b: any) => b.cumulativeScore - a.cumulativeScore)

    const data = leaderboard.map((t, i) => [
      i + 1,
      t.teamCode,
      t.teamName,
      t.cumulativeScore.toFixed(1),
      `${t.judgesScored}/${totalJudges}`
    ])

    const filename = `${event.code.replace(/\s+/g, '_')}_Final_Results`
    if (type === 'csv') {
      exportToCSV(filename, headers, data)
    } else {
      exportToPDF(filename, `${event.name} - Final Results`, headers, data)
    }
    } finally {
      setIsExporting(false)
    }
  }

  const exportAll = async (type: 'csv' | 'pdf') => {
    setIsExporting(true)
    try {
      const allEventsData = await fetchEventLeaderboards()
      const headers = ['Event Code', 'Event Name', 'Rank', 'Team Code', 'Team Name', 'Cumulative Score', 'Judges Scored']
      const data: (string|number)[][] = []

      allEventsData.forEach(eventData => {
        const totalJudges = eventData.judgeAssignments.length
      const leaderboard = eventData.teams.map((team: any) => {
        const cumulativeScore = team.scores.reduce((sum: number, s: any) => sum + s.value, 0)
        const judgesScored = new Set(team.scores.map((s: any) => s.judgeId)).size
        return { ...team, cumulativeScore, judgesScored }
      }).sort((a: any, b: any) => b.cumulativeScore - a.cumulativeScore)

      leaderboard.forEach((t: any, i: number) => {
        data.push([
          eventData.code,
          eventData.name,
          i + 1,
          t.teamCode,
          t.teamName,
          t.cumulativeScore.toFixed(1),
          `${t.judgesScored}/${totalJudges}`
        ])
      })
    })

    const filename = `Resoenance_All_Events_Results`
    if (type === 'csv') {
      exportToCSV(filename, headers, data)
    } else {
      exportToPDF(filename, 'Resoenance - Global Event Results', headers, data)
    }
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="bg-surface border border-line p-6 relative">
      {isExporting && (
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 flex items-center justify-center">
          <span className="text-gold tracking-widest uppercase text-xs animate-pulse">Processing Data...</span>
        </div>
      )}
      <h3 className="text-sm font-mono text-foreground tracking-widest uppercase mb-4">Export Final Leaderboards</h3>
      
      <div className="flex flex-wrap gap-4 mb-6">
        <button onClick={() => exportAll('csv')} className="text-[10px] bg-gold text-black px-4 py-2 hover:bg-white tracking-widest uppercase font-bold transition-colors">
          Export All (CSV)
        </button>
        <button onClick={() => exportAll('pdf')} className="text-[10px] bg-gold text-black px-4 py-2 hover:bg-white tracking-widest uppercase font-bold transition-colors">
          Export All (PDF)
        </button>
      </div>

      <div className="space-y-2 border-t border-line/50 pt-4">
        {events.map(event => (
          <div key={event.id} className="flex items-center justify-between p-2 hover:bg-white/5 transition-colors border border-transparent hover:border-line">
            <span className="text-xs font-mono text-muted tracking-widest uppercase">{event.code} // {event.name}</span>
            <div className="flex gap-2">
              <button onClick={() => handleExport('csv', event)} className="text-[9px] text-gold border border-gold/30 px-3 py-1 hover:bg-gold hover:text-black transition-colors uppercase tracking-widest">CSV</button>
              <button onClick={() => handleExport('pdf', event)} className="text-[9px] text-gold border border-gold/30 px-3 py-1 hover:bg-gold hover:text-black transition-colors uppercase tracking-widest">PDF</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
