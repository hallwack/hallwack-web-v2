import { useEffect, useRef } from 'react'

// [across, down, size in px, seconds per twinkle, delay]
const STARS = [
  [0.55, 0.08, 12, 4.2, 0],
  [0.3, 0.14, 9, 5.5, 1.3],
  [0.78, 0.27, 8, 3.6, 0.6],
  [0.62, 0.33, 13, 5, 2.4],
  [0.18, 0.46, 10, 4.6, 1.9],
  [0.85, 0.52, 9, 6, 0.2],
  [0.42, 0.63, 8, 3.9, 2.9],
  [0.25, 0.7, 12, 5.2, 0.9],
  [0.7, 0.79, 10, 4.4, 3.3],
  [0.48, 0.86, 8, 5.8, 1.6],
  [0.12, 0.93, 9, 4, 2.1],
  [0.66, 0.95, 11, 5.4, 0.4],
] as const

const GUTTER = 'max(1.5rem, (100% - 34rem) / 2)'

/** Ink sparks in the margins, for night-time visitors in dark mode. */
export function NightSparks() {
  const ref = useRef<HTMLDivElement>(null)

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
        const speed = (STARS[i][2] - 6) / 16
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
  }, [])

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden"
      aria-hidden="true"
      hidden
    >
      {STARS.map(([across, down, size, seconds, delay], i) => (
        <span
          key={i}
          className="absolute motion-safe:animate-twinkle"
          style={{
            top: `${down * 100}%`,
            width: size,
            height: size,
            animationDuration: `${seconds}s`,
            animationDelay: `-${delay}s`,
            [i % 2 ? 'right' : 'left']:
              `calc((${GUTTER} - ${size}px) * ${across})`,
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
