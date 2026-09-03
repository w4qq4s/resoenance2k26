'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import ThemeToggle from './ThemeToggle'
import { Magnetic } from './Magnetic'

export default function GlobalThemeToggle() {
  const pathname = usePathname()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Only delay the theme toggle visibility on the home page during the boot screen
    if (pathname === '/') {
      const timer = setTimeout(() => setVisible(true), 2100)
      return () => clearTimeout(timer)
    } else {
      setVisible(true)
    }
  }, [pathname])

  return (
    <Magnetic>
      <ThemeToggle visible={visible} />
    </Magnetic>
  )
}
