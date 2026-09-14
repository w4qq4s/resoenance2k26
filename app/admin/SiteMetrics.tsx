'use client'

import { Activity, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getSiteMetrics } from '@/app/actions'

export function SiteMetrics() {
  const [metrics, setMetrics] = useState({ activeCount: 0, totalViews: 0 })

  useEffect(() => {
    const fetchMetrics = async () => {
      const data = await getSiteMetrics()
      if (data) {
        setMetrics(data)
      }
    }

    fetchMetrics()
    const interval = setInterval(fetchMetrics, 5000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex items-center gap-4">
      {/* Active Viewers Badge */}
      <div className="flex items-center gap-2 bg-zinc-900/50 border border-zinc-800 px-4 py-1.5 w-fit">
        <div className="relative flex h-2 w-2">
          {metrics.activeCount > 0 && (
            <span className="animate-ping absolute inline-flex h-full w-full bg-emerald-400 opacity-75"></span>
          )}
          <span className={`relative inline-flex h-2 w-2 ${metrics.activeCount > 0 ? 'bg-emerald-500' : 'bg-zinc-500'}`}></span>
        </div>
        <span className="text-sm font-medium text-zinc-300 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-zinc-400" />
          {metrics.activeCount} Active Viewer{metrics.activeCount !== 1 && 's'}
        </span>
      </div>

      {/* Total Views Badge */}
      <div className="flex items-center gap-2 bg-zinc-900/50 border border-zinc-800 px-4 py-1.5 w-fit">
        <span className="text-sm font-medium text-zinc-300 flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-zinc-400" />
          {metrics.totalViews.toLocaleString()} Total Views
        </span>
      </div>
    </div>
  )
}
