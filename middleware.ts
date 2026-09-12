import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const redisUrl = process.env.UPSTASH_REDIS_REST_URL
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN

let redis: Redis | null = null;
let loginRatelimit: Ratelimit | null = null;

if (redisUrl && redisToken) {
  redis = new Redis({
    url: redisUrl,
    token: redisToken,
  })

  // 50 requests per minute for login to support fast volunteer login on-site
  loginRatelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(50, '1 m'),
  })
}

export async function middleware(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') ?? '127.0.0.1'

  // Rate limit login
  if (request.nextUrl.pathname.startsWith('/api/auth/callback/credentials')) {
    if (loginRatelimit) {
      const { success } = await loginRatelimit.limit(`login_${ip}`)
      if (!success) {
        return new NextResponse('Too Many Requests - Try again later', { status: 429 })
      }
    } else {
      console.warn('Upstash Redis not configured. Login rate limiting is disabled.')
    }
  }


  return NextResponse.next()
}

export const config = {
  matcher: [
    '/api/auth/callback/credentials'
  ],
}
