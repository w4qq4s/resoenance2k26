'use client'

import { ArrowUp, Moon, Sun } from 'lucide-react'
import { useLenis } from 'lenis/react'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Magnetic } from '../components/Magnetic'
import Image from 'next/image'

type EventItem = {
  name: string
  category: string
  time: string
  description: string
  code: string
  teamSize: string
  eligibility: string
  rules: string[]
  contact?: string
  subtitle?: string
}
type ScheduleItem = { time: string; title: string; type: string }

const events: EventItem[] = [
  {
    code: 'EVT-01', name: 'Business Battle', category: 'ENTREPRENEURSHIP', time: '15:00 — 18:00',
    subtitle: 'Presented by the Entrepreneurs\u2019 Club',
    description: 'An interactive business simulation. Lead a fictional company through escalating challenges — make decisions under pressure, manage limited resources, and defend your strategy before judges.',
    teamSize: '2 — 4', eligibility: 'School, PUC, Diploma',
    rules: [
      'Each team is assigned a fictional company by the organizers.',
      'Decisions must be made within the given time and justified to judges.',
      'Decisions may create consequences affecting later rounds.',
      'No phones, internet, AI tools, or external assistance during rounds.',
      'Judges\u2019 decision is final and binding.',
    ],
    contact: 'Aahil Sheikh — +91 9633382510 — aahilwork25@gmail.com / Chinmaya Krishna U — +91 97781 82976 — chinkris30@gmail.com',
  },
  {
    code: 'EVT-02', name: 'Gaming Tournament', category: 'GAMING', time: '11:00 — 15:00',
    subtitle: 'CODM & BGMI',
    description: 'A competitive mobile gaming tournament featuring Call of Duty: Mobile (5v5) and BGMI (4v4). Official clients only — no mods, no second chances.',
    teamSize: '4 — 5', eligibility: 'Open to all',
    rules: [
      'CODM: 5 players per team. Modes — TDM, Hardpoint, Search & Destroy.',
      'BGMI: 4 players per team. Mode — Team Deathmatch.',
      'No substitution once the competition begins.',
      'Only official, unmodified game clients allowed.',
      'Mod APKs, cheats, or unauthorized software → direct disqualification.',
      'Tournament Officials\u2019 decision on rule violations is final.',
    ],
    contact: 'Henson Pinto — 8971704535',
  },
  {
    code: 'EVT-03', name: 'Load Till It Folds', category: 'ENGINEERING', time: '13:00 — 17:00',
    subtitle: 'Strength Has a Limit — Find Yours',
    description: 'Design and construct a bridge model from non-metallic materials. Then watch it break. Evaluated on innovation, structural performance, and creativity.',
    teamSize: '1 — 4', eligibility: 'Open to all',
    rules: [
      'One bridge model per team, constructed within competition time.',
      'Materials: wood, paper, cardboard, foam, rubber, string — no metals.',
      'Popsicle sticks and wooden sticks provided. Bring additional materials if needed.',
      'Innovation encouraged: earthquake-resistant, lightweight, solar-powered, sustainable.',
      'Must comply with organizer-specified dimensions.',
      'Unlisted materials require organizer approval.',
    ],
    contact: 'Mohammed Safaf — 6363870898 — safafibm@gmail.com',
  },
  {
    code: 'EVT-04', name: 'Event Horizon', category: 'SCIENCE', time: '10:00 — 17:00',
    subtitle: 'Interstellar: Beyond the Known',
    description: 'Present a scientific or engineering project — a working model that demonstrates real knowledge, innovation, and practical application.',
    teamSize: '2 — 4', eligibility: 'PUC & Diploma',
    rules: [
      'One project or working model per team.',
      'Must be able to explain and demonstrate the project to judges.',
      'Bring all required materials and equipment.',
      'No plagiarism or copied projects without significant original contribution.',
      'Hazardous materials, explosives, and unsafe demonstrations are prohibited.',
      'Follow the allotted setup and presentation time.',
    ],
    contact: 'Aaron Kenneth Dsouza — 9945875331 — aaronkennethdsouzaed@gmail.com',
  },
  {
    code: 'EVT-05', name: 'KartKraft', category: 'FABRICATION', time: '11:00 — 16:00',
    subtitle: 'Craft Your Kart, Conquer the Track',
    description: 'Build a remote-controlled kart from scratch and race it through an obstacle course. No pre-built chassis — fabricate everything yourself.',
    teamSize: '1 — 4', eligibility: 'Open to all',
    rules: [
      'Self-fabricated karts only — no pre-built RC chassis kits.',
      'Max dimensions: 25cm (L) × 20cm (W) × 15cm (H).',
      'Control via RF or Bluetooth module.',
      'Battery powered only, up to 12V.',
      'Clear all obstacles without incurring penalties.',
    ],
    contact: 'Henson Pinto — 8971704535 / Kenneth D\u2019souza — 6360048503',
  },
  {
    code: 'EVT-06', name: 'MindForge', category: 'QUIZ', time: '10:00 — 13:00',
    subtitle: 'Presented by MindQuest',
    description: 'An engineering-themed quiz covering technology, innovation, and everything in between. Two minds per team. No devices, no notes — just what you know.',
    teamSize: '2', eligibility: 'PU & Diploma',
    rules: [
      'Exactly 2 participants per team.',
      'No phones, smartwatches, internet, books, or notes.',
      'Negative marking announced before each round if applicable.',
      'Ties resolved with a tie-breaker round.',
      'Quizmaster\u2019s decision is final and binding.',
      'Carry a valid college/ID card. Report 15–30 min before the event.',
    ],
  },
]

const schedule: ScheduleItem[] = [
  { time: '09:00', title: 'Gates open / signal acquired', type: 'ARRIVAL' },
  { time: '10:00', title: 'Event Horizon & MindForge begin', type: 'SCIENCE / QUIZ' },
  { time: '11:00', title: 'Gaming Tournament & KartKraft open', type: 'GAMING / FABRICATION' },
  { time: '13:00', title: 'Load Till It Folds begins', type: 'ENGINEERING' },
  { time: '15:00', title: 'Business Battle / Entrepreneurs\u2019 Club', type: 'ENTREPRENEURSHIP' },
  { time: '17:00', title: 'Event Horizon closes', type: 'SCIENCE' },
  { time: '18:00', title: 'Transmission / after-dark', type: 'CLOSING' },
]


const navItems = ['MISSION', 'EVENTS', 'SCHEDULE', 'VENUE', 'SPONSORS']
const heroTitle = 'RESOENANCE'
const themeStorageKey = 'resoenance-theme'
type Theme = 'dark' | 'light'

export default function Page() {
  const [booting, setBooting] = useState(true)
  const [eventModal, setEventModal] = useState<number | null>(null)
  const [velocity, setVelocity] = useState(0)
  const [activeSection, setActiveSection] = useState('MISSION')
  const [progress, setProgress] = useState(0)
  const [pointer, setPointer] = useState({ x: 50, y: 50 })
  const [theme, setTheme] = useState<Theme | null>(null)
  const lenis = useLenis()

  const starfield = useMemo(() => {
    let s = 42
    const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
    return Array.from({ length: 55 }, () => ({ x: r() * 100, y: r() * 100, s: 1 + r() * 2, d: r() * 6, t: 2 + r() * 4, b: r() > 0.82 }))
  }, [])

  const shootingStars = useMemo(() => {
    let s = 123
    const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
    return Array.from({ length: 4 }, () => ({
      top: -10 + r() * 40,
      left: 10 + r() * 70,
      delay: r() * 20, // Much longer delay between stars
      dur: 4.5 + r() * 4, // Slower fall time (4.5s to 8.5s)
      angle: 45 + r() * 25 // Sweeping angles (45 to 70 degrees)
    }))
  }, [])

  const onTitleMove = useCallback((e: React.MouseEvent<HTMLHeadingElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`)
    e.currentTarget.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    const storedTheme = window.localStorage.getItem(themeStorageKey)
    const systemTheme: Theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
    const initialTheme = storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : (root.dataset.theme === 'light' || root.dataset.theme === 'dark' ? root.dataset.theme : systemTheme)
    // The inline script in layout.tsx already applied this theme to <html> before hydration,
    // so we only need to sync React state here — writing it again would cause a flash.
    setTheme(initialTheme)

    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)')
    const onSystemThemeChange = (event: MediaQueryListEvent) => {
      if (window.localStorage.getItem(themeStorageKey)) return // respect explicit user choice
      setTheme(event.matches ? 'light' : 'dark')
    }
    mediaQuery.addEventListener('change', onSystemThemeChange)

    const timer = window.setTimeout(() => setBooting(false), 2100)
    const revealObserver = new IntersectionObserver((entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('is-visible')), { threshold: 0.12 })
    document.querySelectorAll('[data-reveal]').forEach((element) => revealObserver.observe(element))
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max ? window.scrollY / max : 0)
      setVelocity(Math.min(99, Math.round(window.scrollY / 72)))
      const sections = navItems.map((item) => document.getElementById(item.toLowerCase()))
      const current = sections.reduce((found, section) => section && section.getBoundingClientRect().top < 180 ? section.id : found, 'mission')
      setActiveSection(current.toUpperCase())
    }
    onScroll()
    const onPointer = (event: PointerEvent) => {
      setPointer({ x: (event.clientX / window.innerWidth) * 100, y: (event.clientY / window.innerHeight) * 100 })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => { window.clearTimeout(timer); revealObserver.disconnect(); window.removeEventListener('scroll', onScroll); window.removeEventListener('pointermove', onPointer); mediaQuery.removeEventListener('change', onSystemThemeChange) }
  }, [])

  useEffect(() => {
    if (theme === null) return // initial resolution effect hasn't run yet; avoid overwriting the pre-hydration theme
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    window.localStorage.setItem(themeStorageKey, theme)
  }, [theme])

  useEffect(() => {
    if (eventModal !== null) {
      lenis?.stop()
      document.body.style.overflow = 'hidden'
    } else {
      lenis?.start()
      document.body.style.overflow = ''
    }
    return () => {
      lenis?.start()
      document.body.style.overflow = ''
    }
  }, [eventModal, lenis])

  const modalEvent = eventModal !== null ? events[eventModal] : null
  const goTo = (id: string) => {
    const target = `#${id.toLowerCase()}`
    const element = document.getElementById(id.toLowerCase())
    if (lenis) {
      lenis.scrollTo(target)
      return
    }
    element?.scrollIntoView({ behavior: 'smooth' })
  }
  const scrollToTop = () => {
    if (lenis) {
      lenis.scrollTo(0)
      return
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const showBackToTop = progress > 0.18
  const isLightTheme = theme === 'light'

  return (
    <main className={`mission-site ${!booting ? 'is-ready' : ''}`} style={{ '--scroll': progress, '--drift': `${progress * 100}vw` } as React.CSSProperties}>
      <div className="scroll-progress-bar" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <div className="noise-overlay" aria-hidden="true" />
      {booting && <div className="boot-screen" role="status"><div className="boot-inner"><p className="eyebrow">SCHOOL OF ENGINEERING, ST ALOYSIUS DEEMED TO BE UNIVERSITY // SYSTEM 024-A</p><h1>INITIALIZING<br /><span>RESOENANCE</span></h1><div className="boot-lines"><p>ASTRO NAVIGATION <b>OK</b></p><p>EVENT DATABASE <b>OK</b></p><p>COMMUNICATION LINK <b>OK</b></p></div><div className="boot-progress"><i /><span>READY / 100%</span></div><button onClick={() => setBooting(false)}>SKIP INITIALIZATION ↗</button></div></div>}

      <header className="topbar">
        <Magnetic>
          <a href="#" className="flex items-center justify-center opacity-80 hover:opacity-100 transition-opacity">
            <Image 
              src={isLightTheme ? "/aloysius_logo.png" : "/aloysius_logo_dark.png"} 
              alt="St Aloysius Logo" 
              width={160} 
              height={48} 
              className="h-10 w-auto object-contain"
              priority
            />
          </a>
        </Magnetic>
        <nav aria-label="Primary navigation">{navItems.map((item) => <Magnetic key={item}><button className={activeSection === item ? 'active' : ''} onClick={() => goTo(item)}>{item}</button></Magnetic>)}</nav>
        <Magnetic><a className="register-link" href="#register">REGISTER <span>↗</span></a></Magnetic>
      </header>
      <Magnetic><button type="button" className={`theme-toggle ${!booting ? 'visible' : ''}`} onClick={() => setTheme(isLightTheme ? 'dark' : 'light')} aria-label={`Switch to ${isLightTheme ? 'dark' : 'light'} theme`} aria-pressed={isLightTheme}><span className="theme-toggle-track"><span className="theme-toggle-thumb">{isLightTheme ? <Moon size={10} strokeWidth={2.4} /> : <Sun size={10} strokeWidth={2.4} />}</span></span><span className="theme-toggle-label">{isLightTheme ? 'DARK' : 'LIGHT'}</span></button></Magnetic>
      <div className="side-rail" aria-hidden="true"><span>MISSION CONTROL / LIVE</span><span>SCROLL TO TRAVERSE</span><span>{String(Math.round(progress * 100)).padStart(2, '0')}%</span></div>
      <div className="orbital-field" style={{ '--pointer-x': `${pointer.x}%`, '--pointer-y': `${pointer.y}%` } as React.CSSProperties} aria-hidden="true">
        <div className="field-ring field-ring-a" /><div className="field-ring field-ring-b" /><div className="field-ring field-ring-c" />
        {navItems.map((item, index) => <button key={item} className={`field-marker field-marker-${index} ${activeSection === item ? 'active' : ''}`} onClick={() => goTo(item)} tabIndex={-1}><span /><b>{String(index + 1).padStart(2, '0')}</b></button>)}
        <i className="field-signal signal-one" /><i className="field-signal signal-two" /><i className="field-signal signal-three" />
      </div>

      <div className="ambient-particles" aria-hidden="true">{Array.from({ length: 6 }).map((_, i) => <i key={i} className={`particle particle-${i}`} />)}</div>
      <section id="mission" className="hero scene"><div className="scanlines" aria-hidden="true" /><div className="starfield" style={{ '--pointer-x': `${pointer.x}%`, '--pointer-y': `${pointer.y}%` } as React.CSSProperties} aria-hidden="true">{starfield.map((st, i) => <i key={i} className={`star${st.b ? ' star-bright' : ''}`} style={{ left: `${st.x}%`, top: `${st.y}%`, '--size': `${st.s}px`, '--delay': `${st.d}s`, '--dur': `${st.t}s` } as React.CSSProperties} />)}{shootingStars.map((st, i) => <div key={`ss-${i}`} className="shooting-star" style={{ top: `${st.top}%`, left: `${st.left}%`, '--delay': `${st.delay}s`, '--dur': `${st.dur}s`, '--angle': `${st.angle}deg` } as React.CSSProperties} />)}</div><div className="hero-grid" /><div className="telemetry hero-telemetry"><span>LAT 12°58′N</span><span>LONG 77°35′E</span><span>SYS.STATUS <b>ONLINE</b></span></div><div className="hero-copy"><p className="eyebrow !text-[0.85rem] md:!text-[1rem] !tracking-[0.2em] mb-4 text-gold/90 font-semibold drop-shadow-md">SCHOOL OF ENGINEERING PRESENTS</p><h1 className="hero-title" onMouseMove={onTitleMove}><em data-text={heroTitle}>{heroTitle}</em></h1><p className="hero-sub">AN EXPERIENCE<br />BEYOND THE ORDINARY</p></div><div className="scroll-cue"><span className="scroll-line" /> SCROLL TO ENTER</div><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /></section>

      <section className="departure scene" data-reveal><div className="section-label">SCENE 01 / DEPARTURE</div><div className="departure-copy"><p className="eyebrow">THE SIGNAL IS ACTIVE</p><h2>Leave the<br /><span>familiar</span> behind.</h2><p>Somewhere between the known and the impossible, a new frequency is waiting. Follow it.</p></div><div className="telemetry telemetry-card"><span>MISSION ID <b>024-A</b></span><span>SIGNAL <b className="signal">ACTIVE</b></span><span>VELOCITY <b>{velocity}.42 KM/S</b></span><span>DISTANCE <b>384291 KM</b></span></div></section>

      <section id="events" className="events scene" data-reveal><div className="section-heading"><p className="eyebrow">SCENE 02 / EVENT SYSTEM</p><h2>Find your <em>orbit.</em></h2><p className="section-intro">Six frequencies. One event horizon. Select a signal to lock your coordinates.</p></div><div className="event-grid">{events.map((event, index) => <button key={event.code} className="event-card" onClick={() => setEventModal(index)}><span className="event-card-index">{event.code}</span><small>{event.category}</small><strong>{event.name}</strong><span className="event-card-time">{event.time}</span><span className="event-card-arrow">↗</span></button>)}</div></section>

      {eventModal !== null && modalEvent && <div className="event-overlay" onClick={() => setEventModal(null)}><div className="event-window" data-lenis-prevent="true" onClick={(e) => e.stopPropagation()}><div className="event-window-bar"><span className="event-window-dot" /><span className="event-window-dot" /><span className="event-window-dot" /><span className="event-window-title">{modalEvent.code} / {modalEvent.category}</span><button className="event-window-close" onClick={() => setEventModal(null)}>×</button></div><div className="event-window-body"><h3>{modalEvent.name}</h3>{modalEvent.subtitle && <p className="eyebrow" style={{ marginBottom: '1rem' }}>{modalEvent.subtitle}</p>}<p className="event-window-desc">{modalEvent.description}</p><div className="event-window-grid"><div><span className="eyebrow">TIME WINDOW</span><p>{modalEvent.time}</p></div><div><span className="eyebrow">TEAM SIZE</span><p>{modalEvent.teamSize}</p></div><div><span className="eyebrow">ELIGIBILITY</span><p>{modalEvent.eligibility}</p></div><div><span className="eyebrow">ENTRY FEE</span><p>Free</p></div></div><div className="event-window-section"><span className="eyebrow">RULES & REGULATIONS</span><ul>{modalEvent.rules.map((rule, i) => <li key={i}>{rule}</li>)}</ul></div>{modalEvent.contact && <div className="event-window-section"><span className="eyebrow">CONTACT</span><p>{modalEvent.contact}</p></div>}<div className="event-window-actions"><Magnetic><Link href="/register" className="cta">REGISTER FOR THIS EVENT <span>↗</span></Link></Magnetic></div></div></div></div>}

      <section id="schedule" className="schedule scene" data-reveal><div className="section-label">SCENE 03 / MISSION DATA</div><div className="schedule-layout"><div><p className="eyebrow">TRANSMISSION RECEIVED</p><h2>Every moment<br /><em>matters.</em></h2><p className="section-intro">Your flight plan through Resoenance. Keep your eyes on the timeline.</p></div><div className="timeline" aria-label="Event schedule">{schedule.map((item) => <div className="timeline-row" key={item.time}><time>{item.time}</time><div><small>{item.type}</small><p>{item.title}</p></div><span className="timeline-dot" /></div>)}</div></div></section>



      <section id="venue" className="venue scene" data-reveal><div className="venue-panel"><div className="section-label">SCENE 04 / COORDINATES</div><p className="eyebrow">YOUR DESTINATION</p><h2>School of<br /><em>Engineering</em></h2><p>Mangaluru, Karnataka<br />12°58′N 77°35′E</p><div className="venue-data"><span>GATES <b>09:00 IST</b></span><span>GRAVITY <b>1.0 G</b></span><span>STATUS <b className="signal">OPEN</b></span></div></div><div className="map-grid"><div className="map-crosshair">+</div><span className="map-label">NEW BLOCK / ENGINEERING BLOCK</span></div></section>

      <section id="sponsors" className="sponsors scene" data-reveal><p className="eyebrow">POWERED BY THE CURIOUS</p><h2>In good<br /><em>company.</em></h2><div className="sponsor-list"><span>ORBITAL / 01</span><span>MONOLITH / 02</span><span>VECTOR / 03</span><span>STELLAR / 04</span></div></section>

      <section id="register" className="register scene" data-reveal><div className="black-hole" aria-hidden="true"><div className="accretion" /><div className="singularity" /></div><div className="register-copy"><p className="eyebrow">FINAL TRANSMISSION / 0008</p><h2>See you<br />on the <em>other side.</em></h2><p>The coordinates are set. Your seat in the future is waiting.</p><Magnetic><Link href="/register" className="cta">INITIATE REGISTRATION <span>↗</span></Link></Magnetic></div></section>
      <button
        type="button"
        className={`back-to-top ${showBackToTop ? 'visible' : ''}`}
        onClick={scrollToTop}
        aria-label="Back to top"
      >
        <ArrowUp size={16} strokeWidth={2.25} />
        TOP
      </button>
      <footer><span>RESOENANCE / 024-A</span><span>School of Engineering, St Aloysius Deemed to be University</span><span>DESIGNED & BUILT BY <b className="colophon-name">WAQQAS HEJAZI</b></span><span>ALL SIGNALS RESERVED © 2026</span></footer>
    </main>
  )
}