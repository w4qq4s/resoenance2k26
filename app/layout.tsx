import { Analytics } from '@vercel/analytics/next'
import { Space_Grotesk, Space_Mono, Sora } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import { EasterEgg } from '@/components/EasterEgg'
import GlobalThemeToggle from '@/components/GlobalThemeToggle'
import { ViewTracker } from '@/components/ViewTracker'
import './globals.css'
import "@uploadthing/react/styles.css"

const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-geist', weight: ['300', '400', '500', '600', '700'] })
const spaceMono = Space_Mono({ subsets: ['latin'], variable: '--font-mono-face', weight: ['400', '700'] })
const sora = Sora({ subsets: ['latin'], variable: '--font-sora', weight: ['300', '400', '600', '700'] })

export const metadata: Metadata = {
  /* ── Core ─────────────────────────────────────────────────────── */
  title: {
    default: 'Resoenance 2026 — Engineering Day, St Aloysius Deemed to be University',
    template: '%s · Resoenance 2026',
  },
  description:
    'Resoenance 2026 is the annual Engineering Day of St Aloysius Deemed to be University, School of Engineering, Mangaluru. Seven competitive events — Cascade, Reel Making Competition, SOEark TANK, KartKraft, Event Horizon, Load Till It Folds, and MindForge — on 15 September 2026.',
  keywords: [
    'Resoenance 2026',
    'Engineering Day',
    'St Aloysius Deemed to be University',
    'School of Engineering Mangaluru',
    'Cascade',
    'Reel Making Competition',
    'KartKraft RC car race',
    'SOEark TANK pitch competition',
    'MindForge quiz',
    'Load Till It Folds bridge building',
    'Event Horizon science exhibition',
    'college fest Mangaluru 2026',
    'engineering college event Karnataka',
  ],
  authors: [{ name: 'Waqqas Hejazi' }],
  creator: 'Waqqas Hejazi',
  publisher: 'School of Engineering, St Aloysius Deemed to be University',

  /* ── Canonical & robots ────────────────────────────────────────── */
  alternates: {
    canonical: 'https://www.soe-fest.in',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },

  /* ── Open Graph ────────────────────────────────────────────────── */
  openGraph: {
    type: 'website',
    url: 'https://www.soe-fest.in',
    siteName: 'Resoenance 2026',
    title: 'Resoenance 2026 — Engineering Day · St Aloysius Deemed to be University',
    description:
      'Seven competitive events. One day. 15 September 2026 — Cascade, Reel Making Competition, SOEark TANK, KartKraft, Event Horizon, Load Till It Folds & MindForge. Register now.',
    locale: 'en_IN',
    images: [
      {
        url: 'https://www.soe-fest.in/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Resoenance 2026 — Engineering Day at St Aloysius Deemed to be University',
      },
    ],
  },

  /* ── Twitter / X Card ─────────────────────────────────────────── */
  twitter: {
    card: 'summary_large_image',
    title: 'Resoenance 2026 — Engineering Day · St Aloysius',
    description:
      'Gaming, pitching, RC racing, quiz, bridge-building & science exhibition. Engineering Day 2026 — 15 Sep, Mangaluru.',
    images: ['https://www.soe-fest.in/og-image.png'],
  },

  /* ── Icons ─────────────────────────────────────────────────────── */
  icons: {
    icon: [
      { url: '/favicon.ico',        sizes: 'any' },
      { url: '/favicon-16x16.png',  sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png',  sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    other: [
      { rel: 'manifest', url: '/site.webmanifest' },
    ],
  },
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
      <body className={`${spaceGrotesk.variable} ${spaceMono.variable} ${sora.variable} antialiased`}>
        <ViewTracker />
        <EasterEgg />
        {children}
        <GlobalThemeToggle />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}