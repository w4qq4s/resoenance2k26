import { Redis } from '@upstash/redis'
import { Activity, Users } from 'lucide-react'

export async function SiteMetrics() {
  let activeCount = 0
  let totalViews = 0
  
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN

  if (redisUrl && redisToken) {
    try {
      const redis = new Redis({
        url: redisUrl,
        token: redisToken,
      })
      const keys = await redis.keys('viewer:*')
      activeCount = keys.length
      
      const views = await redis.get('total_page_views')
      totalViews = views ? parseInt(views as string, 10) : 0
    } catch (error) {
      console.error("Failed to fetch site metrics:", error)
    }
  }

  return (
    <div className="flex items-center gap-4">
      {/* Active Viewers Badge */}
      <div className="flex items-center gap-2 bg-zinc-900/50 border border-zinc-800 rounded-full px-4 py-1.5 w-fit">
        <div className="relative flex h-2 w-2">
          {activeCount > 0 && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          )}
          <span className={`relative inline-flex rounded-full h-2 w-2 ${activeCount > 0 ? 'bg-emerald-500' : 'bg-zinc-500'}`}></span>
        </div>
        <span className="text-sm font-medium text-zinc-300 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-zinc-400" />
          {activeCount} Active Viewer{activeCount !== 1 && 's'}
        </span>
      </div>

      {/* Total Views Badge */}
      <div className="flex items-center gap-2 bg-zinc-900/50 border border-zinc-800 rounded-full px-4 py-1.5 w-fit">
        <span className="text-sm font-medium text-zinc-300 flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-zinc-400" />
          {totalViews.toLocaleString()} Total Views
        </span>
      </div>
    </div>
  )
}
