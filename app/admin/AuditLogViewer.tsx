'use client'

import { useState, useMemo } from 'react'

export default function AuditLogViewer({ logs }: { logs: any[] }) {
  const [search, setSearch] = useState('')
  const [filterAction, setFilterAction] = useState('ALL')
  
  const uniqueActions = useMemo(() => {
    const actions = new Set<string>()
    logs.forEach(log => actions.add(log.action))
    return Array.from(actions).sort()
  }, [logs])

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = 
        log.details.toLowerCase().includes(search.toLowerCase()) ||
        log.user.email.toLowerCase().includes(search.toLowerCase()) ||
        log.action.toLowerCase().includes(search.toLowerCase())
      
      const matchesAction = filterAction === 'ALL' || log.action === filterAction

      return matchesSearch && matchesAction
    })
  }, [logs, search, filterAction])

  const handleExport = (type: 'csv' | 'pdf') => {
    const headers = ['Date', 'User', 'Action', 'Details']
    const data = filteredLogs.map(log => [
      new Date(log.createdAt).toLocaleString(),
      log.user.email,
      log.action,
      log.details
    ])

    const filename = `System_Audit_Logs_${new Date().toISOString().split('T')[0]}`
    if (type === 'csv') {
      import('@/lib/exportUtils').then(m => m.exportToCSV(filename, headers, data))
    } else {
      import('@/lib/exportUtils').then(m => m.exportToPDF(filename, 'System Audit Logs', headers, data))
    }
  }

  return (
    <div className="bg-surface/80 border border-line shadow-2xl p-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 mb-6 pb-4 border-b border-line">
        <div>
          <h2 className="text-xl text-gold tracking-widest uppercase">System Audit Log</h2>
          <p className="text-[10px] text-muted tracking-widest mt-1 mb-3">Immutable record of high-privilege actions</p>
          <div className="flex gap-2">
            <button onClick={() => handleExport('csv')} className="text-[9px] text-gold border border-gold/30 px-3 py-1 hover:bg-gold hover:text-black transition-colors uppercase tracking-widest">CSV</button>
            <button onClick={() => handleExport('pdf')} className="text-[9px] text-gold border border-gold/30 px-3 py-1 hover:bg-gold hover:text-black transition-colors uppercase tracking-widest">PDF</button>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <input 
            type="text" 
            placeholder="Search logs..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-background border border-line p-2 text-xs font-mono outline-none focus:border-gold"
          />
          <select 
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="bg-background border border-line p-2 text-xs font-mono outline-none focus:border-gold"
          >
            <option value="ALL">ALL ACTIONS</option>
            {uniqueActions.map(act => (
              <option key={act} value={act}>{act}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="max-h-[600px] overflow-y-auto pr-2 space-y-2 font-mono custom-scrollbar">
        {filteredLogs.length === 0 ? (
          <p className="text-xs text-muted text-center py-8 border border-dashed border-line/50">No logs found matching criteria.</p>
        ) : (
          filteredLogs.map(log => (
            <div key={log.id} className="flex flex-col sm:flex-row gap-4 p-3 bg-background border border-line text-xs hover:border-gold/30 transition-colors">
              <div className="w-32 flex-shrink-0 text-muted/70">
                {new Date(log.createdAt).toLocaleString(undefined, { 
                  month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                })}
              </div>
              <div className="w-40 flex-shrink-0 text-gold truncate" title={log.user.email}>
                {log.user.email}
              </div>
              <div className="w-32 flex-shrink-0">
                <span className="bg-line/20 px-2 py-1 text-[10px] tracking-widest uppercase">{log.action}</span>
              </div>
              <div className="flex-1 text-foreground/90">
                {log.details}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
