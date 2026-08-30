import Link from 'next/link'
import { Magnetic } from '@/components/Magnetic'

export default function NotFound() {
  return (
    <main className="mission-site min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="noise-overlay" aria-hidden="true" />
      
      {/* Background elements */}
      <div className="scanlines" aria-hidden="true" />
      <div className="starfield" aria-hidden="true">
        {Array.from({ length: 40 }).map((_, i) => (
          <i 
            key={i} 
            className="star" 
            style={{ 
              left: `${Math.random() * 100}%`, 
              top: `${Math.random() * 100}%`, 
              '--size': `${1 + Math.random() * 2}px`, 
              '--delay': `${Math.random() * 5}s`, 
              '--dur': `${2 + Math.random() * 4}s` 
            } as React.CSSProperties} 
          />
        ))}
      </div>

      <div className="relative z-10 text-center flex flex-col items-center">
        <p className="eyebrow text-red-500 mb-6">CRITICAL ERROR // 404</p>
        
        <h1 className="hero-title">
          <em data-text="SIGNAL LOST">SIGNAL LOST</em>
        </h1>
        
        <p className="hero-sub mt-8 mb-12 max-w-md mx-auto">
          THE COORDINATES YOU REQUESTED DO NOT EXIST IN THIS SECTOR.<br/>
          COMMUNICATION LINK SEVERED.
        </p>

        <Magnetic>
          <Link href="/" className="cta">
            RETURN TO BASE <span>↗</span>
          </Link>
        </Magnetic>
      </div>

      <div className="telemetry absolute bottom-8 left-8 text-red-500/50 hidden md:flex flex-col gap-2 text-[10px]">
        <span>ERROR.CODE: 404_NOT_FOUND</span>
        <span>SYS.STATUS: <b className="text-red-500">OFFLINE</b></span>
      </div>
    </main>
  )
}
