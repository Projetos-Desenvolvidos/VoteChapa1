import './style.css'

function initNavbar(): void {
  const navbar = document.getElementById('navbar')
  const toggle = document.getElementById('nav-toggle')
  const menu = document.getElementById('nav-menu')

  if (!navbar || !toggle || !menu) return

  const onScroll = (): void => {
    navbar.classList.toggle('navbar--scrolled', window.scrollY > 60)
  }

  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  const setMenuOpen = (open: boolean): void => {
    toggle.setAttribute('aria-expanded', String(open))
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu')
    menu.classList.toggle('is-open', open)
    navbar.classList.toggle('navbar--menu-open', open)
    document.body.style.overflow = open ? 'hidden' : ''
  }

  toggle.addEventListener('click', () => {
    setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true')
  })

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false))
  })
}

function initScrollReveal(): void {
  const elements = document.querySelectorAll('[data-reveal]')
  if (!elements.length) return

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (prefersReduced) {
    elements.forEach((el) => el.classList.add('is-visible'))
    return
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement
          const delay = el.dataset.revealDelay
          if (delay) {
            el.style.transitionDelay = `${delay}ms`
          }
          el.classList.add('is-visible')
          observer.unobserve(el)
        }
      })
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
  )

  elements.forEach((el) => observer.observe(el))
}

function initParallax(): void {
  const hero = document.querySelector('.hero')
  const orbs = document.querySelectorAll<HTMLElement>('.hero__orb')
  const photo = document.querySelector<HTMLElement>('.hero__photo')

  if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  let ticking = false

  const update = (): void => {
    const scrollY = window.scrollY
    const heroHeight = hero.clientHeight

    if (scrollY < heroHeight) {
      const progress = scrollY / heroHeight

      orbs.forEach((orb, i) => {
        const speed = i === 0 ? 0.15 : 0.1
        orb.style.transform = `translateY(${scrollY * speed}px)`
      })

      if (photo) {
        const isCrop = photo.classList.contains('hero__photo--crop')
        const baseScale = isCrop ? 2.8 : 1
        const scrollScale = 1 + progress * 0.02
        const translateY = scrollY * 0.08

        if (isCrop) {
          photo.style.transform = `translateY(${translateY}px) scale(${baseScale * scrollScale})`
          photo.style.transformOrigin = '82% 22%'
        } else {
          photo.style.transform = `translateY(${translateY}px) scale(${scrollScale})`
        }
      }
    }

    ticking = false
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(update)
        ticking = true
      }
    },
    { passive: true },
  )
}

function initStatCounters(): void {
  const stats = document.querySelector('.about__stats')
  if (!stats) return

  const values = stats.querySelectorAll<HTMLElement>('[data-count-to]')
  if (!values.length) return

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const setFinalValues = (): void => {
    values.forEach((el) => {
      const target = Number(el.dataset.countTo)
      const suffix = el.dataset.suffix ?? ''
      el.textContent = `${target}${suffix}`
    })
  }

  if (prefersReduced) {
    setFinalValues()
    return
  }

  const easeOutQuart = (t: number): number => 1 - (1 - t) ** 4

  const animateValue = (el: HTMLElement, target: number, suffix: string, duration: number): void => {
    const start = performance.now()

    const tick = (now: number): void => {
      const progress = Math.min((now - start) / duration, 1)
      const current = Math.round(target * easeOutQuart(progress))
      el.textContent = `${current}${suffix}`
      if (progress < 1) requestAnimationFrame(tick)
    }

    requestAnimationFrame(tick)
  }

  let started = false

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || started) return
        started = true

        values.forEach((el, index) => {
          const target = Number(el.dataset.countTo)
          const suffix = el.dataset.suffix ?? ''
          window.setTimeout(() => animateValue(el, target, suffix, 1600), index * 120)
        })

        observer.disconnect()
      })
    },
    { threshold: 0.35 },
  )

  observer.observe(stats)
}

function initSmoothAnchors(): void {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href')
      if (!href || href === '#') return

      const target = document.querySelector(href)
      if (!target) return

      e.preventDefault()
      const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 80
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight

      window.scrollTo({ top, behavior: 'smooth' })
    })
  })
}

function initVideoPlayer(): void {
  const frame = document.querySelector<HTMLElement>('.video-player__frame')
  const video = document.querySelector<HTMLVideoElement>('#chapa-video')
  const playBtn = document.querySelector('.video-player__play')

  if (!frame || !video || !playBtn) return

  const setCoverFrame = (): void => {
    if (video.videoWidth && video.videoHeight) {
      frame.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`
    }
    video.currentTime = 0.01
    video.pause()
  }

  video.addEventListener('loadeddata', setCoverFrame)
  if (video.readyState >= 2) setCoverFrame()

  const play = (): void => {
    frame.classList.add('is-playing')
    video.controls = true
    void video.play()
  }

  playBtn.addEventListener('click', play)

  video.addEventListener('ended', () => {
    frame.classList.remove('is-playing')
    video.controls = false
    setCoverFrame()
  })
}

function initActiveNav(): void {
  const sections = document.querySelectorAll('section[id]')
  const navLinks = document.querySelectorAll('.navbar__menu a[href^="#"]')

  if (!sections.length || !navLinks.length) return

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id')
          navLinks.forEach((link) => {
            const el = link as HTMLElement
            el.style.color =
              link.getAttribute('href') === `#${id}`
                ? 'var(--white)'
                : ''
          })
        }
      })
    },
    { threshold: 0.3, rootMargin: '-80px 0px -50% 0px' },
  )

  sections.forEach((section) => observer.observe(section))
}

document.addEventListener('DOMContentLoaded', () => {
  initNavbar()
  initScrollReveal()
  initStatCounters()
  initParallax()
  initSmoothAnchors()
  initVideoPlayer()
  initActiveNav()
})
