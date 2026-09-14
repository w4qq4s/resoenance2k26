'use server'

import { Redis } from '@upstash/redis'
import { headers } from 'next/headers'

export async function pingViewer(isInitialLoad: boolean = false) {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN

  if (!redisUrl || !redisToken) return

  try {
    const headersList = await headers()
    const ip = headersList.get('x-forwarded-for') ?? '127.0.0.1'
    
    const redis = new Redis({
      url: redisUrl,
      token: redisToken,
    })

    // Set a key for this IP that expires in 120 seconds (2 minutes)
    await redis.setex(`viewer:${ip}`, 120, '1')

    if (isInitialLoad) {
      await redis.incr('total_page_views')
    }
  } catch (error) {
    console.error("Failed to ping viewer presence:", error)
  }
}

export async function getSiteMetrics() {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN

  if (!redisUrl || !redisToken) return { activeCount: 0, totalViews: 0 }

  try {
    const redis = new Redis({
      url: redisUrl,
      token: redisToken,
    })
    const keys = await redis.keys('viewer:*')
    const activeCount = keys.length
    
    const views = await redis.get('total_page_views')
    const totalViews = views ? parseInt(views as string, 10) : 0
    
    return { activeCount, totalViews }
  } catch (error) {
    console.error("Failed to fetch site metrics:", error)
    return { activeCount: 0, totalViews: 0 }
  }
}
