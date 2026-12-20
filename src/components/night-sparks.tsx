import { useEffect, useRef, useState } from 'react'

const COUNT = 12

const between = (min: number, max: number) => min + Math.random() * (max - min)

// New places on every visit. Each star has its own horizontal band, so they are
// scattered without bunching up.
const scatter = () =>
  Array.from({ length: COUNT }, (_, i) => ({
    side: Math.random() < 0.5 ? 'left' : 'right',
    across: Math.random(),
    down: (i + Math.random()) / COUNT,
    size: between(8, 13),
    seconds: between(3.5, 6),
    delay: between(0, 6),
  }))

const GUTTER = 'max(1.5rem, (100% - 34rem) / 2)'

/** Ink sparks in the margins, for night-time visitors in dark mode. */
export function NightSparks() {
  const ref = useRef<HTMLDivElement>(null)
  const [sparkles] = useState(scatter)

  useEffect(() => {
    const sparks = ref.current!
    const root = document.documentElement
    const system = matchMedia('(prefers-color-scheme: dark)')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const stars = [...sparks.children] as Array<HTMLElement>
    let frame = 0

    // Bigger (nearer) stars travel faster as the page scrolls, and wrap around.
    const drift = () => {
      frame = 0
      const height = innerHeight
      stars.forEach((star, i) => {
        const home = star.offsetTop
        const speed = (sparkles[i].size - 6) / 16
        const y = reduced.matches
          ? home
          : (((home - scrollY * speed) % height) + height) % height
        star.style.translate = `0 ${y - home}px`
      })
    }
    const queueDrift = () => {
      if (!frame && !sparks.hidden) frame = requestAnimationFrame(drift)
    }
    const sky = () => {
      const dark = root.dataset.theme
        ? root.dataset.theme === 'dark'
        : system.matches
      const hour = new Date().getHours()
      sparks.hidden = !(dark && (hour >= 18 || hour < 6))
      queueDrift()
    }

    const observer = new MutationObserver(sky)
    observer.observe(root, { attributeFilter: ['data-theme'] })
    system.addEventListener('change', sky)
    reduced.addEventListener('change', queueDrift)
    addEventListener('scroll', queueDrift, { passive: true })
    addEventListener('resize', queueDrift)
    const timer = setInterval(sky, 60000)
    sky()

    return () => {
      observer.disconnect()
      system.removeEventListener('change', sky)
      reduced.removeEventListener('change', queueDrift)
      removeEventListener('scroll', queueDrift)
      removeEventListener('resize', queueDrift)
      clearInterval(timer)
      cancelAnimationFrame(frame)
    }
  }, [sparkles])

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-40 print:hidden"
      aria-hidden="true"
      hidden
    >
      {sparkles.map(({ side, across, down, size, seconds, delay }, i) => (
        <span
          key={i}
          className="absolute motion-safe:animate-twinkle"
          style={{
            top: `${down * 100}%`,
            width: size,
            height: size,
            animationDuration: `${seconds}s`,
            animationDelay: `-${delay}s`,
            [side]: `calc((${GUTTER} - ${size}px) * ${across})`,
          }}
        >
          <svg
            className="size-full fill-none stroke-blue stroke-[1.6]"
            viewBox="0 0 24 24"
          >
            <path d="M12 2c.8 6 4 9.200 10 10-6 .8-9.200 4-10 10-.8-6-4-9.200-10-10 6-.8 9.200-4 10-10z" />
          </svg>
        </span>
      ))}
    </div>
  )
}
