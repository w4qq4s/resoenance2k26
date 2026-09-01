'use client'

import { useState } from 'react'
import { createUserAccount, assignJudgeToEvent, revokeJudgeAssignment, deleteJudge } from './actions'

export default function JudgeManager({ judges, events }: { judges: any[], events: any[] }) {
  const [loading, setLoading] = useState<string | boolean>(false)
  const [error, setError] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'ADMIN' | 'JUDGE'>('JUDGE')

  const handleCreateJudge = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await createUserAccount({ email, passwordRaw: password, role })
    if (res.error) setError(res.error)
    else {
      setEmail('')
      setPassword('')
      setRole('JUDGE')
    }
    setLoading(false)
  }

  const handleAssign = async (userId: string, eventId: string) => {
    await assignJudgeToEvent({ userId, eventId })
  }

  const handleRevoke = async (userId: string, eventId: string) => {
    await revokeJudgeAssignment({ userId, eventId })
  }

  const handleDelete = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this judge account? All their scores will be permanently lost.')) return

    setLoading(userId)
    const res = await deleteJudge({ userId })
    if (res?.error) setError(res.error)
    setLoading(false)
  }

  const handleExport = (type: 'csv' | 'pdf') => {
    const headers = ['Email', 'ID', 'Role', 'Assigned Events']
    const data = judges.map(j => [
      j.email,
      j.id.substring(0, 8),
      j.role,
      j.judgeAssignments.map((a: any) => a.event.code).join(', ') || 'None'
    ])

    const filename = `Resoenance_Active_Judges`
    if (type === 'csv') {
      import('@/lib/exportUtils').then(m => m.exportToCSV(filename, headers, data))
    } else {
      import('@/lib/exportUtils').then(m => m.exportToPDF(filename, 'Active Judges & Assignments', headers, data))
    }
  }

  return (
    <div className="space-y-12">
      <section className="bg-surface border border-line p-6 shadow-2xl">
        <h2 className="text-xl text-gold mb-6 tracking-widest uppercase">Create Account</h2>
        {error && typeof error === 'string' && <div className="text-red-400 bg-red-400/10 border border-red-400/20 p-3 mb-4 text-xs">{error}</div>}
        <form onSubmit={handleCreateJudge} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 space-y-2 w-full">
            <label className="text-[10px] text-muted tracking-widest uppercase">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-background border border-line p-3 focus:border-gold outline-none transition-colors"
            />
          </div>
          <div className="flex-1 space-y-2 w-full">
            <label className="text-[10px] text-muted tracking-widest uppercase">Initial Passcode</label>
            <input
              type="text"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-background border border-line p-3 focus:border-gold outline-none transition-colors"
            />
          </div>
          <div className="flex-1 space-y-2 w-full max-w-[150px]">
            <label className="text-[10px] text-muted tracking-widest uppercase">Role</label>
            <select
              value={role}
              onChange={e => setRole(e.target.value as any)}
              className="w-full bg-background border border-line p-3 focus:border-gold outline-none transition-colors"
            >
              <option value="JUDGE">JUDGE</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading === true}
            className="bg-gold/10 text-gold border border-gold p-3 uppercase text-xs tracking-widest hover:bg-gold hover:text-black transition-colors disabled:opacity-50 w-full md:w-auto h-[46px]"
          >
            {loading === true ? '...' : 'PROVISION ACCOUNT'}
          </button>
        </form>
      </section>

      <section>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl text-gold tracking-widest uppercase">Active Judges ({judges.length})</h2>
          <div className="flex gap-2">
            <button onClick={() => handleExport('csv')} className="text-[9px] text-gold border border-gold/30 px-3 py-1 hover:bg-gold hover:text-black transition-colors uppercase tracking-widest">CSV</button>
            <button onClick={() => handleExport('pdf')} className="text-[9px] text-gold border border-gold/30 px-3 py-1 hover:bg-gold hover:text-black transition-colors uppercase tracking-widest">PDF</button>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {judges.map(judge => (
            <div key={judge.id} className="border border-line bg-surface/80 p-6 flex flex-col">
              <div className="flex items-start justify-between mb-4 border-b border-line pb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${judge.role === 'ADMIN' ? 'bg-red-400/20 text-red-400 border-red-400/30' : 'bg-gold/20 text-gold border-gold/30'}`}>
                    {judge.role === 'ADMIN' ? 'A' : 'J'}
                  </div>
                  <div>
                    <h3 className="text-foreground tracking-wide">{judge.email}</h3>
                    <p className="text-[10px] text-muted tracking-widest uppercase mt-1">ID: {judge.id.substring(0, 8)} • {judge.role}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(judge.id)}
                  disabled={loading === judge.id}
                  className="text-[10px] text-red-400/70 hover:text-red-400 transition-colors uppercase tracking-widest"
                >
                  {loading === judge.id ? '...' : 'DELETE ACCOUNT'}
                </button>
              </div>

              <div className="flex-1 space-y-4">
                <div>
                  <h4 className="text-[10px] text-gold tracking-widest uppercase mb-2">Assigned Events</h4>
                  {judge.judgeAssignments.length === 0 ? (
                    <p className="text-xs text-muted">No assignments yet.</p>
                  ) : (
                    <ul className="space-y-2">
                      {judge.judgeAssignments.map((assignment: any) => (
                        <li key={assignment.event.id} className="flex justify-between items-center text-xs bg-background p-2 border border-line">
                          <span>{assignment.event.code} - {assignment.event.name}</span>
                          <button onClick={() => handleRevoke(judge.id, assignment.event.id)} className="text-red-400 hover:text-red-300">REVOKE</button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="pt-4 mt-4 border-t border-line/50">
                  <h4 className="text-[10px] text-muted tracking-widest uppercase mb-2">Assign to Event</h4>
                  <div className="flex gap-2">
                    <select
                      id={`select-${judge.id}`}
                      className="flex-1 bg-background border border-line p-2 text-xs outline-none focus:border-gold"
                    >
                      <option value="">Select Event...</option>
                      {events.filter(e => !judge.judgeAssignments.some((a: any) => a.eventId === e.id)).map(e => (
                        <option key={e.id} value={e.id}>{e.code} - {e.name}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => {
                        const select = document.getElementById(`select-${judge.id}`) as HTMLSelectElement
                        if (select.value) {
                          handleAssign(judge.id, select.value)
                          select.value = ''
                        }
                      }}
                      className="bg-line px-4 hover:bg-gold hover:text-black transition-colors text-xs"
                    >
                      ASSIGN
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
