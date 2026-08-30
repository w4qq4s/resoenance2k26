'use client'

import { useState } from 'react'
import { submitScore } from './actions'

type ScoreCriterion = {
  id: string
  label: string
  maxScore: number
}

type ExistingScore = {
  criterionId: string
  value: number
}

export default function ScoringForm({ 
  teamId, 
  eventId, 
  criteria,
  existingScores
}: { 
  teamId: string
  eventId: string
  criteria: ScoreCriterion[]
  existingScores: ExistingScore[]
}) {
  const [scores, setScores] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {}
    criteria.forEach(c => {
      const match = existingScores.find(es => es.criterionId === c.id)
      init[c.id] = match ? match.value : 0
    })
    return init
  })
  
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setSaved(false)
    
    const payload = Object.entries(scores).map(([criterionId, value]) => ({
      criterionId,
      value: Number(value)
    }))

    await submitScore({ teamId, eventId, scores: payload })
    setLoading(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const isComplete = Object.values(scores).every(s => s > 0)

  return (
    <form onSubmit={handleSubmit} className="mt-4 p-4 border border-line bg-surface/50 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {criteria.map(c => (
          <div key={c.id} className="space-y-2">
            <label className="text-[10px] text-gold tracking-widest uppercase flex justify-between">
              <span>{c.label}</span>
              <span className="text-muted">Max: {c.maxScore}</span>
            </label>
            <input 
              type="number"
              min="0"
              max={c.maxScore}
              step="0.5"
              required
              value={scores[c.id]}
              onChange={(e) => setScores({ ...scores, [c.id]: Number(e.target.value) })}
              className="w-full bg-background border border-line p-2 text-foreground focus:border-gold outline-none text-center font-mono"
            />
          </div>
        ))}
      </div>
      
      <div className="flex justify-between items-center pt-4 border-t border-line/50">
        <div className="text-xs tracking-widest">
          {saved ? <span className="text-green-400 uppercase">Scores Transmitted</span> : (
            <span className={isComplete ? "text-gold" : "text-muted"}>
              Total: {Object.values(scores).reduce((a, b) => a + b, 0)}
            </span>
          )}
        </div>
        <button 
          type="submit" 
          disabled={loading}
          className="bg-gold/10 text-gold border border-gold px-6 py-2 text-xs tracking-widest uppercase hover:bg-gold hover:text-black transition-colors disabled:opacity-50"
        >
          {loading ? 'Submitting...' : (existingScores.length > 0 ? 'Update Scores' : 'Lock Scores')}
        </button>
      </div>
    </form>
  )
}
