import { Analytics } from '@vercel/analytics/next'
import { Geist, Geist_Mono, Sora } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import LenisProvider from './lenis-provider'
import { EasterEgg } from '@/components/EasterEgg'
import GlobalThemeToggle from '@/components/GlobalThemeToggle'
import 'lenis/dist/lenis.css'
import './globals.css'
import "@uploadthing/react/styles.css"

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-mono-face' })
const sora = Sora({ subsets: ['latin'], variable: '--font-sora' })

export const metadata: Metadata = {
  title: 'Resoenance — School of Engineering',
  description: 'An experience beyond the ordinary. Enter the Event Horizon at School of Engineering.',
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#050608',
  userScalable: false,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="bg-background" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var key='resoenance-theme';var stored=localStorage.getItem(key);var theme=stored==='light'||stored==='dark'?stored:(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme;}catch(e){}})();` }} />
      </head>
      <body className={`${geist.variable} ${geistMono.variable} ${sora.variable} antialiased`}>
        <EasterEgg />
        <LenisProvider>{children}</LenisProvider>
        <GlobalThemeToggle />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}