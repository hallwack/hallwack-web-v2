// What happened on the clicked day of the contribution grid.
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { label } from './contributions'
import type { Day } from './contributions'
import { link, newTab } from './ui'

const KINDS = [
  ['commit', 'commit'],
  ['pullRequest', 'pull request'],
  ['issue', 'issue'],
  ['review', 'review'],
] as const

type Repository = { name: string; url: string } & Partial<
  Record<(typeof KINDS)[number][0], number>
>

export interface Picked {
  day: Day
  left: number
  top: number
  origin: number
  glide: boolean
}

export function DayPopover({
  picked,
  open,
  sample,
  grid,
  onClose,
  onDismiss,
}: {
  picked?: Picked
  open: boolean
  sample?: boolean
  grid: RefObject<HTMLDivElement | null>
  /** Closed from inside: focus goes back to the day. */
  onClose: () => void
  /** Closed by clicking elsewhere. */
  onDismiss: () => void
}) {
  const box = useRef<HTMLDivElement>(null)
  const date = picked?.day.date

  useEffect(() => {
    if (open) box.current?.focus({ preventScroll: true })
  }, [open, date])

  useEffect(() => {
    if (!open) return
    const outside = (e: Event) => {
      const target = e.target as Node
      if (!box.current?.contains(target) && !grid.current?.contains(target))
        onDismiss()
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open, grid, onClose, onDismiss])

  return (
    <div
      ref={box}
      role="dialog"
      aria-label={picked ? label(picked.day) : 'Day detail'}
      tabIndex={-1}
      // Visibility is left out while opening, so the popover can take focus.
      className={`absolute z-30 w-64 max-w-full rounded-md border border-rule bg-paper p-3 text-meta motion-safe:duration-300 motion-safe:ease-ink print:hidden ${
        !open
          ? 'invisible -translate-y-2 scale-75 opacity-0 motion-safe:transition-[opacity,scale,translate,visibility]'
          : picked?.glide
            ? 'visible translate-y-0 scale-100 opacity-100 motion-safe:transition-[opacity,scale,translate,left,top]'
            : 'visible translate-y-0 scale-100 opacity-100 motion-safe:transition-[opacity,scale,translate]'
      }`}
      style={{
        left: picked?.left,
        top: picked?.top,
        transformOrigin: `${picked?.origin ?? 0}px top`,
      }}
    >
      {picked && (
        // Keyed by day, so each day's detail fades in.
        <div
          key={picked.day.date}
          className="motion-safe:transition-opacity motion-safe:duration-300 motion-safe:starting:opacity-0"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold">{label(picked.day)}</p>
            <button
              type="button"
              className="-mt-1 -mr-1 size-6 flex-none cursor-pointer rounded-[3px] text-soft hover:bg-wash hover:text-blue"
              aria-label="Close"
              onClick={onClose}
            >
              ×
            </button>
          </div>
          {sample ? (
            <p className="mt-1 text-soft">
              Sample data, so there is no detail.
            </p>
          ) : (
            picked.day.count > 0 && <Detail day={picked.day} />
          )}
        </div>
      )}
    </div>
  )
}

function Detail({ day }: { day: Day }) {
  const { data, isError } = useQuery({
    queryKey: ['github', day.date],
    queryFn: async (): Promise<{ repositories: Array<Repository> }> => {
      const res = await fetch(`/api/github?date=${day.date}`)
      if (!res.ok) throw new Error(String(res.status))
      return res.json()
    },
    staleTime: 3600_000,
    retry: false,
  })

  if (isError)
    return <p className="mt-1 text-soft">The detail could not be loaded.</p>
  if (!data) return <p className="mt-1 text-soft">Loading…</p>

  const listed = data.repositories
    .flatMap((r) => KINDS.map(([kind]) => r[kind] ?? 0))
    .reduce((sum, n) => sum + n, 0)

  return (
    <ul className="mt-1">
      {data.repositories.map((repository) => (
        <li key={repository.name} className="border-t border-rule py-1.5">
          <a
            className={`${link} [overflow-wrap:anywhere]`}
            href={repository.url}
            {...newTab}
          >
            {repository.name}
          </a>
          <span className="block text-soft">
            {KINDS.filter(([kind]) => repository[kind])
              .map(
                ([kind, noun]) =>
                  `${repository[kind]} ${noun}${repository[kind] === 1 ? '' : 's'}`,
              )
              .join(', ')}
          </span>
        </li>
      ))}
      {day.count > listed && (
        <li className="border-t border-rule py-1.5 text-soft">
          {day.count - listed} more in private repositories or other activity
        </li>
      )}
    </ul>
  )
}
