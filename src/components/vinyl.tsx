import { useRef, useState } from 'react'
import type { PointerEvent } from 'react'

const SIZE = 96 // px, matches size-24
const GAP = 16

/** Shows the record beside a mouse pointer while it is over an element. */
export function useVinyl() {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  const follow = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || !ref.current) return
    // Below and right of the pointer, flipping where that would leave the screen.
    const place = (at: number, room: number) =>
      at + GAP + SIZE > room ? at - GAP - SIZE : at + GAP
    ref.current.style.translate = `${place(e.clientX, document.documentElement.clientWidth)}px ${place(e.clientY, innerHeight)}px`
    setShown(true)
  }

  return {
    ref,
    shown,
    handlers: {
      onPointerEnter: follow,
      onPointerMove: follow,
      onPointerLeave: () => setShown(false),
    },
  }
}

/** A vinyl record with the cover as its label. Decorative. */
export function Vinyl({
  art,
  ref,
  shown,
}: {
  art: string
  ref: React.Ref<HTMLDivElement>
  shown: boolean
}) {
  return (
    <div
      ref={ref}
      className="pointer-events-none fixed top-0 left-0 z-20 size-24 print:hidden [.no-tips_&]:hidden"
      aria-hidden="true"
    >
      {/* Grows in and out here, apart from the outer position and inner spin. */}
      <div
        className={`size-full motion-safe:transition-[opacity,scale,visibility] motion-safe:duration-300 motion-safe:ease-ink ${shown ? 'visible scale-100 opacity-100' : 'invisible scale-50 opacity-0'}`}
      >
        <div className="grid size-full place-items-center rounded-full border border-soft bg-[repeating-radial-gradient(circle,#111_0_2px,#2b2b2b_2px_3px)] motion-safe:animate-spin motion-safe:[animation-duration:1.8s]">
          <div
            className="grid size-3/5 place-items-center rounded-full bg-soft bg-cover bg-center"
            style={
              art ? { backgroundImage: `url("${encodeURI(art)}")` } : undefined
            }
          >
            <span className="size-2 rounded-full border border-soft bg-paper" />
          </div>
        </div>
      </div>
    </div>
  )
}
