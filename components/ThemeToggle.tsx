'use client'

import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'

const themeStorageKey = 'resoenance-theme'
type Theme = 'dark' | 'light'

export default function ThemeToggle({ visible = true }: { visible?: boolean }) {
  const [theme, setTheme] = useState<Theme | null>(null)
  
  useEffect(() => {
    const root = document.documentElement
    const storedTheme = window.localStorage.getItem(themeStorageKey)
    const systemTheme: Theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
    const initialTheme = storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : (root.dataset.theme === 'light' || root.dataset.theme === 'dark' ? root.dataset.theme : systemTheme)
    
    setTheme(initialTheme)

    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)')
    const onSystemThemeChange = (event: MediaQueryListEvent) => {
      if (window.localStorage.getItem(themeStorageKey)) return
      setTheme(event.matches ? 'light' : 'dark')
    }
    mediaQuery.addEventListener('change', onSystemThemeChange)
    
    return () => {
      mediaQuery.removeEventListener('change', onSystemThemeChange)
    }
  }, [])

  useEffect(() => {
    if (theme === null) return
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    window.localStorage.setItem(themeStorageKey, theme)
  }, [theme])

  const isLightTheme = theme === 'light'

  return (
    <button 
      type="button" 
      className={`theme-toggle ${visible ? 'visible' : ''}`} 
      onClick={() => setTheme(isLightTheme ? 'dark' : 'light')} 
      aria-label={`Switch to ${isLightTheme ? 'dark' : 'light'} theme`} 
      aria-pressed={isLightTheme}
    >
      <span className="theme-toggle-track">
        <span className="theme-toggle-thumb">
          {isLightTheme ? <Moon size={10} strokeWidth={2.4} /> : <Sun size={10} strokeWidth={2.4} />}
        </span>
      </span>
      <span className="theme-toggle-label">{isLightTheme ? 'DARK' : 'LIGHT'}</span>
    </button>
  )
}
