import { db } from '@/lib/db'
import JudgeManager from './JudgeManager'
import CriteriaManager from './CriteriaManager'
import AuditLogViewer from './AuditLogViewer'
import AdminExportControls from './AdminExportControls'
import { SiteMetrics } from './SiteMetrics'

export default async function AdminDashboard() {
  const judges = await db.user.findMany({
    where: { role: 'JUDGE' },
    include: {
      judgeAssignments: {
        include: { event: true }
      }
    }
  })

  const events = await db.event.findMany({
    include: {
      scoreCriteria: true,
      judgeAssignments: true
    },
    orderBy: { time: 'asc' }
  })

  const logs = await db.auditLog.findMany({
    include: {
      user: { select: { email: true } }
    },
    orderBy: { createdAt: 'desc' },
    take: 50
  })

  return (
    <div className="space-y-16">
      <div className="mb-12 border-l-2 border-gold pl-6 mt-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display text-foreground mb-2 uppercase">
            System <span className="text-gold">Admin</span>
          </h1>
          <p className="text-muted font-mono text-sm tracking-wide">Manage mission parameters, credentials, and track telemetry.</p>
        </div>
        <SiteMetrics />
      </div>

      <div className="space-y-4 pt-4 pb-8">
        <AdminExportControls events={events as any} />
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-mono text-gold tracking-widest uppercase mb-4 border-b border-line/50 pb-2">User Access & Provisioning</h2>
        <JudgeManager judges={judges as any} events={events as any} />
      </div>

      <div className="space-y-4 pt-8">
        <h2 className="text-sm font-mono text-gold tracking-widest uppercase mb-4 border-b border-line/50 pb-2">Event Evaluation Criteria</h2>
        <CriteriaManager events={events as any} />
      </div>

      <div className="space-y-4 pt-8 pb-12">
        <AuditLogViewer logs={logs} />
      </div>
    </div>
  )
}
