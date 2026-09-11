'use client'

import { useEffect } from 'react'
import { pingViewer } from '@/app/actions'

export function ViewTracker() {
  useEffect(() => {
    // Ping immediately on load (true = counts towards total views)
    pingViewer(true)

    // Then ping every 60 seconds to keep the session alive (false = just updates active status)
    const interval = setInterval(() => {
      pingViewer(false)
    }, 60000)

    return () => clearInterval(interval)
  }, [])

  return null
}
