import { useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import type { Heading } from '#/server/posts'

/** In the right margin where there is room, otherwise above the post. */
export function TableOfContents({ headings }: { headings: Array<Heading> }) {
  const [current, setCurrent] = useState<string>()
  const navigate = useNavigate()
  const list = useRef<HTMLElement>(null)

  // Keeps the current entry in view when the list is too tall to fit. Only the
  // list is scrolled; scrollIntoView could move the page as well.
  useEffect(() => {
    const nav = list.current
    if (!nav) return
    const entry = nav.querySelector('[aria-current]')
    let top = 0
    if (entry) {
      const box = nav.getBoundingClientRect()
      const at = entry.getBoundingClientRect()
      top = nav.scrollTop + at.top - box.top - (box.height - at.height) / 2
    }
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    nav.scrollTo({ top, behavior: still ? 'auto' : 'smooth' })
  }, [current])

  // The current section is the last heading scrolled past.
  useEffect(() => {
    const update = () => {
      const atEnd =
        innerHeight + scrollY >= document.documentElement.scrollHeight - 2
      const passed = headings.filter(
        ({ id }) =>
          (document.getElementById(id)?.getBoundingClientRect().top ??
            Infinity) <= (atEnd ? innerHeight : 120),
      )
      setCurrent(passed.at(-1)?.id)
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => {
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
    }
  }, [headings])

  return (
    <div className="mb-8 gutter:absolute gutter:inset-y-0 gutter:left-[calc(100%+1.75rem)] gutter:mb-0 gutter:w-44 print:hidden">
      <nav
        ref={list}
        className="text-meta gutter:sticky gutter:top-20 gutter:max-h-[calc(100dvh-6rem)] gutter:overflow-y-auto"
        aria-labelledby="toc-h"
      >
        <h2 className="mb-2 text-meta" id="toc-h">
          On this page
        </h2>
        <ul className="grid gap-1.5">
          {headings.map(({ id, text, level }) => (
            <li key={id} className={level === 3 ? 'pl-3' : undefined}>
              <a
                className="text-soft underline-offset-[0.22em] hover:text-blue hover:underline aria-[current=location]:text-blue aria-[current=location]:underline"
                href={`#${id}`}
                onClick={(e) => {
                  // Leave opening in a new tab or window to the browser.
                  if (e.ctrlKey || e.metaKey || e.shiftKey) return
                  e.preventDefault()
                  navigate({ to: '.', hash: id, viewTransition: false })
                }}
                aria-current={id === current ? 'location' : undefined}
              >
                {text}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
