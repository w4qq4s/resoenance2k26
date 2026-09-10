# Rate Limiting Configuration

The Resoenance application implements rate limiting on critical endpoints to prevent abuse, spam, and brute-force attacks. Rate limiting is powered by **Upstash Redis** and `@upstash/ratelimit`, tracking requests per IP address using the sliding window algorithm.

## Endpoints & Flows

### 1. Registration Flow
- **Endpoint:** Server Action (`submitRegistration`) triggered from `/register`
- **Limit:** 10 requests per 1 hour per IP (`slidingWindow(10, '1 h')`)
- **Purpose:** Prevents spam registrations and bot attacks from flooding the database with fake teams and participants.
- **Behavior:** If a user submits more than 10 registrations from the same IP within a one-hour window, the server action rejects the request and returns an error message: `"You are being rate limited, please try sometime later."` This is caught by the frontend UI and displayed to the user.

### 2. Administrator & Judge Login Flow
- **Endpoint:** NextAuth Credentials Callback at `/api/auth/callback/credentials`
- **Limit:** 5 requests per 1 minute per IP (`slidingWindow(5, '1 m')`)
- **Purpose:** Protects the admin and judge dashboards against brute-force password attacks and credential stuffing.
- **Behavior:** Enforced via Next.js Middleware. If more than 5 login attempts occur within 1 minute from the same IP, the middleware intercepts and blocks the request entirely with a `429 Too Many Requests` HTTP response.

## Technical Implementation Notes
- **Algorithm:** Both rate limiters utilize the **Sliding Window** algorithm provided by `@upstash/ratelimit`. This ensures smooth limiting without the edge-case spikes common in fixed-window algorithms.
- **IP Resolution:** Client IP addresses are extracted using the `x-forwarded-for` header. This correctly identifies client IPs even when deployed behind proxies or hosting platforms like Vercel.
- **Graceful Degradation:** If Upstash Redis environment variables (`UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`) are missing, the application logs a warning and degrades gracefully (bypassing the rate limits entirely) instead of crashing. This allows local development to proceed without requiring a Redis instance.
