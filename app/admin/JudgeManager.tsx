'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createUserAccount, assignJudgeToEvent, revokeJudgeAssignment, deleteJudge } from './actions'
import { QRCodeCanvas } from 'qrcode.react'


export default function JudgeManager({ judges, events }: { judges: any[], events: any[] }) {
  const [loading, setLoading] = useState<string | boolean>(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'ADMIN' | 'JUDGE' | 'VOLUNTEER'>('JUDGE')
  const [qrModal, setQrModal] = useState<{ url: string, judgeId: string, judgeIndex: number, eventName: string, role: string } | null>(null)
  const [generatingQR, setGeneratingQR] = useState<string | false>(false)
  const router = useRouter()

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
      router.refresh()
    }
    setLoading(false)
  }

  const handleAssign = async (userId: string, eventId: string) => {
    setLoading(`assign-${userId}-${eventId}`)
    await assignJudgeToEvent({ userId, eventId })
    router.refresh()
    setLoading(false)
  }

  const handleRevoke = async (userId: string, eventId: string) => {
    setLoading(`revoke-${userId}-${eventId}`)
    await revokeJudgeAssignment({ userId, eventId })
    router.refresh()
    setLoading(false)
  }

  const handleDelete = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this judge account? All their scores will be permanently lost.')) return

    setLoading(userId)
    const res = await deleteJudge({ userId })
    if (res?.error) setError(res.error)
    else {
      setSuccess('Judge account deleted successfully.')
      setTimeout(() => setSuccess(''), 4000)
      router.refresh()
    }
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
        {error && (
          <div className="text-red-400 bg-red-400/10 border border-red-400/20 p-4 mb-4 text-xs font-mono uppercase tracking-widest flex justify-between">
            <span>{error}</span>
            <button onClick={() => setError('')} className="hover:text-red-300">✕</button>
          </div>
        )}
        {success && (
          <div className="text-green-400 bg-green-400/10 border border-green-400/20 p-4 mb-4 text-xs font-mono uppercase tracking-widest flex justify-between shadow-lg">
            <span>{success}</span>
            <button onClick={() => setSuccess('')} className="hover:text-green-300">✕</button>
          </div>
        )}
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
              <option value="VOLUNTEER">VOLUNTEER</option>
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
          <h2 className="text-xl text-gold tracking-widest uppercase">Active Accounts ({judges.length})</h2>
          <div className="flex gap-2">
            <button onClick={() => handleExport('csv')} className="text-[9px] text-gold border border-gold/30 px-3 py-1 hover:bg-gold hover:text-black transition-colors uppercase tracking-widest">CSV</button>
            <button onClick={() => handleExport('pdf')} className="text-[9px] text-gold border border-gold/30 px-3 py-1 hover:bg-gold hover:text-black transition-colors uppercase tracking-widest">PDF</button>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {judges.map((judge, index) => (
            <div key={judge.id} className="border border-line bg-surface/80 p-6 flex flex-col">
              <div className="flex items-start justify-between mb-4 border-b border-line pb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex shrink-0 items-center justify-center border ${judge.role === 'ADMIN' ? 'bg-red-400/20 text-red-400 border-red-400/30' : judge.role === 'VOLUNTEER' ? 'bg-blue-400/20 text-blue-400 border-blue-400/30' : 'bg-gold/20 text-gold border-gold/30'}`}>
                    {judge.role === 'ADMIN' ? 'A' : judge.role === 'VOLUNTEER' ? 'V' : 'J'}
                  </div>
                  <div>
                    <h3 className="text-foreground tracking-wide break-all">{judge.email}</h3>
                    <p className="text-[10px] text-muted tracking-widest uppercase mt-1">ID: {judge.id.substring(0, 8)} • {judge.role}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  {true && (
                    <button
                      onClick={async () => {
                        setGeneratingQR(judge.id)
                        try {
                          const res = await fetch(`/api/admin/users/${judge.id}/qr`)
                          if (!res.ok) throw new Error('Failed to generate')
                          const data = await res.json()
                          if (data.url) {
                            const eventName = judge.role === 'VOLUNTEER' ? 'Global Dashboard' : judge.role === 'ADMIN' ? 'Admin Dashboard' : (judge.judgeAssignments[0]?.event?.name || 'All Events')
                            setQrModal({ url: data.url, judgeId: judge.id, judgeIndex: index + 1, eventName, role: judge.role })
                          }
                        } catch (e) {
                          console.error(e)
                          alert('Failed to generate QR code')
                        }
                        setGeneratingQR(false)
                      }}
                      disabled={generatingQR === judge.id}
                      className="text-[10px] text-cyan/70 hover:text-cyan transition-colors uppercase tracking-widest"
                    >
                      {generatingQR === judge.id ? 'GENERATING...' : 'SHOW LOGIN QR'}
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(judge.id)}
                    disabled={loading === judge.id}
                    className="text-[10px] text-red-400/70 hover:text-red-400 transition-colors uppercase tracking-widest"
                  >
                    {loading === judge.id ? '...' : 'DELETE ACCOUNT'}
                  </button>
                </div>
              </div>

              <div className="flex-1 space-y-4">
                {judge.role === 'JUDGE' ? (
                  <>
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
                  </>
                ) : (
                  <div>
                    <h4 className="text-[10px] text-muted tracking-widest uppercase mb-2">Access Level</h4>
                    <p className="text-xs text-muted bg-background border border-line p-2">
                      {judge.role === 'VOLUNTEER' 
                        ? 'Global Dashboard Access. Can check-in any participant.' 
                        : 'System Administrator. Full clearance.'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {qrModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-surface border border-line p-8 max-w-sm w-full flex flex-col items-center">
            <h3 className="text-gold text-lg tracking-widest uppercase text-center mb-6">{qrModal.role === 'VOLUNTEER' ? 'Volunteer' : qrModal.role === 'ADMIN' ? 'Admin' : 'Judge'} Login QR</h3>
            <div className="bg-white p-4 mb-6">
              <QRCodeCanvas
                id="qr-canvas"
                value={qrModal.url}
                size={1024}
                style={{ width: 200, height: 200 }}
                level="H"
              />
            </div>
            <p className="text-[10px] text-muted mb-6 text-center break-all font-mono">
              {qrModal.url}
            </p>
            <div className="flex gap-4 w-full">
              <button
                onClick={async () => {
                  const canvas = document.getElementById('qr-canvas') as HTMLCanvasElement
                  if (canvas) {
                    const dataUrl = canvas.toDataURL('image/png')
                    const { default: jsPDF } = await import('jspdf')
                    const pdf = new jsPDF()
                    const w = 210, h = 297 // A4 dimensions

                    // Inner Border
                    pdf.setDrawColor(0, 0, 0)
                    pdf.setLineWidth(0.5)
                    pdf.rect(10, 10, w - 20, h - 20)

                    // Corner accents
                    pdf.setLineWidth(1.5)
                    pdf.line(8, 8, 20, 8); pdf.line(8, 8, 8, 20)
                    pdf.line(w - 8, 8, w - 20, 8); pdf.line(w - 8, 8, w - 8, 20)
                    pdf.line(8, h - 8, 20, h - 8); pdf.line(8, h - 8, 8, h - 20)
                    pdf.line(w - 8, h - 8, w - 20, h - 8); pdf.line(w - 8, h - 8, w - 8, h - 20)

                    // Header
                    pdf.setFont('courier', 'bold')
                    pdf.setFontSize(32)
                    pdf.setTextColor(0, 0, 0)
                    pdf.text('RESOENANCE', w / 2, 40, { align: 'center' })
                    pdf.setFontSize(14)
                    pdf.setTextColor(100, 100, 100)
                    pdf.text(`OFFICIAL ${qrModal.role === 'VOLUNTEER' ? 'VOLUNTEER' : qrModal.role === 'ADMIN' ? 'ADMIN' : 'JUDGE'} CREDENTIALS`, w / 2, 50, { align: 'center' })

                    // Divider
                    pdf.setLineWidth(0.5)
                    pdf.setDrawColor(200, 200, 200)
                    pdf.line(40, 58, w - 40, 58)

                    // Judge Info
                    pdf.setFont('courier', 'normal')
                    pdf.setFontSize(12)
                    pdf.setTextColor(0, 0, 0)
                    pdf.text(`EVENT   : ${qrModal.eventName.toUpperCase()}`, 40, 72)
                    pdf.text(`STATUS  : ACTIVE`, 40, 79)
                    pdf.text(`ROLE    : ${qrModal.role === 'VOLUNTEER' ? 'REGISTRAR' : qrModal.role === 'ADMIN' ? 'ADMINISTRATOR' : 'ADJUDICATOR'}`, 40, 86)

                    // Telemetry (Aligned to the right margin safely)
                    pdf.setFontSize(10)
                    pdf.setTextColor(100, 100, 100)
                    pdf.text('SYS.AUTH: REQUIRED', w - 40, 79, { align: 'right' })
                    pdf.text(`DATE: ${new Date().toLocaleDateString()}`, w - 40, 86, { align: 'right' })

                    // QR Box
                    const qrSize = 90
                    const qrX = (w - qrSize) / 2
                    const qrY = 115

                    pdf.addImage(dataUrl, 'PNG', qrX, qrY, qrSize, qrSize)

                    // URL fallback
                    pdf.setFontSize(7)
                    pdf.setTextColor(150, 150, 150)
                    pdf.text(qrModal.url, w / 2, qrY + qrSize + 15, { align: 'center' })

                    // Instructions
                    pdf.setFontSize(14)
                    pdf.setFont('courier', 'bold')
                    pdf.setTextColor(0, 0, 0)
                    pdf.text('OPERATIONAL PROTOCOL:', 40, 240)

                    pdf.setFontSize(11)
                    pdf.setFont('courier', 'normal')
                    pdf.setTextColor(50, 50, 50)
                    pdf.text('1. Scan this QR code using a mobile device or tablet camera.', 40, 250)
                    
                    const destination = qrModal.role === 'VOLUNTEER' ? 'Registrar Terminal' : qrModal.role === 'ADMIN' ? 'Admin Dashboard' : 'scoring dashboard'
                    pdf.text(`2. You will be securely routed to the ${destination}.`, 40, 257)
                    
                    pdf.text('3. Do not share this pass. It contains a secure access token.', 40, 264)
                    pdf.text('4. This token will automatically expire upon event completion.', 40, 271)

                    pdf.save(`Resoenance_Access_${qrModal.judgeId.substring(0, 8)}.pdf`)
                  }
                }}
                className="flex-1 bg-gold text-black uppercase tracking-widest text-[10px] py-3 font-bold hover:bg-gold/80 transition-colors"
              >
                Download PDF
              </button>
              <button
                onClick={() => setQrModal(null)}
                className="flex-1 border border-line text-muted uppercase tracking-widest text-[10px] py-3 hover:text-white transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
