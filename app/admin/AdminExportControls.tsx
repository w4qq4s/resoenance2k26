'use client'

import { exportToCSV, exportToPDF } from '@/lib/exportUtils'

type Score = { value: number, judgeId: string }
type Team = { id: string, teamName: string, teamCode: string, scores: Score[] }
type Event = { id: string, code: string, name: string, teams: Team[], judgeAssignments: any[] }

export default function AdminExportControls({ events }: { events: Event[] }) {
  const handleExport = (type: 'csv' | 'pdf', event: Event) => {
    const totalJudges = event.judgeAssignments.length
    const headers = ['Rank', 'Team Code', 'Team Name', 'Cumulative Score', 'Judges Scored']
    
    // Calculate cumulative score and rank
    const leaderboard = event.teams.map(team => {
      const cumulativeScore = team.scores.reduce((sum, s) => sum + s.value, 0)
      const judgesScored = new Set(team.scores.map(s => s.judgeId)).size
      return { ...team, cumulativeScore, judgesScored }
    }).sort((a, b) => b.cumulativeScore - a.cumulativeScore)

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
  }

  const exportAll = (type: 'csv' | 'pdf') => {
    const headers = ['Event Code', 'Event Name', 'Rank', 'Team Code', 'Team Name', 'Cumulative Score', 'Judges Scored']
    const data: (string|number)[][] = []

    events.forEach(event => {
      const totalJudges = event.judgeAssignments.length
      const leaderboard = event.teams.map(team => {
        const cumulativeScore = team.scores.reduce((sum, s) => sum + s.value, 0)
        const judgesScored = new Set(team.scores.map(s => s.judgeId)).size
        return { ...team, cumulativeScore, judgesScored }
      }).sort((a, b) => b.cumulativeScore - a.cumulativeScore)

      leaderboard.forEach((t, i) => {
        data.push([
          event.code,
          event.name,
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
  }

  return (
    <div className="bg-surface border border-line p-6">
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
