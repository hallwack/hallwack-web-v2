// One event in the calendar: click, drag with a mouse or finger, use the arrow
// keys to move it, or Delete / × to remove it.
import { useRef } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import { clock } from './calendar-model'
import type { CalEvent } from './calendar-model'

const KIND = { booking: 'bg-booking', break: 'bg-break', other: 'bg-other' }
const CHIP =
  'block min-w-0 cursor-pointer touch-none truncate rounded-sm px-1 py-0.5 text-left text-tiny leading-[1.35] text-white select-none'

export interface Drop {
  /** The element under the pointer that carries data-day. */
  zone: HTMLElement
  /** Where the pointer let go, and how far below the chip's top it grabbed. */
  clientY: number
  grab: number
  /** Where the dragged chip was when let go. */
  from: DOMRect
}

export function Chip({
  event,
  hint,
  className = '',
  style,
  flash,
  timed,
  onActivate,
  onDrop,
  onArrow,
  onRemove,
}: {
  event: CalEvent
  hint: string
  className?: string
  style?: CSSProperties
  flash: boolean
  /** Show the start and end time above the title. */
  timed?: boolean
  onActivate?: () => void
  onDrop?: (drop: Drop) => void
  onArrow?: (x: number, y: number) => void
  onRemove?: () => void
}) {
  const from = useRef<{ x: number; y: number; grab: number }>(null)
  const moved = useRef(false)

  const release = (node: HTMLElement) => {
    from.current = null
    node.style.translate = node.style.zIndex = node.style.opacity = ''
  }

  const drag = onDrop && {
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      if (!e.isPrimary || e.button !== 0) return
      const { top } = e.currentTarget.getBoundingClientRect()
      from.current = { x: e.clientX, y: e.clientY, grab: e.clientY - top }
      moved.current = false
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e: PointerEvent<HTMLButtonElement>) => {
      if (!from.current) return
      const x = e.clientX - from.current.x
      const y = e.clientY - from.current.y
      if (!moved.current && Math.hypot(x, y) < 5) return
      moved.current = true
      const { style: css } = e.currentTarget
      css.translate = `${x}px ${y}px`
      css.zIndex = '20'
      css.opacity = '0.85'
    },
    onPointerCancel: (e: PointerEvent<HTMLButtonElement>) =>
      release(e.currentTarget),
    onPointerUp: (e: PointerEvent<HTMLButtonElement>) => {
      if (!from.current) return
      const { grab } = from.current
      const dragged = e.currentTarget.getBoundingClientRect()
      release(e.currentTarget)
      if (!moved.current) return
      const zone = document
        .elementsFromPoint(e.clientX, e.clientY)
        .find((el) => el.matches('[data-day]'))
      if (zone && e.currentTarget.closest('[data-cal]')?.contains(zone))
        onDrop({
          zone: zone as HTMLElement,
          clientY: e.clientY,
          grab,
          from: dragged,
        })
    },
  }

  return (
    <button
      type="button"
      data-id={event.id}
      className={`${CHIP} ${KIND[event.kind]} ${flash ? 'flash' : ''} ${timed ? '' : 'pointer-coarse:min-h-6'} ${timed && onRemove ? 'pt-3.5! leading-[1.2]!' : ''} ${className}`}
      style={style}
      aria-label={`${event.title}, ${clock(event.start)} to ${clock(event.end)}. ${hint}`}
      onClick={() => {
        if (!moved.current) onActivate?.()
      }}
      onKeyDown={(e) => {
        if (onRemove && (e.key === 'Delete' || e.key === 'Backspace')) {
          e.preventDefault()
          onRemove()
          return
        }
        const arrow = {
          ArrowLeft: [-1, 0],
          ArrowRight: [1, 0],
          ArrowUp: [0, -1],
          ArrowDown: [0, 1],
        }[e.key]
        if (!arrow || !onArrow) return
        e.preventDefault()
        onArrow(arrow[0], arrow[1])
      }}
      {...drag}
    >
      {timed && (
        <small className="block truncate text-micro">
          {clock(event.start)}
          <span className="@max-[4.25rem]:hidden">-{clock(event.end)}</span>
        </small>
      )}
      {event.title}
      {onRemove && (
        // Pointer shortcut; keyboards use Delete.
        <span
          className={`absolute right-0 grid cursor-pointer place-items-center rounded-sm hover:bg-black/25 ${timed ? 'top-0 size-4 pointer-coarse:before:absolute pointer-coarse:before:-inset-1' : 'top-1/2 size-6 -translate-y-1/2'}`}
          aria-hidden="true"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
        >
          <svg
            className="size-2.5 fill-none stroke-current stroke-2"
            viewBox="0 0 10 10"
          >
            <path d="M2 2l6 6M8 2L2 8" />
          </svg>
        </span>
      )}
    </button>
  )
}
