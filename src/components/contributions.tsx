// GitHub contributions under Open source, from /api/github. Hidden until there
// is real data; a local preview shows labelled sample data.
import { useQuery } from '@tanstack/react-query'
import { ClientOnly } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import type { PointerEvent, KeyboardEvent as ReactKeyboardEvent } from 'react'
import { DayPopover } from './day-popover'
import type { Picked } from './day-popover'
import { link, newTab } from './ui'

const LEVEL = [
  'bg-wash',
  'bg-[color-mix(in_srgb,var(--color-blue)_30%,transparent)]',
  'bg-[color-mix(in_srgb,var(--color-blue)_52%,transparent)]',
  'bg-[color-mix(in_srgb,var(--color-blue)_76%,transparent)]',
  'bg-blue',
]

export interface Day {
  date: string
  count: number
  level: number
}

export const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    ...options,
    timeZone: 'UTC',
  })

export const label = ({ date, count }: Day) =>
  `${count || 'No'} contribution${count === 1 ? '' : 's'} on ${format(date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}`

// Invented days for local preview, so the tooltip can be tried.
function sampleDays(): Array<Day> {
  const start = new Date()
  start.setUTCDate(start.getUTCDate() - start.getUTCDay() - 25 * 7)
  const length = 25 * 7 + new Date().getUTCDay() + 1
  return Array.from({ length }, (_, i) => {
    const level = ((i * 7 + (i >> 3)) % 11) % 5
    const at = new Date(start)
    at.setUTCDate(at.getUTCDate() + i)
    return { date: at.toISOString().slice(0, 10), count: level * 2, level }
  })
}

export function Contributions() {
  return (
    <ClientOnly>
      <Graph />
    </ClientOnly>
  )
}

function Graph() {
  const { data, isError } = useQuery({
    queryKey: ['github'],
    queryFn: async (): Promise<{
      total: number
      since: string
      days: Array<Day>
    }> => {
      const res = await fetch('/api/github')
      if (!res.ok) throw new Error(String(res.status))
      return res.json()
    },
    staleTime: 3600_000,
    retry: false,
  })

  if (data?.total) {
    const since = format(data.since, { month: 'long', year: 'numeric' })
    return (
      <Grid
        days={data.days}
        summary={`${data.total.toLocaleString('en-GB')} contributions since ${since}.`}
      />
    )
  }
  // An empty graph says nothing useful.
  if (!isError || !['localhost', '127.0.0.1'].includes(location.hostname))
    return null
  return (
    <Grid
      days={sampleDays()}
      sample
      summary="Sample data, not my real activity (local preview only)."
    />
  )
}

function Grid({
  days,
  summary,
  sample,
}: {
  days: Array<Day>
  summary: string
  sample?: boolean
}) {
  const grid = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const [day, setDay] = useState<Day>()
  // Apart from the day, so its text stays while the tooltip fades out.
  const [shown, setShown] = useState(false)
  const [revealed, setRevealed] = useState(false)
  // The one day that Tab reaches; arrow keys move from it.
  const [active, setActive] = useState(days.length - 1)
  const [picked, setPicked] = useState<Picked>()
  const [open, setOpen] = useState(false)

  const cell = (index: number) =>
    grid.current?.children[index] as HTMLButtonElement | undefined

  const pick = (index: number) => {
    const node = cell(index)!
    // On a touch screen the grid is wider than its window and scrolls.
    const { scrollLeft, parentElement: column } = scroller.current!
    const width = column!.clientWidth
    const half = Math.min(256, width) / 2
    const centre = node.offsetLeft - scrollLeft + node.offsetWidth / 2
    const left = Math.min(Math.max(centre - half, 0), width - half * 2)
    setPicked({
      day: days[index],
      left,
      // where it grows from, and whether it slides over from another day
      origin: centre - left,
      glide: open,
      top: node.offsetTop + node.offsetHeight + 8,
    })
    setActive(index)
    setOpen(true)
    setShown(false)
  }
  const close = () => {
    setOpen(false)
    cell(active)?.focus()
  }

  const arrows = (e: ReactKeyboardEvent) => {
    // Columns are weeks, so left and right move by seven days.
    const step = {
      ArrowUp: -1,
      ArrowDown: 1,
      ArrowLeft: -7,
      ArrowRight: 7,
    }[e.key]
    if (!step) return
    e.preventDefault()
    const next = Math.min(Math.max(active + step, 0), days.length - 1)
    setActive(next)
    cell(next)?.focus()
  }

  // Start at the newest week.
  useEffect(() => {
    scroller.current!.scrollLeft = scroller.current!.scrollWidth
  }, [])

  // Fill the grid in the first time it is scrolled into view.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setRevealed(true)
      observer.disconnect()
    })
    observer.observe(grid.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const hide = () => setShown(false)
    const outside = (e: Event) => {
      if (!grid.current?.contains(e.target as Node)) hide()
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hide()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    addEventListener('scroll', hide, { passive: true })
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
      removeEventListener('scroll', hide)
    }
  }, [])

  // Above and right of the pointer, flipped or clamped to stay on screen.
  const place = () => {
    const node = tip.current
    if (!node) return
    const { x, y } = pointer.current
    const { offsetWidth: width, offsetHeight: height } = node
    const left = x + 12 + width > innerWidth - 8 ? x - 12 - width : x + 12
    node.style.left = `${Math.max(left, 8)}px`
    node.style.top = `${y - 12 - height < 8 ? y + 18 : y - 12 - height}px`
  }
  useEffect(place)

  // In a gap the last day is kept, rather than flicker. Touch screens have no
  // hover, and an open popover already says which day it is.
  const follow = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || open) return
    pointer.current = { x: e.clientX, y: e.clientY }
    const index = (e.target as HTMLElement).dataset.index
    if (index !== undefined) {
      setDay(days[Number(index)])
      setShown(true)
    }
    place()
  }

  return (
    <div className="relative mt-5">
      <div
        ref={scroller}
        className="pointer-coarse:-m-1 pointer-coarse:overflow-x-auto pointer-coarse:p-1"
        // The popover points at a day, so it goes when the days move.
        onScroll={() => setOpen(false)}
      >
        <div
          ref={grid}
          className={`commit-grid grid grid-flow-col grid-cols-[repeat(26,minmax(0,1fr))] grid-rows-[repeat(7,auto)] gap-0.5 pointer-coarse:min-w-[42.2rem] ${revealed ? 'reveal' : ''}`}
          role="group"
          aria-label={`${summary} Choose a day for its detail.`}
          onKeyDown={arrows}
          onPointerMove={follow}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') setShown(false)
          }}
        >
          {days.map((d, i) => (
            <button
              key={d.date}
              type="button"
              data-index={i}
              tabIndex={i === active ? 0 : -1}
              aria-label={label(d)}
              aria-expanded={open && picked?.day.date === d.date}
              className={`aspect-square cursor-pointer rounded-[2px] aria-expanded:outline-2 aria-expanded:outline-ink motion-safe:transition-[scale] motion-safe:hover:scale-135 ${LEVEL[d.level]}`}
              // week by week, left to right
              style={{ animationDelay: `${Math.floor(i / 7) * 30}ms` }}
              onClick={() => pick(i)}
            />
          ))}
        </div>
      </div>
      <p className="mt-2 text-meta text-soft">
        {summary}{' '}
        <a className={link} href="https://github.com/hallwack" {...newTab}>
          See them on GitHub
        </a>
      </p>
      <DayPopover
        picked={picked}
        open={open}
        sample={sample}
        grid={grid}
        onClose={close}
        onDismiss={() => setOpen(false)}
      />
      <div
        ref={tip}
        className={`pointer-events-none fixed top-0 left-0 z-20 w-max rounded-[3px] bg-ink px-2 py-1 text-xs leading-[1.4] text-paper motion-safe:transition-[opacity,scale,visibility] motion-safe:duration-200 motion-safe:ease-ink print:hidden ${shown ? 'visible scale-100 opacity-100' : 'invisible scale-75 opacity-0'}`}
        aria-hidden="true"
      >
        {day && label(day)}
      </div>
    </div>
  )
}
