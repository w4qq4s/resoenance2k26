**1. Replace the main `useEffect` (scroll + pointer handling) — currently lines ~164–202:**

```tsx
useEffect(() => {
  const timer = window.setTimeout(() => setBooting(false), 2100)
  const revealObserver = new IntersectionObserver(
    (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('is-visible')),
    { threshold: 0.12 }
  )
  document.querySelectorAll('[data-reveal]').forEach((element) => revealObserver.observe(element))

  // Cache section elements once instead of querying the DOM every scroll tick
  const sectionEls = navItems.map((item) => document.getElementById(item.toLowerCase()))

  let scrollTicking = false
  let lastActiveSection = 'MISSION'

  const runScrollUpdate = () => {
    scrollTicking = false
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

    const current = sectionEls.reduce(
      (found, section) => (section && section.getBoundingClientRect().top < 180 ? section.id : found),
      'mission'
    ).toUpperCase()

    // Only trigger a React re-render when the active section actually changes
    if (current !== lastActiveSection) {
      lastActiveSection = current
      setActiveSection(current)
    }
  }

  const onScroll = () => {
    if (!scrollTicking) {
      scrollTicking = true
      requestAnimationFrame(runScrollUpdate)
    }
  }

  runScrollUpdate()

  let pointerTicking = false
  let lastPointerEvent: PointerEvent | null = null

  const runPointerUpdate = () => {
    pointerTicking = false
    if (mainRef.current && lastPointerEvent) {
      mainRef.current.style.setProperty('--pointer-x', `${(lastPointerEvent.clientX / window.innerWidth) * 100}%`)
      mainRef.current.style.setProperty('--pointer-y', `${(lastPointerEvent.clientY / window.innerHeight) * 100}%`)
    }
  }

  const onPointer = (event: PointerEvent) => {
    lastPointerEvent = event
    if (!pointerTicking) {
      pointerTicking = true
      requestAnimationFrame(runPointerUpdate)
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('pointermove', onPointer, { passive: true })

  return () => {
    window.clearTimeout(timer)
    revealObserver.disconnect()
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('pointermove', onPointer)
  }
}, [])
```

**2. Gate the heavy decorative starfield/particles behind `!booting`, in the hero `<section id="mission">` (~line 271).**
Find:
```tsx
<div className="starfield" aria-hidden="true">{starfield.map(...)}{shootingStars.map(...)}</div>
```
Replace with:
```tsx
<div className="starfield" aria-hidden="true">
  {!booting && starfield.map((st, i) => <i key={i} className={`star${st.b ? ' star-bright' : ''}`} style={{ left: `${st.x}%`, top: `${st.y}%`, '--size': `${st.s}px`, '--delay': `${st.d}s`, '--dur': `${st.t}s` } as React.CSSProperties} />)}
  {!booting && shootingStars.map((st, i) => <div key={`ss-${i}`} className="shooting-star" style={{ top: `${st.top}%`, left: `${st.left}%`, '--delay': `${st.delay}s`, '--dur': `${st.dur}s`, '--angle': `${st.angle}deg` } as React.CSSProperties} />)}
</div>
```

Same pattern for `ambient-particles` (~line 270):
```tsx
<div className="ambient-particles" aria-hidden="true">{!booting && Array.from({ length: 6 }).map((_, i) => <i key={i} className={`particle particle-${i}`} />)}</div>
```

**3. Fix the double-priority logo images (~lines 242–259):**

```tsx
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
    loading="lazy"
  />
</a>
