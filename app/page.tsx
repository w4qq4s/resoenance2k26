'use client'

import { ArrowUp } from 'lucide-react'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState, useRef } from 'react'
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
    code: 'EVT-01', name: 'SOEark TANK', category: 'ENTREPRENEURSHIP & INNOVATION', time: 'TBA',
    subtitle: "Don't just present an idea. Present a solution to a real problem.",
    description: 'Select a theme, identify a pressing real-world problem, and pitch an innovative, feasible, and impactful solution with functional prototypes, mockups, or slides to a panel of judges.',
    teamSize: '1 — 4', eligibility: 'Open to all registered students',
    rules: [
      'Open to all registered students competing individually or in teams of up to 4 members.',
      'Participants must maintain professional conduct, respect others, and take responsibility for managing time, backups, and required materials.',
      'Teams must select one provided theme (Healthcare & MedTech, Education & Gamified Learning, Campus & Community Tech, Sustainable Tech & Smart Systems, or Open Innovation) and independently identify a real-world problem.',
      'All work must be developed within the allotted ideation period.',
      'Internet, open-source resources, and AI tools are permitted for brainstorming, research, design, and content refinement.',
      'All ideas must be original or meaningfully developed by the team; plagiarism or falsely claiming someone else\'s work will result in immediate disqualification.',
      'Participants retain full ownership of their intellectual property.',
      'Core deliverables must clearly address: The Problem & User, The Solution & Innovation, and Feasibility & Impact.',
      'Presentation format: 5 minutes to present followed by 3 minutes for Q&A.',
      'Presentations can include slides, wireframes, mockups, or prototypes (fully functional prototypes are welcome but not mandatory).',
      'Evaluation criteria: Problem Identification (15%), Innovation & Originality (20%), Solution Quality (20%), Feasibility (15%), Social/Business Impact (15%), Scalability & Future Potential (5%), and Presentation & Q&A (10%).',
      'Judges\' decision is final; ties are broken by the highest Innovation & Originality score.'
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
      'All the required materials must be bought by the team.',
      'Innovation encouraged: earthquake-resistant, lightweight, solar-powered, sustainable.',
      'Must comply with organizer-specified dimensions.',
      'Unlisted materials require organizer approval.',
    ],
    contact: 'Mohammed Safaf — 6363870898 — safafibm@gmail.com / Grace  Dsouza — 7349152380',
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
  { time: 'TBA', title: 'SOEark TANK', type: 'ENTREPRENEURSHIP & INNOVATION' },
  { time: '17:00', title: 'Event Horizon closes', type: 'SCIENCE' },
  { time: '18:00', title: 'Transmission / after-dark', type: 'CLOSING' },
]


const navItems = ['MISSION', 'EVENTS', 'SCHEDULE', 'VENUE', 'SPONSORS']
const heroTitle = 'RESOENANCE'

export default function Page() {
  const [booting, setBooting] = useState(true)
  const [eventModal, setEventModal] = useState<number | null>(null)
  const [activeSection, setActiveSection] = useState('MISSION')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  const mainRef = useRef<HTMLElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const velocityRef = useRef<HTMLElement>(null)
  const backToTopRef = useRef<HTMLButtonElement>(null)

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

  const titleRect = useRef<DOMRect | null>(null)

  const onTitleEnter = useCallback((e: React.MouseEvent<HTMLHeadingElement>) => {
    titleRect.current = e.currentTarget.getBoundingClientRect()
  }, [])

  const onTitleMove = useCallback((e: React.MouseEvent<HTMLHeadingElement>) => {
    if (!titleRect.current) return
    const rect = titleRect.current
    e.currentTarget.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`)
    e.currentTarget.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => setBooting(false), 2100)

    const revealObserver = new IntersectionObserver((entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('is-visible')), { threshold: 0.12 })
    document.querySelectorAll('[data-reveal]').forEach((element) => revealObserver.observe(element))

    let scrollRafId: number
    const onScroll = () => {
      if (scrollRafId) cancelAnimationFrame(scrollRafId)
      scrollRafId = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight
        const scrollProgress = max ? window.scrollY / max : 0
        const currentVelocity = Math.min(99, Math.round(window.scrollY / 72))

        if (mainRef.current) {
          mainRef.current.style.setProperty('--scroll', scrollProgress.toString())
          mainRef.current.style.setProperty('--drift', `${scrollProgress * 100}vw`)
        }
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${scrollProgress})`
        }
        if (velocityRef.current) {
          velocityRef.current.textContent = `${currentVelocity}.42 KM/S`
        }
        if (backToTopRef.current) {
          if (scrollProgress > 0.18) backToTopRef.current.classList.add('visible')
          else backToTopRef.current.classList.remove('visible')
        }
      })
    }
    onScroll()

    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id.toUpperCase())
        }
      })
    }, { rootMargin: '-150px 0px -60% 0px' })

    navItems.forEach(item => {
      const el = document.getElementById(item.toLowerCase())
      if (el) sectionObserver.observe(el)
    })

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.clearTimeout(timer)
      revealObserver.disconnect()
      sectionObserver.disconnect()
      if (scrollRafId) cancelAnimationFrame(scrollRafId)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  useEffect(() => {
    const mql = window.matchMedia('(max-width: 800px)')
    setIsMobile(mql.matches)
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mql.addEventListener('change', handler)
    return () => mql.removeEventListener('change', handler)
  }, [])

  useEffect(() => {
    if (eventModal !== null || mobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [eventModal, mobileMenuOpen])

  const modalEvent = eventModal !== null ? events[eventModal] : null
  const goTo = (id: string) => {
    setMobileMenuOpen(false)
    const element = document.getElementById(id.toLowerCase())
    element?.scrollIntoView({ behavior: 'smooth' })
  }
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <main ref={mainRef} className={`mission-site ${!booting ? 'is-ready' : ''}`} style={{ '--pointer-x': '50%', '--pointer-y': '50%' } as React.CSSProperties}>
      <div ref={progressBarRef} className="scroll-progress-bar" aria-hidden="true" />
      <div className="noise-overlay" aria-hidden="true" />
      {booting && <div className="boot-screen" role="status"><div className="boot-inner"><p className="eyebrow">SCHOOL OF ENGINEERING, ST ALOYSIUS DEEMED TO BE UNIVERSITY // SYSTEM 024-A</p><h1>INITIALIZING<br /><span>RESOENANCE</span></h1><div className="boot-lines"><p>ASTRO NAVIGATION <b>OK</b></p><p>EVENT DATABASE <b>OK</b></p><p>COMMUNICATION LINK <b>OK</b></p></div><div className="boot-progress"><i /><span>READY / 100%</span></div><button onClick={() => setBooting(false)}>SKIP INITIALIZATION ↗</button></div></div>}

      <header className="topbar">
        <a href="#" className="flex items-center justify-center">
          <Image
            src="/bgremoved_dark.png"
            alt="School of Engineering Logo"
            width={320}
            height={96}
            className="h-14 md:h-20 w-auto object-contain dark-logo"
            priority
          />
          <Image
            src="/bgremoved_light.png"
            alt="School of Engineering Logo"
            width={320}
            height={96}
            className="h-14 md:h-20 w-auto object-contain light-logo"
            priority
          />
        </a>
        <nav aria-label="Primary navigation">{navItems.map((item) => <Magnetic key={item}><button className={activeSection === item ? 'active' : ''} onClick={() => goTo(item)}>{item}</button></Magnetic>)}</nav>
        <button className={`mobile-menu-toggle ${mobileMenuOpen ? 'open' : ''}`} onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle navigation menu" aria-expanded={mobileMenuOpen}><span /></button>
        <Magnetic><a className="register-link" href="#register">REGISTER <span>↗</span></a></Magnetic>
      </header>
      <div className={`mobile-nav-overlay ${mobileMenuOpen ? 'open' : ''}`}>{navItems.map((item) => <button key={item} onClick={() => goTo(item)}>{item}</button>)}<a className="mobile-nav-cta" href="#register" onClick={(e) => { e.preventDefault(); goTo('register') }}>REGISTER <span>↗</span></a></div>
      <div className="side-rail" aria-hidden="true"><span>MISSION CONTROL / LIVE</span><span>SCROLL TO TRAVERSE</span><span></span></div>
      <div className="orbital-field" aria-hidden="true">
        <div className="field-ring field-ring-a" /><div className="field-ring field-ring-b" /><div className="field-ring field-ring-c" />
        {navItems.map((item, index) => <button key={item} className={`field-marker field-marker-${index} ${activeSection === item ? 'active' : ''}`} onClick={() => goTo(item)} tabIndex={-1}><span /><b>{String(index + 1).padStart(2, '0')}</b></button>)}
        <i className="field-signal signal-one" /><i className="field-signal signal-two" /><i className="field-signal signal-three" />
      </div>

      <div className="ambient-particles" aria-hidden="true">{Array.from({ length: 6 }).map((_, i) => <i key={i} className={`particle particle-${i}`} />)}</div>
      <section id="mission" className="hero scene"><div className="scanlines" aria-hidden="true" /><div className="starfield" aria-hidden="true">{(isMobile ? starfield.slice(0, 20) : starfield).map((st, i) => <i key={i} className={`star${st.b ? ' star-bright' : ''}`} style={{ left: `${st.x}%`, top: `${st.y}%`, '--size': `${st.s}px`, '--delay': `${st.d}s`, '--dur': `${st.t}s` } as React.CSSProperties} />)}{(isMobile ? shootingStars.slice(0, 1) : shootingStars).map((st, i) => <div key={`ss-${i}`} className="shooting-star" style={{ top: `${st.top}%`, left: `${st.left}%`, '--delay': `${st.delay}s`, '--dur': `${st.dur}s`, '--angle': `${st.angle}deg` } as React.CSSProperties} />)}</div><div className="hero-grid" /><div className="telemetry hero-telemetry"><span>LAT 12°58′N</span><span>LONG 77°35′E</span><span>SYS.STATUS <b>ONLINE</b></span></div><div className="hero-copy"><p className="eyebrow hero-eyebrow !text-[1rem] md:!text-[1.15rem] !tracking-[0.25em] mb-4 text-gold font-bold drop-shadow-lg" style={{ textShadow: '0 0 12px rgba(196,166,122,0.45)', background: 'color-mix(in srgb, var(--gold) 8%, transparent)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', padding: '0.3rem 1rem', borderRadius: '6px', border: '1px solid color-mix(in srgb, var(--gold) 20%, transparent)' }}><span style={{ filter: 'drop-shadow(0 0 6px rgba(230,164,94,0.9))', marginRight: '0.6rem', fontSize: '0.7em' }}>✦</span>SCHOOL OF ENGINEERING PRESENTS<span style={{ filter: 'drop-shadow(0 0 6px rgba(230,164,94,0.9))', marginLeft: '0.6rem', fontSize: '0.7em' }}>✦</span></p><h1 className="hero-title" onMouseEnter={onTitleEnter} onMouseMove={onTitleMove}><em data-text={heroTitle}>RE<span className="text-foreground">SOE</span>NANCE</em></h1></div><div className="scroll-cue"><span className="scroll-line" /> SCROLL TO ENTER</div><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /></section>

      <section className="departure scene" data-reveal><div className="section-label">SCENE 01 / DEPARTURE</div><div className="departure-copy"><p className="eyebrow">THE SIGNAL IS ACTIVE</p><h2>Leave the<br /><span>familiar</span> behind.</h2><p>Somewhere between the known and the impossible, a new frequency is waiting. Follow it.</p></div><div className="telemetry telemetry-card"><span>MISSION ID <b>024-A</b></span><span>SIGNAL <b className="signal">ACTIVE</b></span><span>VELOCITY <b ref={velocityRef}>0.42 KM/S</b></span><span>DISTANCE <b>384291 KM</b></span></div></section>

      <section id="events" className="events scene" data-reveal><div className="section-heading"><p className="eyebrow">SCENE 02 / EVENT SYSTEM</p><h2>Find your <em>orbit.</em></h2><p className="section-intro">Six frequencies. One event horizon. Select a signal to lock your coordinates.</p></div><div className="event-grid">{events.map((event, index) => <button key={event.code} className="event-card" onClick={() => setEventModal(index)}><span className="event-card-index">{event.code}</span><small>{event.category}</small><strong>{event.name}</strong><span className="event-card-time">{event.time}</span><span className="event-card-arrow">↗</span></button>)}</div></section>

      {eventModal !== null && modalEvent && <div className="event-overlay" onClick={() => setEventModal(null)}><div className="event-window" onClick={(e) => e.stopPropagation()}><div className="event-window-bar"><span className="event-window-dot" /><span className="event-window-dot" /><span className="event-window-dot" /><span className="event-window-title">{modalEvent.code} / {modalEvent.category}</span><button className="event-window-close" onClick={() => setEventModal(null)}>×</button></div><div className="event-window-body"><h3>{modalEvent.name}</h3>{modalEvent.subtitle && <p className="eyebrow" style={{ marginBottom: '1rem' }}>{modalEvent.subtitle}</p>}<p className="event-window-desc">{modalEvent.description}</p><div className="event-window-grid"><div><span className="eyebrow">TIME WINDOW</span><p>{modalEvent.time}</p></div><div><span className="eyebrow">TEAM SIZE</span><p>{modalEvent.teamSize}</p></div><div><span className="eyebrow">ELIGIBILITY</span><p>{modalEvent.eligibility}</p></div><div><span className="eyebrow">ENTRY FEE</span><p>Free</p></div></div><div className="event-window-section"><span className="eyebrow">RULES & REGULATIONS</span><ul>{modalEvent.rules.map((rule, i) => <li key={i}>{rule}</li>)}</ul></div>{modalEvent.contact && <div className="event-window-section"><span className="eyebrow">CONTACT</span><p>{modalEvent.contact}</p></div>}<div className="event-window-actions"><Magnetic><Link href="/register" className="cta">REGISTER FOR THIS EVENT <span>↗</span></Link></Magnetic></div></div></div></div>}

      <section id="schedule" className="schedule scene" data-reveal><div className="section-label">SCENE 03 / MISSION DATA</div><div className="schedule-layout"><div><p className="eyebrow">TRANSMISSION RECEIVED</p><h2>Every moment<br /><em>matters.</em></h2><p className="section-intro">Your flight plan through Resoenance. Keep your eyes on the timeline.</p></div><div className="timeline" aria-label="Event schedule">{schedule.map((item) => <div className="timeline-row" key={item.time}><time>{item.time}</time><div><small>{item.type}</small><p>{item.title}</p></div><span className="timeline-dot" /></div>)}</div></div></section>



      <section id="venue" className="venue scene" data-reveal><div className="venue-panel"><div className="section-label">SCENE 04 / COORDINATES</div><p className="eyebrow">YOUR DESTINATION</p><h2>School of<br /><em>Engineering</em></h2><p>Mangaluru, Karnataka<br />12°58′N 77°35′E</p><div className="venue-data"><span>GATES <b>09:00 IST</b></span><span>GRAVITY <b>1.0 G</b></span><span>STATUS <b className="signal">OPEN</b></span></div></div><div className="map-grid"><div className="map-crosshair">+</div><span className="map-label">NEW BLOCK / ENGINEERING BLOCK</span></div></section>

      <section id="sponsors" className="sponsors scene" data-reveal><p className="eyebrow">POWERED BY THE CURIOUS</p><h2>In good<br /><em>company.</em></h2><div className="sponsor-list"><span>ORBITAL / 01</span><span>MONOLITH / 02</span><span>VECTOR / 03</span><span>STELLAR / 04</span></div></section>

      <section id="register" className="register scene" data-reveal><div className="black-hole" aria-hidden="true"><div className="accretion" /><div className="singularity" /></div><div className="register-copy"><p className="eyebrow">FINAL TRANSMISSION / 0008</p><h2>See you<br />at the <em>event.</em></h2><p>The coordinates are set. Your seat in the future is waiting.</p><Magnetic><Link href="/register" className="cta">INITIATE REGISTRATION <span>↗</span></Link></Magnetic></div></section>
      <button
        ref={backToTopRef}
        type="button"
        className="back-to-top"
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