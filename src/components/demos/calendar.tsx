// A small example of the Hairnerds Studio scheduling calendar, with made-up
// bookings.
import { useEffect, useRef, useState } from 'react'
import { Chip } from './calendar-chip'
import type { Drop } from './calendar-chip'
import {
  BARBERS,
  OPEN,
  ROWS,
  VIEWS,
  add,
  clampStart,
  clock,
  date,
  eventsOn,
  format,
  key,
  monday,
  sampleEvents,
  toDate,
} from './calendar-model'
import type { CalEvent, Kind, View } from './calendar-model'

const PAGE = 10
const HEAD =
  'grid h-8 place-items-center overflow-hidden border-r border-b border-rule text-center leading-[1.15] text-soft'
const NAV = 'min-h-9 cursor-pointer border border-rule px-3'
const TAB =
  'min-w-0 flex-1 cursor-pointer rounded-md py-1.5 text-soft aria-pressed:bg-paper aria-pressed:font-semibold aria-pressed:text-ink'
const MOVE_HINT = 'Drag or use arrow keys to move. Press Delete to remove.'

interface Column {
  heading: string
  day: Date
  barber?: number
  list: Array<CalEvent>
}

export function CalendarDemo() {
  const [events, setEvents] = useState(sampleEvents)
  const [view, setView] = useState<View>('Month')
  const [current, setCurrent] = useState(() => date(24))
  const [flash, setFlash] = useState(0) // id of the event to highlight
  const [paging, setPaging] = useState({ period: '', limit: PAGE })
  const [status, setStatus] = useState(
    'Drag an event to move it, or add one at random.',
  )
  const nextId = useRef(events.length + 1)
  const root = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef<string>(null)

  useEffect(() => {
    if (!pendingFocus.current) return
    root.current?.querySelector<HTMLElement>(pendingFocus.current)?.focus()
    pendingFocus.current = null
  })

  const show = (nextView: View, day = current) => {
    setView(nextView)
    setCurrent(day)
    setFlash(0)
  }
  const step = (dir: number) =>
    show(
      view,
      view === 'Month'
        ? new Date(current.getFullYear(), current.getMonth() + dir, 1)
        : add(current, dir * (view === 'Day' || view === 'Resource' ? 1 : 7)),
    )

  const book = (
    day: Date,
    start: number,
    barber = 0,
    title = 'Booking',
    kind: Kind = 'booking',
  ) => {
    const id = nextId.current++
    setEvents([
      ...events,
      { id, day: key(day), start, end: start + 60, title, kind, barber },
    ])
    setFlash(id)
    // In the list, make sure the page reaches the new row.
    if (view === 'List') {
      const week = Array.from({ length: 7 }, (_, i) => add(monday(current), i))
      const before = week
        .flatMap((d) => eventsOn(events, d))
        .filter(
          (e) =>
            toDate(e.day) < day || (e.day === key(day) && e.start <= start),
        ).length
      const period = key(week[0])
      const limit = paging.period === period ? paging.limit : PAGE
      setPaging({ period, limit: Math.max(limit, before + 1) })
    }
    setStatus(
      `${title} added for ${BARBERS[barber]}, ${format(day, { day: 'numeric', month: 'short' })} at ${clock(start)}.`,
    )
  }

  const remove = (event: CalEvent) => {
    setEvents(events.filter((e) => e !== event))
    setFlash(0)
    setStatus(`${event.title} at ${clock(event.start)} removed.`)
  }

  const move = (
    event: CalEvent,
    {
      day = toDate(event.day),
      start = event.start,
      barber = event.barber,
    }: { day?: Date; start?: number; barber?: number },
  ) => {
    const moved = {
      ...event,
      day: key(day),
      start,
      end: start + event.end - event.start,
      barber,
    }
    setEvents(events.map((e) => (e === event ? moved : e)))
    setFlash(0)
    setStatus(
      `${event.title} moved to ${format(day, { weekday: 'short', day: 'numeric', month: 'short' })}, ${clock(start)}${view === 'Resource' ? `, ${BARBERS[barber]}` : ''}.`,
    )
    pendingFocus.current = `[data-id="${event.id}"]`
  }

  const drop = (event: CalEvent, { zone, clientY, grab }: Drop) => {
    const { day, barber, grid } = zone.dataset
    const change: Parameters<typeof move>[1] = { day: toDate(day!) }
    if (barber !== undefined) change.barber = Number(barber)
    if (grid !== undefined) {
      const box = zone.getBoundingClientRect()
      const row = Math.round(((clientY - grab - box.top) / box.height) * ROWS)
      change.start = clampStart(event, OPEN + row * 30)
    }
    move(event, change)
  }

  const arrow = (event: CalEvent, x: number, y: number) => {
    const day = toDate(event.day)
    if (view === 'Month') return move(event, { day: add(day, x + y * 7) })
    if (y)
      return move(event, { start: clampStart(event, event.start + y * 30) })
    if (view === 'Resource')
      move(event, {
        barber: Math.min(Math.max(event.barber + x, 0), BARBERS.length - 1),
      })
    if (view === 'Week' && key(monday(add(day, x))) === key(monday(day)))
      move(event, { day: add(day, x) })
  }

  const chipProps = (event: CalEvent) => ({
    event,
    flash: event.id === flash,
    onDrop: (d: Drop) => drop(event, d),
    onArrow: (x: number, y: number) => arrow(event, x, y),
  })

  const shownDays = () => {
    if (view === 'Day' || view === 'Resource') return [current]
    if (view === 'Month') {
      const count = new Date(
        current.getFullYear(),
        current.getMonth() + 1,
        0,
      ).getDate()
      return Array.from(
        { length: count },
        (_, i) => new Date(current.getFullYear(), current.getMonth(), i + 1),
      )
    }
    return Array.from({ length: 7 }, (_, i) => add(monday(current), i))
  }

  const addRandom = (title: string, kind: Kind) => {
    const free: Array<{ day: Date; start: number; barber: number }> = []
    for (const day of shownDays()) {
      const taken = eventsOn(events, day)
      BARBERS.forEach((_, barber) => {
        for (let start = 13 * 60; start <= 20 * 60; start += 60) {
          if (
            !taken.some(
              (e) =>
                e.barber === barber && start < e.end && start + 60 > e.start,
            )
          )
            free.push({ day, start, barber })
        }
      })
    }
    if (!free.length) {
      setStatus(
        'Everything on screen is booked. Try another date, or start again.',
      )
      return
    }
    const { day, start, barber } = free[Math.floor(Math.random() * free.length)]
    book(day, start, barber, title, kind)
  }

  // Day, week and resource views share one time grid.
  const grid = (columns: Array<Column>) => (
    <div
      className="grid border-t border-l border-rule"
      style={{
        gridTemplateColumns: `2.75rem repeat(${columns.length}, minmax(0, 1fr))`,
      }}
    >
      <div>
        <div className={HEAD} />
        <div className="relative h-119 border-r border-b border-rule">
          {Array.from({ length: Math.floor(ROWS / 2) }, (_, n) => {
            const i = n * 2 + 1
            return (
              <span
                key={i}
                className="absolute right-1 -translate-y-1/2 text-tiny text-soft tabular-nums"
                style={{ top: `${(i / ROWS) * 100}%` }}
              >
                {clock(OPEN + i * 30)}
              </span>
            )
          })}
        </div>
      </div>
      {columns.map(({ heading, day, barber, list }) => {
        let lane = 0
        let busyUntil = 0
        return (
          <div key={heading} className="min-w-0">
            <div className={HEAD}>{heading}</div>
            <div
              className="@container relative h-119 cursor-cell border-r border-b border-rule bg-[repeating-linear-gradient(to_bottom,transparent_0_calc(1.75rem-1px),var(--color-rule)_calc(1.75rem-1px)_1.75rem)]"
              data-day={key(day)}
              data-barber={barber}
              data-grid
              onClick={(e) => {
                if (e.target !== e.currentTarget) return
                const row = Math.floor(
                  (e.nativeEvent.offsetY / e.currentTarget.offsetHeight) * ROWS,
                )
                book(day, OPEN + Math.min(row, ROWS - 2) * 30, barber)
              }}
            >
              {list.map((event) => {
                lane = event.start < busyUntil ? lane + 1 : 0
                busyUntil = Math.max(busyUntil, event.end)
                return (
                  <Chip
                    key={event.id}
                    {...chipProps(event)}
                    timed
                    hint={MOVE_HINT}
                    className="absolute !whitespace-normal shadow-[0_0_0_1px_var(--color-paper)]"
                    style={{
                      top: `${((event.start - OPEN) / 30 / ROWS) * 100}%`,
                      height: `${((event.end - event.start) / 30 / ROWS) * 100}%`,
                      left: `${lane * 28}%`,
                      right: 0,
                    }}
                    onActivate={() =>
                      setStatus('Drag it to move it, or use × to remove it.')
                    }
                    onRemove={() => remove(event)}
                  />
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )

  const month = () => {
    const first = monday(new Date(current.getFullYear(), current.getMonth(), 1))
    const last = new Date(current.getFullYear(), current.getMonth() + 1, 0)
    const days = Math.round((last.getTime() - first.getTime()) / 864e5) + 1
    const cells = Math.ceil(days / 7) * 7
    return (
      <div className="grid grid-cols-7 border-t border-l border-rule">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className={HEAD}>
            {format(add(first, i), { weekday: 'short' })}
          </div>
        ))}
        {Array.from({ length: cells }, (_, i) => {
          const day = add(first, i)
          const list = eventsOn(events, day)
          const open = () => show('Day', day)
          const flashed = list.findIndex((e) => e.id === flash)
          const visible =
            flashed > 1 ? [list[0], list[flashed]] : list.slice(0, 2)
          return (
            <div
              key={key(day)}
              data-day={key(day)}
              className={`flex min-h-21 min-w-0 flex-col gap-0.5 border-r border-b border-rule p-0.5 ${day.getMonth() === current.getMonth() ? '' : 'bg-wash text-soft'}`}
            >
              <button
                type="button"
                className="size-6 cursor-pointer self-end tabular-nums"
                aria-label={`${format(day, { day: 'numeric', month: 'long' })}, ${list.length} events`}
                onClick={open}
              >
                {day.getDate()}
              </button>
              {visible.map((event) => (
                <Chip
                  key={event.id}
                  {...chipProps(event)}
                  hint="Drag or use arrow keys to move. Activate to open the day."
                  onActivate={open}
                />
              ))}
              {list.length > 2 && (
                <button
                  type="button"
                  className="cursor-pointer self-start text-tiny text-soft"
                  onClick={open}
                >
                  +{list.length - 2} more
                </button>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  const agenda = () => {
    const first = monday(current)
    const rows = Array.from({ length: 7 }, (_, i) => add(first, i)).flatMap(
      (day) => eventsOn(events, day).map((event) => ({ day, event })),
    )
    const period = key(first)
    const limit = paging.period === period ? paging.limit : PAGE
    if (!rows.length)
      return (
        <p className="py-8 text-soft">
          Nothing booked this week. Add a booking to start.
        </p>
      )
    return (
      <div>
        <ul>
          {rows.slice(0, limit).map(({ day, event }) => (
            <li
              key={event.id}
              className="grid grid-cols-[6rem_minmax(0,1fr)_4.5rem] items-center gap-2 border-t border-rule py-2"
            >
              <time className="text-soft">
                {format(day, { weekday: 'short', day: 'numeric' })},{' '}
                {clock(event.start)}
              </time>
              <Chip
                event={event}
                flash={event.id === flash}
                hint="Press Delete to remove."
                className="relative pr-6"
                onRemove={() => remove(event)}
              />
              <span className="text-soft">{BARBERS[event.barber]}</span>
            </li>
          ))}
        </ul>
        {rows.length > limit && (
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setPaging({ period, limit: limit + PAGE })
              pendingFocus.current = `li:nth-child(${limit + 1}) button`
            }}
          >
            Load more ({rows.length - limit} left)
          </button>
        )}
      </div>
    )
  }

  const body = {
    Day: () =>
      grid([
        {
          heading: format(current, { weekday: 'long' }),
          day: current,
          list: eventsOn(events, current),
        },
      ]),
    Week: () =>
      grid(
        Array.from({ length: 7 }, (_, i) => {
          const day = add(monday(current), i)
          return {
            heading: `${format(day, { weekday: 'short' })} ${day.getDate()}`,
            day,
            list: eventsOn(events, day),
          }
        }),
      ),
    Resource: () =>
      grid(
        BARBERS.map((name, barber) => ({
          heading: name,
          day: current,
          barber,
          list: eventsOn(events, current).filter((e) => e.barber === barber),
        })),
      ),
    Month: month,
    List: agenda,
  }

  return (
    <div
      ref={root}
      data-cal
      className="col-span-full mt-6 min-w-0 text-meta print:hidden"
      role="group"
      aria-label="Example scheduling calendar"
    >
      <div className="flex items-center justify-between gap-4">
        <strong className="text-body font-semibold">
          {view === 'Day' || view === 'Resource'
            ? format(current, {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })
            : format(current, { month: 'long', year: 'numeric' })}
        </strong>
        <span>
          <button
            type="button"
            className={`${NAV} rounded-l-md`}
            onClick={() => step(-1)}
          >
            Prev
          </button>
          <button
            type="button"
            className={`${NAV} rounded-r-md border-l-0`}
            onClick={() => step(1)}
          >
            Next
          </button>
        </span>
      </div>
      <div className="my-2.5 flex justify-between gap-1 rounded-lg bg-wash p-1">
        {VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            className={TAB}
            aria-pressed={v === view}
            onClick={() => show(v)}
          >
            {v}
          </button>
        ))}
      </div>
      {body[view]()}
      <div className="flex flex-wrap items-center gap-x-6">
        <button
          type="button"
          className="text-button"
          onClick={() => addRandom('Booking', 'booking')}
        >
          Add booking
        </button>
        <button
          type="button"
          className="text-button"
          onClick={() => addRandom('Break', 'break')}
        >
          Add break
        </button>
        <button
          type="button"
          className="text-button"
          onClick={() => {
            setEvents(sampleEvents())
            setCurrent(date(24))
            setFlash(0)
            setPaging({ period: '', limit: PAGE })
            setStatus('Back to the sample week.')
          }}
        >
          Start again
        </button>
      </div>
      <p className="mt-1 grid gap-1">
        <output aria-live="polite">{status}</output>
        <span className="text-soft">
          A small example with made-up bookings, not the client’s system.
        </span>
      </p>
    </div>
  )
}
