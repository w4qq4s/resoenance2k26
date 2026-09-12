'use client'

import { signIn } from 'next-auth/react'
import { useState } from 'react'

export default function RegistrarLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const result = await signIn('credentials', {
      redirect: false,
      email,
      password,
    })

    if (result?.error) {
      setError('Invalid credentials')
      setLoading(false)
    } else {
      window.location.href = '/registrar'
    }
  }

  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-surface p-8 border border-line">
        <h1 className="text-2xl font-mono text-gold mb-2 tracking-widest uppercase">Registrar Portal</h1>
        <p className="text-muted text-sm font-mono mb-8">Authorized volunteers only.</p>
        
        {error && <div className="mb-4 text-xs text-red-400 bg-red-400/10 border border-red-400/30 p-3">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2 font-mono">
            <label className="text-xs text-gold tracking-widest uppercase">Email ID</label>
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-background border border-line p-3 text-foreground focus:border-gold outline-none"
              required
            />
          </div>

          <div className="space-y-2 font-mono">
            <label className="text-xs text-gold tracking-widest uppercase">Passcode</label>
            <input 
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-background border border-line p-3 text-foreground focus:border-gold outline-none"
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-gold/10 text-gold border border-gold p-4 font-mono text-sm tracking-widest uppercase hover:bg-gold hover:text-black transition-colors disabled:opacity-50"
          >
            {loading ? 'AUTHENTICATING...' : 'ACCESS DASHBOARD'}
          </button>
        </form>
      </div>
    </main>
  )
}
