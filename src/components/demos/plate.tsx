// Practice plate map: pieces sit at coordinates, grow to a neighbour, and take
// freehand marks. Right is +x and down is +y.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { fadeAway, fadeIn, popIn } from './motion'

const SAMPLES = [
  'M52 56c-6-14 8-22 17-12s14 20 24 14 8-22 20-16 14 14 26 10 16 2 26 3',
  'M70 62c-4-18 10-24 22-16s18 14 32 10 12 6 16-8c-6 6-14 8-18 2',
]
// [side, dx, dy] from an empty slot to the piece it would grow from
const SIDES = [
  ['left', 1, 0],
  ['right', -1, 0],
  ['top', 0, 1],
  ['bottom', 0, -1],
] as const
const RANGE = [-1, 0, 1, 2]

type Pieces = Partial<Record<string, Array<string>>>

const start = (): Pieces => ({ '0,0': [SAMPLES[0]], '1,0': [SAMPLES[1]] })
const coord = (key: string) => `(${key.replace(',', ', ')})`

export function PlateDemo() {
  const [pieces, setPieces] = useState(start)
  const [history, setHistory] = useState<Array<Pieces>>([])
  const [status, setStatus] = useState(
    'Draw a fault on a plate, or add the piece next to it.',
  )
  // Added pieces grow in. The class stays, so a later edit cannot replay it.
  const [added, setAdded] = useState<Array<string>>([])
  // Pieces to animate once shown: popped in, or faded from an opacity.
  const arrivals = useRef<Array<[string, number | 'pop']>>([])
  const map = useRef<HTMLDivElement>(null)
  const undoButton = useRef<HTMLButtonElement>(null)
  const pendingFocus = useRef<string>(null)

  useLayoutEffect(() => {
    for (const [key, how] of arrivals.current) {
      const cell = map.current?.querySelector(
        `[data-key="${key}"]`,
      )?.parentElement
      if (!cell) continue
      if (how === 'pop') popIn(cell)
      else fadeIn(cell, how)
    }
    arrivals.current = []
  }, [pieces])

  useEffect(() => {
    const target = pendingFocus.current
    if (!target) return
    pendingFocus.current = null
    if (target === 'undo') undoButton.current?.focus()
    else
      map.current?.querySelector<SVGElement>(`[data-key="${target}"]`)?.focus()
  }, [pieces])

  const change = (next: Pieces, message: string, focus?: string) => {
    setHistory([...history, pieces])
    setPieces(next)
    setStatus(message)
    setAdded([...added, ...Object.keys(next).filter((key) => !pieces[key])])
    pendingFocus.current = focus ?? null
  }

  // Undo and Start again. What goes fades out, and pieces that stay as they are
  // hold still. Start again pops the rest in; Undo fades them, never to blank.
  const restore = (next: Pieces, pop = false) => {
    for (const key of Object.keys(pieces)) {
      const piece = map.current?.querySelector(`[data-key="${key}"]`)
      const cell = piece?.parentElement
      if (!next[key] && cell) fadeAway(cell, map.current!)
    }
    arrivals.current = Object.keys(next)
      .filter((key) => next[key]?.join() !== pieces[key]?.join())
      .map((key) => [key, pop ? 'pop' : pieces[key] ? 0.4 : 0])
    setAdded([])
    setPieces(next)
  }

  const addStroke = (key: string, d: string, focus?: string) =>
    change(
      { ...pieces, [key]: [...(pieces[key] ?? []), d] },
      `Fault marked on piece ${coord(key)}.`,
      focus,
    )

  const remove = (key: string) => {
    const cell = map.current?.querySelector(
      `[data-key="${key}"]`,
    )?.parentElement
    if (cell) fadeAway(cell, map.current!)
    const next = { ...pieces }
    delete next[key]
    change(next, `Deleted piece ${coord(key)}. Undo brings it back.`, 'undo')
  }

  return (
    <figure className="col-span-full mt-6 print:hidden">
      <div
        ref={map}
        className="grid grid-cols-4 gap-2 max-phone:gap-1.25"
        role="group"
        aria-label="Practice map of plate pieces"
      >
        {RANGE.flatMap((y) =>
          RANGE.map((x) => {
            const key = `${x},${y}`
            const marks = pieces[key]
            const side = SIDES.find(
              ([, dx, dy]) => pieces[`${x + dx},${y + dy}`],
            )
            return (
              <div
                key={key}
                className="relative aspect-[2/1.25] min-w-0 max-phone:aspect-square"
              >
                {marks ? (
                  <div
                    className={`size-full ${added.includes(key) ? 'pop' : ''}`}
                  >
                    <Piece
                      id={key}
                      marks={marks}
                      onStroke={(d) => addStroke(key, d)}
                      onSample={() =>
                        addStroke(
                          key,
                          SAMPLES[marks.length % SAMPLES.length],
                          key,
                        )
                      }
                    />
                    <span className="pointer-events-none absolute top-1 left-1.5 text-tiny leading-[1.4] text-soft tabular-nums max-phone:left-1">
                      {coord(key)}
                    </span>
                    {key !== '0,0' && (
                      <button
                        type="button"
                        className="tip absolute top-0.5 right-0.5 grid size-7 cursor-pointer place-items-center rounded-[3px] bg-paper text-soft hover:bg-wash hover:text-blue max-phone:size-6"
                        aria-label={`Delete piece ${x}, ${y}`}
                        onClick={() => remove(key)}
                      >
                        <svg
                          className="size-3.5 fill-none stroke-current stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
                        </svg>
                      </button>
                    )}
                  </div>
                ) : (
                  side && (
                    <button
                      type="button"
                      className="add size-full cursor-pointer rounded-[3px] border border-dashed border-rule text-meta text-blue hover:border-solid hover:bg-wash max-phone:text-xs"
                      aria-label={`Add a piece ${side[0]} of piece ${x + side[1]}, ${y + side[2]}`}
                      onClick={() =>
                        change(
                          { ...pieces, [key]: [] },
                          `Added piece ${coord(key)}.`,
                          key,
                        )
                      }
                    >
                      Add {side[0]}
                    </button>
                  )
                )}
              </div>
            )
          }),
        )}
      </div>
      <div className="mt-2 flex gap-6">
        <button
          ref={undoButton}
          className="text-button"
          type="button"
          aria-disabled={!history.length}
          onClick={() => {
            const previous = history.at(-1)
            if (!previous) return
            restore(previous)
            setHistory(history.slice(0, -1))
            setStatus('Undone.')
          }}
        >
          Undo
        </button>
        <button
          className="text-button"
          type="button"
          onClick={() => {
            restore(start(), true)
            setHistory([])
            setStatus('Back to two pieces.')
          }}
        >
          Start again
        </button>
      </div>
      <figcaption className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1 text-meta">
        <output aria-live="polite">{status}</output>{' '}
        <span className="text-soft">
          A small sketch of the idea with made-up marks, not the client’s
          system.
        </span>
      </figcaption>
    </figure>
  )
}

function Piece({
  id,
  marks,
  onStroke,
  onSample,
}: {
  id: string
  marks: Array<string>
  onStroke: (d: string) => void
  onSample: () => void
}) {
  const points = useRef<Array<string>>(null)
  const [draft, setDraft] = useState('')

  const at = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const clamp = (v: number, max: number) =>
      Math.round(Math.min(max, Math.max(0, v)))
    return `${clamp(((e.clientX - box.left) / box.width) * 200, 200)} ${clamp(((e.clientY - box.top) / box.height) * 125, 125)}`
  }
  const finish = () => {
    if (!points.current) return
    if (points.current.length > 1) onStroke(`M${points.current.join('L')}`)
    points.current = null
    setDraft('')
  }

  return (
    <svg
      viewBox="0 0 200 125"
      preserveAspectRatio="none"
      className="block size-full cursor-crosshair touch-none rounded-[3px] border-[1.6px] border-ink fill-none stroke-blue stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round] [&_path]:[vector-effect:non-scaling-stroke]"
      tabIndex={0}
      role="button"
      data-key={id}
      aria-label={`Plate piece ${id.replace(',', ', ')}, ${marks.length} marks. Press Enter to add a sample mark.`}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        points.current = [at(e)]
      }}
      onPointerMove={(e) => {
        if (!points.current) return
        points.current.push(at(e))
        setDraft(`M${points.current.join('L')}`)
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return
        e.preventDefault()
        onSample()
      }}
    >
      {marks.map((d, i) => (
        <path key={i} d={d} />
      ))}
      {draft && <path d={draft} />}
    </svg>
  )
}
