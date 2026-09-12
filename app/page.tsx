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
  facultyCoordinator?: string
}
type ScheduleItem = { time: string; title: string; type: string }

const events: EventItem[] = [
  {
    code: 'EVT-01', name: 'SOEark TANK', category: 'ENTREPRENEURSHIP & INNOVATION', time: 'TBA',
    subtitle: 'Presented by: Innovation Club',
    description: 'Theme: Healthcare, Education, Campus Tech, Sustainable Tech, Open innovation. Select a theme, identify a pressing real-world problem, and pitch an innovative, feasible, and impactful solution.',
    teamSize: '2 — 4', eligibility: 'Open to all registered students',
    rules: [
      'Develop a solution to a real-world problem.',
      'AI and internet resources may be used for research, but the core idea must be original.',
      'Clearly define the problem, target user, innovation, feasibility, and impact.',
      'Present your idea using slides or prototypes. PPT’s should be made on spot, time will be given.',
      'Time for pitching will be mentioned on spot.'
    ],
    contact: 'Shawn Peter Britto — 7483872220 / Chris Toyd Fernandes — 8767557525',
  },
  {
    code: 'EVT-02', name: 'Cascade - Variety Entertainment', category: 'ENTERTAINMENT', time: 'TBA',
    subtitle: 'The Digital Awakening',
    description: 'The evolution of technology—from the first spark of innovation to the age of Artificial Intelligence.',
    teamSize: '8 — 10', eligibility: 'Open to all',
    rules: [
      'Participants may use dance, music, drama, mime, storytelling, poetry, comedy, or a combination.',
      'The performance should showcase the journey of technology and human intelligence.',
      'Creativity, originality, coordination, and stage presence will be judged.',
      'Performance time: 6+2 mins.',
      'Props, costumes, music, and visuals must be appropriate.',
      'Offensive or inappropriate content is not permitted.',
      'Judges’ decision is final.'
    ],
    contact: 'Madiha Fathima — 9035829935 / Sidharth Vijay — 9141013095',
    facultyCoordinator: 'Aarathi Anil Kumar — 8301079845'
  },
  {
    code: 'EVT-07', name: 'ReelGear', category: 'CREATIVE', time: 'TBA',
    subtitle: 'Reel Making',
    description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    teamSize: '2', eligibility: 'Open to all',
    rules: [
      'Capture and creatively showcase the major events and activities of Resonance 2026.',
      'The reel should capture the energy, atmosphere, highlights, and overall fest experience.',
      'Maximum duration: 60 seconds.',
      'Only original footage captured during Resonance 2026 may be used.',
      'Creative use of cinematography, music, transitions, storytelling, and editing is encouraged.',
      'Submission details and the submission platform/email will be announced by the organizers.',
      'Submission deadline: 2:00 PM.',
      'Content must be appropriate and respectful.',
      'Judges’ decision is final.',
    ],
    contact: 'Reyan Samuel Dsouza — 8618782372 / Arjun Acharya — 8867211141',
    facultyCoordinator: 'Praveen Prakash DSouza — +91 8553213845',
  },
  {
    code: 'EVT-03', name: 'Load Till It Folds', category: 'ENGINEERING', time: '11am to 2.30pm',
    subtitle: 'Presented by: SDG club',
    description: 'Design and construct a bridge model from non-metallic materials. Then watch it break. Evaluated on innovation, structural performance, and creativity.',
    teamSize: '1 — 4', eligibility: 'Open to all',
    rules: [
      'All the required materials including sticks are to be brought by the participants.',
      'Each team must construct one bridge model.',
      'Extra popsicle sticks will be provided if required upon request.',
      'Metallic structural materials are strictly prohibited.',
      'Evaluation is based on innovation, structural performance, creativity, material selection and presentation.',
    ],
    contact: 'Mohammed Safaf — 6363870898 / Grace Dsouza — 7349152380',
    facultyCoordinator: 'Geetha M Pinto — +919448105267'
  },
  {
    code: 'EVT-04', name: 'Event Horizon', category: 'SCIENCE', time: 'TBA',
    subtitle: 'Interstellar: Beyond the Known',
    description: 'Present a scientific or engineering project — a working model that demonstrates real knowledge, innovation, and practical application.',
    teamSize: '2 — 4', eligibility: 'PUC & Diploma',
    rules: [
      'Each team must present one scientific or engineering project/working model. Models can be Digital or Physical.',
      'Participants must explain and demonstrate their project to the judges.',
      'Plagiarism or copied projects without significant original contribution are not permitted.',
      'Hazardous materials, explosives, weapons, and unsafe demonstrations are prohibited.',
      'Participants must follow the allotted setup and presentation time.',
      'Judges\' decision is final.',
      'A college can have multiple teams, but every team member should be from the same college.',
    ],
    contact: 'Aaron Kenneth Dsouza — 9945875331 / Cyrus Shobith Pinto — 8147720409',
    facultyCoordinator: 'Mr. Vijay Ganesh — 8660218825',
  },
  {
    code: 'EVT-05', name: 'KartKraft', category: 'FABRICATION', time: 'TBA',
    subtitle: 'Presented by: Hardware club',
    description: 'Build a remote-controlled kart from scratch and race it through an obstacle course. No pre-built chassis — fabricate everything yourself.',
    teamSize: '2', eligibility: 'Open to all',
    rules: [
      'Participants must design and fabricate a remote-controlled kart.',
      'Maximum dimensions: 25 cm × 20 cm × 15 cm.',
      'Control may be through RF or Bluetooth.',
      'Battery-powered only, with a maximum of 12V.',
      'The chassis must be self-fabricated.',
      'Pre-built RC chassis kits are not permitted.',
      'The kart must clear the obstacle course while avoiding penalties.',
    ],
    contact: 'Henson Pinto — 8971704535 / Kenneth D\'souza — 6360048503',
    facultyCoordinator: 'Mr. Aldrin Vaz — 8951357188',
  },
  {
    code: 'EVT-06', name: 'MindForge', category: 'QUIZ', time: 'TBA',
    subtitle: 'Presented by: Quiz Club',
    description: 'Theme: Engineering, Technology and Innovation. An engineering-themed quiz covering technology, innovation, and everything in between. Two minds per team.',
    teamSize: '2', eligibility: 'TBA',
    rules: [
      'Participants must carry a valid college/ID card.',
      'Participants must report 15–30 minutes before the event.',
      'Mobile phones, smartwatches, internet, books, notes and external assistance are prohibited.',
      'Cheating or unfair assistance will result in disqualification.',
      'Negative marking, if applicable, will be announced before the respective round.',
      'Ties will be resolved through a tie-breaker round.',
      'Quizmaster\'s decision is final.',
    ],
    contact: 'Ashwel Fernandes — 8147094413 / Fidha — 8138041984',
    facultyCoordinator: 'Dr. Aarathi T — 8301079845',
  },
]

const schedule: ScheduleItem[] = [
  { time: 'TBA', title: 'Gates open / signal acquired', type: 'ARRIVAL' },
  { time: 'TBA', title: 'Event Horizon & MindForge begin', type: 'SCIENCE / QUIZ' },
  { time: 'TBA', title: 'Cascade & KartKraft open', type: 'TECHNICAL / FABRICATION' },
  { time: 'TBA', title: 'Load Till It Folds begins', type: 'ENGINEERING' },
  { time: 'TBA', title: 'SOEark TANK', type: 'ENTREPRENEURSHIP & INNOVATION' },
  { time: 'TBA', title: 'Event Horizon closes', type: 'SCIENCE' },
  { time: 'TBA', title: 'Transmission / after-dark', type: 'CLOSING' },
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
        <div className="flex items-center gap-4 md:gap-6">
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
          <div className="h-8 md:h-12 w-px bg-foreground/20" />
          <a href="#" className="flex items-center justify-center">
            <Image
              src="/og-image_transparent.png"
              alt="Resonance Logo"
              width={300}
              height={120}
              className="h-16 md:h-24 w-auto object-contain drop-shadow-md scale-110 origin-left"
              priority
            />
          </a>
        </div>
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

      {eventModal !== null && modalEvent && <div className="event-overlay" onClick={() => setEventModal(null)}><div className="event-window" onClick={(e) => e.stopPropagation()}><div className="event-window-bar"><span className="event-window-dot" /><span className="event-window-dot" /><span className="event-window-dot" /><span className="event-window-title">{modalEvent.code} / {modalEvent.category}</span><button className="event-window-close" onClick={() => setEventModal(null)}>×</button></div><div className="event-window-body"><h3>{modalEvent.name}</h3>{modalEvent.subtitle && <p className="eyebrow" style={{ marginBottom: '1rem' }}>{modalEvent.subtitle}</p>}<p className="event-window-desc">{modalEvent.description}</p><div className="event-window-grid"><div><span className="eyebrow">TIME WINDOW</span><p>{modalEvent.time}</p></div><div><span className="eyebrow">TEAM SIZE</span><p>{modalEvent.teamSize}</p></div><div><span className="eyebrow">ELIGIBILITY</span><p>{modalEvent.eligibility}</p></div><div><span className="eyebrow">ENTRY FEE</span><p>Free</p></div></div><div className="event-window-section"><span className="eyebrow">RULES &amp; REGULATIONS</span><ul>{modalEvent.rules.map((rule, i) => <li key={i}>{rule}</li>)}</ul></div>{modalEvent.facultyCoordinator && <div className="event-window-section"><span className="eyebrow">FACULTY COORDINATOR</span><p>{modalEvent.facultyCoordinator}</p></div>}{modalEvent.contact && <div className="event-window-section"><span className="eyebrow">CONTACT</span><p>{modalEvent.contact}</p></div>}<div className="event-window-actions"><Magnetic><Link href="/register" className="cta">REGISTER FOR THIS EVENT <span>↗</span></Link></Magnetic></div></div></div></div>}

      <section id="schedule" className="schedule scene" data-reveal><div className="section-label">SCENE 03 / MISSION DATA</div><div className="schedule-layout"><div><p className="eyebrow">TRANSMISSION RECEIVED</p><h2>Every moment<br /><em>matters.</em></h2><p className="section-intro">Your flight plan through Resoenance. Keep your eyes on the timeline.</p></div><div className="timeline" aria-label="Event schedule">{schedule.map((item) => <div className="timeline-row" key={item.title}><time>{item.time}</time><div><small>{item.type}</small><p>{item.title}</p></div><span className="timeline-dot" /></div>)}</div></div></section>



      <section id="venue" className="venue scene" data-reveal><div className="venue-panel"><div className="section-label">SCENE 04 / COORDINATES</div><p className="eyebrow">YOUR DESTINATION</p><h2>School of<br /><em>Engineering</em></h2><p>Mangaluru, Karnataka<br />12°58′N 77°35′E</p><div className="venue-data"><span>DATE <b>15 SEP 2026</b></span><span>GRAVITY <b>1.0 G</b></span><span>STATUS <b className="signal">OPEN</b></span></div></div><div className="map-grid"><div className="map-crosshair">+</div><span className="map-label">NEW BLOCK / ENGINEERING BLOCK</span></div></section>

      <section id="sponsors" className="sponsors scene" data-reveal><p className="eyebrow">POWERED BY THE CURIOUS</p><h2>In good<br /><em>company.</em></h2><div className="sponsor-list"><span>ORBITAL / 01</span><span>MONOLITH / 02</span><span>VECTOR / 03</span><span>STELLAR / 04</span></div></section>

      <section id="register" className="register scene" data-reveal><div className="black-hole" aria-hidden="true"><div className="accretion" /><div className="singularity" /></div><div className="register-copy"><p className="eyebrow">FINAL TRANSMISSION / 0008</p><h2>See you<br />at the <em>event.</em></h2><p>The coordinates are set. Your seat in the future is waiting.</p><Magnetic><Link href="/register" className="cta">INITIATE REGISTRATION <span>↗</span></Link></Magnetic></div></section>
      <div className="register-float-wrap">
        <span className="register-float-halo" aria-hidden="true" />
        <a
          href="/register"
          className="register-float"
          aria-label="Register for Resoenance"
        >
          <span className="rfl-bg">
            <span className="rfl-bg-layers">
              <span className="rfl-bg-layer rfl-bg-layer-1" />
              <span className="rfl-bg-layer rfl-bg-layer-2" />
              <span className="rfl-bg-layer rfl-bg-layer-3" />
            </span>
          </span>
          <span className="rfl-inner">
            <span className="rfl-word-row">
              <span className="rfl-static">Register<span className="rfl-arrow">↗</span></span>
              <span className="rfl-hover">Enlist<span className="rfl-arrow">↗</span></span>
            </span>
            <span className="rfl-label">FREE · SEP 15</span>
          </span>
        </a>
      </div>

      <div className="register-mobile-wrap">
        <span className="register-mobile-halo" aria-hidden="true" />
        <a
          href="/register"
          className="register-mobile-bar"
          aria-label="Register for Resoenance"
        >
          <span className="rfl-bg">
            <span className="rfl-bg-layers">
              <span className="rfl-bg-layer rfl-bg-layer-1" />
              <span className="rfl-bg-layer rfl-bg-layer-2" />
              <span className="rfl-bg-layer rfl-bg-layer-3" />
            </span>
          </span>
          <span className="rfl-inner">
            <span className="rfl-word-row">
              <span className="rfl-static">Register Now<span className="rfl-arrow">↗</span></span>
              <span className="rfl-hover">Enlist Today<span className="rfl-arrow">↗</span></span>
            </span>
          </span>
        </a>
      </div>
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
      <footer><span>RESOENANCE / 024-A</span><span>School of Engineering, St Aloysius Deemed to be University</span><span>DESIGNED & BUILT BY <a href="https://www.waqqasec.online/" target="_blank" rel="noopener noreferrer" className="hover:text-gold transition-colors underline decoration-transparent hover:decoration-gold underline-offset-4"><b className="colophon-name">WAQQAS HEJAZI</b></a>, <a href="https://hackohol1cs.vercel.app/" target="_blank" rel="noopener noreferrer" className="text-gold hover:text-white transition-colors underline decoration-gold/50 hover:decoration-white underline-offset-4">HACKOHOLICS</a></span><span>ALL SIGNALS RESERVED © 2026</span></footer>
    </main>
  )
}