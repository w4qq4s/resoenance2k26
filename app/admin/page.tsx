import { db } from '@/lib/db'
import JudgeManager from './JudgeManager'

export default async function AdminDashboard() {
  const judges = await db.user.findMany({
    where: { role: 'JUDGE' },
    include: {
      judgeAssignments: {
        include: {
          event: true
        }
      }
    }
  })

  const events = await db.event.findMany({
    orderBy: { time: 'asc' }
  })

  return (
    <div>
      <div className="mb-12 border-l-2 border-gold pl-6 mt-12">
        <h1 className="text-3xl font-mono text-foreground mb-2 uppercase tracking-widest">
          Judge <span className="text-gold">Management</span>
        </h1>
        <p className="text-muted font-mono text-sm tracking-wide">Provision accounts and assign event clearances.</p>
      </div>

      <JudgeManager judges={judges} events={events} />
    </div>
  )
}
