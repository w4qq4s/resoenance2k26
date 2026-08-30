import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import Link from "next/link"
import ScoringForm from "./ScoringForm"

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
      teams: {
        include: {
          participants: true,
          scores: {
            where: { judgeId: session.user.id }
          }
        }
      }
    }
  })

  if (!event) return <div>Event not found</div>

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
        <div className="relative z-10 max-w-5xl mx-auto pt-8">
          
          <div className="mb-12 border-l-2 border-gold pl-6">
            <h1 className="text-3xl font-mono text-foreground mb-2 uppercase tracking-widest">
              {event.name} <span className="text-gold">Teams</span>
            </h1>
            <p className="text-muted font-mono text-sm tracking-wide">Evaluate and transmit scores for the registered teams.</p>
          </div>

          <div className="space-y-8">
            {event.teams.length === 0 ? (
              <p className="text-muted border border-dashed border-line p-8 text-center text-xs uppercase tracking-widest">No teams registered yet.</p>
            ) : (
              event.teams.map((team) => {
                const totalScore = team.scores.reduce((a, b) => a + b.value, 0)
                const isScored = team.scores.length === event.scoreCriteria.length

                return (
                  <div key={team.id} className="border border-line bg-surface p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h2 className="text-xl tracking-widest uppercase mb-1">{team.teamName}</h2>
                        <p className="text-[10px] text-muted tracking-widest uppercase">ID: {team.teamCode}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] tracking-widest uppercase mb-1 text-muted">Current Score</div>
                        <div className={`text-xl font-bold ${isScored ? 'text-gold' : 'text-muted'}`}>{totalScore.toFixed(1)}</div>
                      </div>
                    </div>
                    
                    <div className="mb-6 flex gap-4 text-xs text-muted">
                      {team.participants.map(p => (
                        <span key={p.id} className="bg-background border border-line px-2 py-1">{p.name}</span>
                      ))}
                    </div>

                    <ScoringForm 
                      teamId={team.id}
                      eventId={event.id}
                      criteria={event.scoreCriteria}
                      existingScores={team.scores.map(s => ({ criterionId: s.criterionId, value: s.value }))}
                    />
                  </div>
                )
              })
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
