'use client'

import { ReactLenis } from 'lenis/react'

export default function LenisProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <ReactLenis
      root
      options={{
        anchors: true,
        autoRaf: true,
        lerp: 0.09,
        smoothWheel: true,
        stopInertiaOnNavigate: true,
      }}
    >
      {children}
    </ReactLenis>
  )
}
