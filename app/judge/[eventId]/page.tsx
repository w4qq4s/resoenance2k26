import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import Link from "next/link"
import ScoringForm from "./ScoringForm"
import ExportControls from "./ExportControls"

export default async function EventScoringPage({ params }: { params: Promise<{ eventId: string }> }) {
  const session = await getServerSession(authOptions)
  const resolvedParams = await params
  
  if (!session || session.user.role !== 'JUDGE') {
    redirect("/judge/login")
  }

  // Verify assignment
  const assignment = await db.judgeAssignment.findUnique({
    where: { judgeId_eventId: { judgeId: session.user.id, eventId: resolvedParams.eventId } }
  })
  
  if (!assignment) {
    redirect("/judge")
  }

  const event = await db.event.findUnique({
    where: { id: resolvedParams.eventId },
    include: {
      scoreCriteria: true,
      judgeAssignments: {
        include: { judge: { select: { email: true } } }
      },
      teams: {
        include: {
          participants: true,
          scores: true, // Fetch ALL judges' scores
        }
      }
    }
  })

  if (!event) return <div>Event not found</div>

  const totalJudges = event.judgeAssignments.length

  // Build leaderboard: cumulative scores from ALL judges
  const leaderboard = event.teams
    .map(team => {
      const allScoresTotal = team.scores.reduce((sum, s) => sum + s.value, 0)
      const myScores = team.scores.filter(s => s.judgeId === session.user.id)
      const myTotal = myScores.reduce((sum, s) => sum + s.value, 0)
      const judgesScored = new Set(team.scores.map(s => s.judgeId)).size
      return {
        teamId: team.id,
        teamName: team.teamName,
        teamCode: team.teamCode,
        cumulativeScore: allScoresTotal,
        myScore: myTotal,
        judgesScored,
        isFullyScored: judgesScored === totalJudges && team.scores.length === totalJudges * event.scoreCriteria.length,
      }
    })
    .sort((a, b) => b.cumulativeScore - a.cumulativeScore)

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-mono">
      <header className="border-b border-line bg-surface p-4 flex justify-between items-center z-10">
        <div className="flex items-center gap-4">
          <Link href="/judge" className="text-gold hover:text-white transition-colors">← BACK</Link>
          <span className="text-muted text-xs tracking-widest hidden md:inline-block">// {event.code} // SCORING</span>
        </div>
        <div className="text-xs tracking-widest uppercase text-muted">
          {session.user.email}
        </div>
      </header>

      <main className="flex-1 p-6 relative">
        <div className="noise-overlay" aria-hidden="true" />
        <div className="relative z-10 max-w-7xl mx-auto pt-8 flex flex-col lg:flex-row gap-8">
          
          {/* Left: Scoring forms */}
          <div className="flex-1 min-w-0">
            <div className="mb-12 border-l-2 border-gold pl-6">
              <h1 className="text-3xl font-mono text-foreground mb-2 uppercase tracking-widest">
                {event.name} <span className="text-gold">Teams</span>
              </h1>
              <p className="text-muted font-mono text-sm tracking-wide">
                Evaluate and transmit scores for the registered teams.
                <span className="text-gold ml-2">{totalJudges} judge{totalJudges !== 1 ? 's' : ''} assigned.</span>
              </p>
            </div>

            <div className="space-y-8">
              {event.teams.length === 0 ? (
                <p className="text-muted border border-dashed border-line p-8 text-center text-xs uppercase tracking-widest">No teams registered yet.</p>
              ) : (
                event.teams.map((team) => {
                  const myScores = team.scores.filter(s => s.judgeId === session.user.id)
                  const myTotal = myScores.reduce((a, b) => a + b.value, 0)
                  const allTotal = team.scores.reduce((a, b) => a + b.value, 0)
                  const isScoredByMe = myScores.length === event.scoreCriteria.length
                  const judgesScored = new Set(team.scores.map(s => s.judgeId)).size

                  return (
                    <div key={team.id} className="border border-line bg-surface p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h2 className="text-xl tracking-widest uppercase mb-1">{team.teamName}</h2>
                          <p className="text-[10px] text-muted tracking-widest uppercase">ID: {team.teamCode}</p>
                        </div>
                        <div className="text-right space-y-1">
                          <div>
                            <div className="text-[10px] tracking-widest uppercase mb-0.5 text-muted">Your Score</div>
                            <div className={`text-lg font-bold ${isScoredByMe ? 'text-gold' : 'text-muted'}`}>{myTotal.toFixed(1)}</div>
                          </div>
                          <div>
                            <div className="text-[10px] tracking-widest uppercase mb-0.5 text-muted">Cumulative ({judgesScored}/{totalJudges})</div>
                            <div className="text-sm text-foreground/70">{allTotal.toFixed(1)}</div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mb-6 flex gap-4 text-xs text-muted flex-wrap">
                        {team.participants.map(p => (
                          <span key={p.id} className="bg-background border border-line px-2 py-1">{p.name}</span>
                        ))}
                      </div>

                      <ScoringForm 
                        teamId={team.id}
                        eventId={event.id}
                        criteria={event.scoreCriteria}
                        existingScores={myScores.map(s => ({ criterionId: s.criterionId, value: s.value }))}
                      />
                    </div>
                  )
                })
              )}
            </div>
          </div>

          {/* Mobile Leaderboard */}
          {event.teams.length > 0 && (
            <div className="lg:hidden border border-line bg-surface overflow-hidden shadow-xl">
              <div className="bg-line/20 p-4 border-b border-line flex items-center gap-2">
                <div className="w-2 h-2 bg-gold animate-pulse rounded-full" />
                <h2 className="text-[10px] text-gold tracking-widest uppercase font-bold">Live Standings</h2>
                <span className="text-[10px] text-muted tracking-widest uppercase ml-auto">{totalJudges} Judges</span>
              </div>
              <div className="divide-y divide-line/30">
                {leaderboard.map((entry, index) => {
                  const isTop = index === 0 && entry.cumulativeScore > 0
                  return (
                    <div key={entry.teamId} className={`flex items-center justify-between px-4 py-3 text-xs ${isTop ? 'bg-gold/5' : ''}`}>
                      <div className="flex items-center gap-3">
                        <span className={`font-bold ${isTop ? 'text-gold' : 'text-muted'}`}>#{String(index + 1).padStart(2, '0')}</span>
                        <div>
                          <div className={`${isTop ? 'text-gold' : 'text-foreground'}`}>{entry.teamName}</div>
                          <div className="text-[9px] text-muted">{entry.teamCode}</div>
                        </div>
                      </div>
                      <span className={`font-bold tabular-nums ${isTop ? 'text-gold' : 'text-foreground/80'}`}>{entry.cumulativeScore.toFixed(1)}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Right: Leaderboard */}
          {event.teams.length > 0 && (
            <aside className="w-72 shrink-0 hidden lg:block">
              <div className="sticky top-6">
                <div className="border border-line bg-surface overflow-hidden shadow-xl">
                  <div className="bg-line/20 p-4 border-b border-line flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-gold animate-pulse rounded-full" />
                      <h2 className="text-[10px] text-gold tracking-widest uppercase font-bold">Live Standings</h2>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-muted tracking-widest uppercase">{totalJudges} Judges</span>
                      <ExportControls eventName={event.name} totalJudges={totalJudges} data={leaderboard} />
                    </div>
                  </div>

                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-line/50 text-[9px] uppercase tracking-widest text-muted">
                        <th className="font-normal py-3 pl-4 w-12">Rank</th>
                        <th className="font-normal py-3">Team</th>
                        <th className="font-normal py-3 text-right pr-4">Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/30">
                      {leaderboard.map((entry, index) => {
                        const isTop = index === 0 && entry.cumulativeScore > 0
                        return (
                          <tr 
                            key={entry.teamId}
                            className={`transition-colors hover:bg-white/5 ${isTop ? 'bg-gold/5' : ''}`}
                          >
                            <td className={`py-3 pl-4 font-bold ${isTop ? 'text-gold' : 'text-muted'}`}>
                              #{String(index + 1).padStart(2, '0')}
                            </td>
                            <td className="py-3">
                              <div className={`truncate max-w-[120px] ${isTop ? 'text-gold' : 'text-foreground'}`}>
                                {entry.teamName}
                              </div>
                              <div className="text-[9px] text-muted mt-0.5">{entry.teamCode}</div>
                            </td>
                            <td className={`py-3 pr-4 text-right font-bold tabular-nums ${isTop ? 'text-gold' : 'text-foreground/80'}`}>
                              {entry.cumulativeScore.toFixed(1)}
                            </td>
                          </tr>
                        )
                      })}
                      {leaderboard.length === 0 && (
                        <tr>
                          <td colSpan={3} className="py-6 text-center text-muted text-[10px] uppercase tracking-widest">
                            No active teams
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </aside>
          )}

        </div>
      </main>
    </div>
  )
}
