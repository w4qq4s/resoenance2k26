import { db } from '@/lib/db'
import TeamManager from '@/components/TeamManager'
import ExportParticipants from './ExportParticipants'

export default async function AdminTeams() {
  const events = await db.event.findMany({
    include: {
      teams: {
        include: {
          participants: true,
          scores: true
        }
      }
    },
    orderBy: { time: 'asc' }
  })

  return (
    <div>
      <div className="mb-12 border-l-2 border-gold pl-6 mt-12">
        <h1 className="text-3xl font-mono text-foreground mb-2 uppercase tracking-widest">
          Registered <span className="text-gold">Teams</span>
        </h1>
        <p className="text-muted font-mono text-sm tracking-wide">Global database of all registered mission personnel.</p>
        <ExportParticipants events={events as any} />
      </div>

      <TeamManager events={events as any} />
    </div>
  )
}
