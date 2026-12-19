import { useEffect, useState } from 'react'

const icon =
  'size-5 fill-none stroke-current stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]'

/** Follows the system until the visitor picks a theme. */
export function ThemeToggle() {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    const system = matchMedia('(prefers-color-scheme: dark)')
    const paint = () =>
      setDark(
        root.dataset.theme ? root.dataset.theme === 'dark' : system.matches,
      )
    paint()
    const observer = new MutationObserver(paint)
    observer.observe(root, { attributeFilter: ['data-theme'] })
    system.addEventListener('change', paint)

    // Escape dismisses a tooltip; the next hover or focus brings tooltips back.
    const dismiss = (e: KeyboardEvent) => {
      if (e.key === 'Escape') root.classList.add('no-tips')
    }
    const restore = () => root.classList.remove('no-tips')
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerover', restore)
    document.addEventListener('focusin', restore)

    return () => {
      observer.disconnect()
      system.removeEventListener('change', paint)
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerover', restore)
      document.removeEventListener('focusin', restore)
    }
  }, [])

  const toggle = () => {
    const next = dark ? 'light' : 'dark'
    const apply = () => {
      document.documentElement.dataset.theme = next
    }
    // Cross-fades the whole page, where the browser can and motion is welcome.
    if (
      'startViewTransition' in document &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      document.startViewTransition(apply)
    else apply()
    try {
      localStorage.setItem('theme', next)
    } catch {
      // Storage can be blocked; the choice then lasts for this visit.
    }
  }

  return (
    <button
      type="button"
      className="tip absolute top-3 right-3 grid size-11 cursor-pointer place-items-center rounded-full text-ink hover:bg-wash print:hidden"
      aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`}
      onClick={toggle}
    >
      <svg className={icon} viewBox="0 0 24 24" aria-hidden="true">
        <path
          d={
            dark
              ? 'M12 8c2.3 0 4 1.800 4 4s-1.800 4-4.100 4S8 14.200 8 12s1.700-4 4-4M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400'
              : 'M19.5 14.5C13 16 8 11 9.5 4.5 6 5.800 3.800 9 4 12.500c.3 4.3 3.800 7.600 8 7.500 3.500 0 6.400-2.300 7.500-5.500z'
          }
        />
      </svg>
    </button>
  )
}
