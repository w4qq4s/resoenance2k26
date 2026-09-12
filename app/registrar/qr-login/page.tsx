'use client'

import { signIn } from 'next-auth/react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect, useState, Suspense } from 'react'

function QRLoginContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get('token')
  const [status, setStatus] = useState('Authenticating...')

  useEffect(() => {
    if (!token) {
      setStatus('No token provided. Please scan a valid QR code.')
      return
    }

    const authenticate = async () => {
      try {
        const result = await signIn('credentials', {
          qrToken: token,
          redirect: false
        })

        if (result?.error) {
          setStatus('Authentication failed. The QR code may be invalid or expired.')
        } else {
          setStatus('Success! Redirecting...')
          router.push('/registrar')
        }
      } catch (err) {
        setStatus('An unexpected error occurred.')
      }
    }

    authenticate()
  }, [token, router])

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="bg-surface border border-line p-8 max-w-sm w-full text-center shadow-2xl">
        <div className="mb-6 flex justify-center">
          <div className="w-12 h-12 border-2 border-gold border-t-transparent rounded-full animate-spin"></div>
        </div>
        <h2 className="text-xl text-gold tracking-widest uppercase mb-2">Connecting</h2>
        <p className="text-sm text-muted">{status}</p>
        
        {status.includes('failed') || status.includes('No token') || status.includes('error') ? (
          <button 
            onClick={() => router.push('/registrar/login')}
            className="mt-6 bg-line px-4 py-2 hover:bg-gold hover:text-black transition-colors text-xs uppercase tracking-widest"
          >
            Go to Manual Login
          </button>
        ) : null}
      </div>
    </div>
  )
}

export default function QRLogin() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center"><p className="text-gold uppercase tracking-widest">Loading...</p></div>}>
      <QRLoginContent />
    </Suspense>
  )
}
