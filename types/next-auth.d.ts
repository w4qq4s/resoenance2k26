import 'next-auth'
import 'next-auth/jwt'

declare module 'next-auth' {
  interface User {
    id: string
    role: 'ADMIN' | 'JUDGE' | 'VOLUNTEER'
  }
  interface Session {
    user: {
      id: string
      email: string
      role: 'ADMIN' | 'JUDGE' | 'VOLUNTEER'
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: 'ADMIN' | 'JUDGE' | 'VOLUNTEER'
  }
}
