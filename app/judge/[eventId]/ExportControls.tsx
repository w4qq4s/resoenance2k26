'use client'

import { exportToCSV, exportToPDF } from '@/lib/exportUtils'

type ExportTeam = {
  teamCode: string
  teamName: string
  myScore: number
  cumulativeScore: number
  judgesScored: number
}

export default function ExportControls({ eventName, totalJudges, data }: { eventName: string, totalJudges: number, data: ExportTeam[] }) {
  const headers = ['Rank', 'Team Code', 'Team Name', 'My Score', 'Cumulative Score', 'Judges Scored']
  const rows = data.map((t, i) => [
    i + 1,
    t.teamCode,
    t.teamName,
    t.myScore.toFixed(1),
    t.cumulativeScore.toFixed(1),
    `${t.judgesScored}/${totalJudges}`
  ])

  return (
    <div className="flex gap-2">
      <button 
        onClick={() => exportToCSV(`${eventName.replace(/\s+/g, '_')}_Leaderboard`, headers, rows)}
        className="text-[9px] text-muted border border-line px-2 py-1 hover:text-gold hover:border-gold transition-colors tracking-widest uppercase"
      >
        CSV
      </button>
      <button 
        onClick={() => exportToPDF(`${eventName.replace(/\s+/g, '_')}_Leaderboard`, `${eventName} - Live Leaderboard`, headers, rows)}
        className="text-[9px] text-muted border border-line px-2 py-1 hover:text-gold hover:border-gold transition-colors tracking-widest uppercase"
      >
        PDF
      </button>
    </div>
  )
}
