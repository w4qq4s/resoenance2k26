import { db } from '@/lib/db'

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
      </div>

      <div className="space-y-12">
        {events.map(event => (
          <section key={event.id} className="border border-line bg-surface/80 p-6 shadow-2xl">
            <h2 className="text-xl text-gold mb-6 tracking-widest uppercase flex items-center justify-between">
              <span>{event.code} // {event.name}</span>
              <span className="text-sm text-muted">{event.teams.length} Teams</span>
            </h2>
            
            {event.teams.length === 0 ? (
              <p className="text-xs text-muted font-mono p-4 bg-background/50 border border-line border-dashed">No teams registered for this event yet.</p>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {event.teams.map(team => (
                  <div key={team.id} className="border border-line bg-background p-4 relative group">
                    <div className="absolute top-0 left-0 w-1 h-full bg-line group-hover:bg-gold/50 transition-colors" />
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-foreground tracking-widest uppercase text-sm">{team.teamName}</h3>
                        <p className="text-[10px] text-muted tracking-widest mt-1">CODE: <span className="text-gold">{team.teamCode}</span></p>
                      </div>
                      <div className="text-[10px] text-muted tracking-widest bg-surface px-2 py-1 border border-line">
                        MEMBERS: {team.participants.length}
                      </div>
                    </div>
                    
                    <div className="space-y-2 border-t border-line/50 pt-4 mt-2">
                      {team.participants.map(p => (
                        <div key={p.id} className="flex justify-between items-center text-xs font-mono">
                          <span className="text-muted">{p.name}</span>
                          <span className="text-[10px] text-gold/70">{p.collegeId}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
