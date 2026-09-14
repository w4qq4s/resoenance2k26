'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { addScoreCriterion, deleteScoreCriterion } from './actions'

type Criterion = { id: string; label: string; maxScore: number }
type EventWithCriteria = {
  id: string
  code: string
  name: string
  scoreCriteria: Criterion[]
}

export default function CriteriaManager({ events }: { events: EventWithCriteria[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [labels, setLabels] = useState<Record<string, string>>({})
  const [maxScores, setMaxScores] = useState<Record<string, number>>({})

  const handleAdd = async (eventId: string) => {
    const label = labels[eventId]?.trim()
    const maxScore = maxScores[eventId] || 10

    if (!label) {
      setError('Criterion label is required')
      return
    }

    setLoading(eventId)
    setError('')
    const res = await addScoreCriterion({ eventId, label, maxScore }) as { success?: boolean; error?: string }
    if (res.error) setError(res.error)
    else {
      setLabels({ ...labels, [eventId]: '' })
      setMaxScores({ ...maxScores, [eventId]: 10 })
      router.refresh()
    }
    setLoading(null)
  }

  const handleDelete = async (criterionId: string) => {
    setLoading(criterionId)
    setError('')
    const res = await deleteScoreCriterion({ criterionId }) as { success?: boolean; error?: string }
    if (res.error) setError(res.error)
    else {
      setSuccess('Criterion deleted successfully.')
      setTimeout(() => setSuccess(''), 4000)
      router.refresh()
    }
    setLoading(null)
  }

  return (
    <div className="space-y-8">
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

      {events.map(event => (
        <div key={event.id} className="border border-line bg-surface/80 p-6">
          <div className="flex items-center gap-3 mb-6 border-b border-line pb-4">
            <span className="text-[10px] text-gold tracking-widest bg-gold/10 px-2 py-1">{event.code}</span>
            <h3 className="text-foreground tracking-wide">{event.name}</h3>
            <span className="text-[10px] text-muted tracking-widest ml-auto">
              {event.scoreCriteria.length} {event.scoreCriteria.length === 1 ? 'CRITERION' : 'CRITERIA'}
            </span>
          </div>

          {/* Existing criteria */}
          {event.scoreCriteria.length > 0 ? (
            <div className="space-y-2 mb-6">
              {event.scoreCriteria.map(c => (
                <div key={c.id} className="flex justify-between items-center bg-background border border-line p-3 text-xs">
                  <div className="flex items-center gap-4">
                    <span className="text-foreground">{c.label}</span>
                    <span className="text-muted">MAX: <span className="text-gold">{c.maxScore}</span></span>
                  </div>
                  <button
                    onClick={() => handleDelete(c.id)}
                    disabled={loading === c.id}
                    className="text-red-400/70 hover:text-red-400 transition-colors disabled:opacity-50 tracking-widest uppercase"
                  >
                    {loading === c.id ? '...' : 'DELETE'}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted mb-6 border border-dashed border-line/50 p-3 text-center tracking-widest uppercase">
              No criteria defined. Judges won&apos;t be able to score this event.
            </p>
          )}

          {/* Add new criterion */}
          <div className="flex flex-col sm:flex-row gap-3 sm:items-end pt-4 border-t border-line/50">
            <div className="flex-1 space-y-1">
              <label className="text-[10px] text-muted tracking-widest uppercase">Criterion Label</label>
              <input
                type="text"
                placeholder="e.g. Innovation"
                value={labels[event.id] || ''}
                onChange={e => setLabels({ ...labels, [event.id]: e.target.value })}
                className="w-full bg-background border border-line p-2 text-xs focus:border-gold outline-none transition-colors"
              />
            </div>
            <div className="w-24 space-y-1">
              <label className="text-[10px] text-muted tracking-widest uppercase">Max</label>
              <input
                type="number"
                min="1"
                max="100"
                value={maxScores[event.id] || 10}
                onChange={e => setMaxScores({ ...maxScores, [event.id]: Number(e.target.value) })}
                className="w-full bg-background border border-line p-2 text-xs focus:border-gold outline-none transition-colors text-center"
              />
            </div>
            <button
              onClick={() => handleAdd(event.id)}
              disabled={loading === event.id}
              className="bg-line px-4 py-2 text-xs hover:bg-gold hover:text-black transition-colors disabled:opacity-50 tracking-widest h-[34px]"
            >
              {loading === event.id ? '...' : 'ADD'}
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
