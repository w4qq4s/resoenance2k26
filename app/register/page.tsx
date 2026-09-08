import { db } from '@/lib/db'
import RegisterForm from './form'

export const revalidate = 60 // Cache this page at the Edge CDN for 60 seconds

export default async function RegisterPage() {
  const events = await db.event.findMany({
    orderBy: { time: 'asc' }
  })

  return (
    <main className="mission-site min-h-screen bg-background text-foreground pb-20 relative flex flex-col justify-center">
      <div className="noise-overlay" aria-hidden="true" />
      <div className="starfield" aria-hidden="true">
        <div className="star star-bright" style={{ '--size': '3px', top: '20%', left: '15%', '--dur': '3s', '--delay': '0s' } as React.CSSProperties} />
        <div className="star" style={{ '--size': '2px', top: '70%', left: '80%', '--dur': '4s', '--delay': '1s' } as React.CSSProperties} />
        <div className="star star-bright" style={{ '--size': '2px', top: '40%', left: '60%', '--dur': '2s', '--delay': '0.5s' } as React.CSSProperties} />
      </div>
      <div className="hero-grid" aria-hidden="true" />
      
      <div className="max-w-3xl w-full mx-auto relative z-10 px-6 pt-20 md:pt-32">
        <div className="mb-12 border-l-2 border-gold pl-6">
          <h1 className="text-3xl md:text-4xl font-mono text-foreground mb-2 uppercase tracking-widest">
            Team <span className="text-gold">Registration</span>
          </h1>
          <p className="text-muted font-mono text-sm tracking-wide">Enter the Event Horizon. Secure your place.</p>
        </div>
        
        <div className="bg-surface/80 backdrop-blur-md border border-line p-5 md:p-10 shadow-2xl relative">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gold/50 to-transparent opacity-50" />
          <RegisterForm events={events} />
        </div>
      </div>
    </main>
  )
}
