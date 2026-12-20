// A simulation of the point-of-sale flow: one order goes from the cashier to the
// kitchen/bar and on to the waiter. The real system syncs stations with Supabase
// Realtime; here it is one piece of state, with a made-up menu.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { fadeAway, flyFrom, popIn, receive, slideFrom } from './motion'

const MENU = [
  { name: 'Fried rice', price: 28, station: 'Kitchen' },
  { name: 'Fried noodles', price: 26, station: 'Kitchen' },
  { name: 'Chicken satay', price: 32, station: 'Kitchen' },
  { name: 'Toast', price: 18, station: 'Kitchen' },
  { name: 'Iced coffee', price: 22, station: 'Bar' },
  { name: 'Lemon tea', price: 15, station: 'Bar' },
  { name: 'Avocado juice', price: 24, station: 'Bar' },
  { name: 'Hot chocolate', price: 20, station: 'Bar' },
]
const STATIONS = ['Kitchen', 'Bar']
const TABLES = [4, 2, 7, 5]
const STEP = 1100 // pause between steps of a played order
const PICK = 500 // and between the items the cashier enters
const PAYING = 900 // how long the pretend payment takes
const PLAYED = ['Fried rice', 'Iced coffee', 'Iced coffee']

type Cart = Partial<Record<string, number>>
interface Order {
  id: number
  items: string
  stage: 'kitchen' | 'ready'
}

const sample = (): Array<Order> => [
  { id: 1, items: '1 Toast, 1 Lemon tea', stage: 'kitchen' },
]
const table = (id: number) => TABLES[(id - 1) % TABLES.length]
const lines = (cart: Cart) =>
  MENU.filter((m) => cart[m.name]).map((m) => `${cart[m.name]} ${m.name}`)

export function PosDemo() {
  const [cart, setCart] = useState<Cart>({})
  const [orders, setOrders] = useState(sample)
  const [next, setNext] = useState(2)
  // The order being played: its id, and whether the cashier enters it first.
  // Items the visitor already picked are played as they are.
  const [playing, setPlaying] = useState<{ id: number; enter: boolean }>()
  const [paying, setPaying] = useState(false)
  const [status, setStatus] = useState(
    'Add items from the menu and take payment, or play an order.',
  )
  const root = useRef<HTMLDivElement>(null)
  const till = useRef<HTMLUListElement>(null)
  const flight = useRef<{ id: number; from: DOMRect }>(null)
  const returning = useRef<Array<number>>([]) // to pop in after Start again
  const places = useRef<Array<[number, DOMRect]>>([]) // cards before a change

  const card = (id: number) =>
    root.current?.querySelector<HTMLElement>(`[data-order="${id}"]`)
  // Where the cards are now, so the ones left behind can close the gap.
  const remember = (leaving?: number) => {
    places.current = orders
      .filter((o) => o.id !== leaving)
      .map((o) => [o.id, card(o.id)!.getBoundingClientRect()])
  }
  const total = MENU.reduce((sum, m) => sum + m.price * (cart[m.name] ?? 0), 0)

  useLayoutEffect(() => {
    for (const id of returning.current) {
      const node = card(id)
      if (node) popIn(node)
    }
    returning.current = []
    for (const [id, from] of places.current) {
      const node = card(id)
      if (node) slideFrom(node, from)
    }
    places.current = []

    if (!flight.current) return
    const { id, from } = flight.current
    flight.current = null
    const node = card(id)
    if (!node) return
    // A new arrival is last in its queue: bring it into the screen first.
    const list = node.parentElement!
    list.scrollTop = list.scrollHeight
    flyFrom(node, from, root.current!)
    receive(node.closest('section')!, 400)
  }, [orders])

  const add = (name: string) => {
    setCart((old) => ({ ...old, [name]: (old[name] ?? 0) + 1 }))
    setStatus(`${name} added at the cashier.`)
  }

  const pay = () => {
    setPaying(true)
    setStatus(`Taking payment for order ${next}.`)
  }

  const send = () => {
    setPaying(false)
    remember()
    flight.current = { id: next, from: till.current!.getBoundingClientRect() }
    setOrders([
      ...orders,
      { id: next, items: lines(cart).join(', '), stage: 'kitchen' },
    ])
    setCart({})
    setNext(next + 1)
    setStatus(`Order ${next} paid. It is now on the kitchen/bar screen.`)
  }

  // Keep keyboard focus on a screen when its pressed button leaves it.
  const keepFocus = (node: HTMLElement) => {
    if (!node.contains(document.activeElement)) return
    const screen = node.closest('section')!
    const other = [...screen.querySelectorAll('button')].find(
      (button) => !node.contains(button),
    )
    ;(other ?? screen).focus({ preventScroll: true })
  }

  const ready = (id: number) => {
    const node = card(id)!
    flight.current = { id, from: node.getBoundingClientRect() }
    keepFocus(node)
    remember(id)
    const done = orders.find((o) => o.id === id)!
    setOrders([
      ...orders.filter((o) => o !== done),
      { ...done, stage: 'ready' },
    ])
    setStatus(`Order ${id} is ready. The waiter has it.`)
  }

  const serve = (id: number) => {
    const node = card(id)!
    keepFocus(node)
    fadeAway(node, root.current!)
    remember(id)
    setOrders(orders.filter((o) => o.id !== id))
    setStatus(`Order ${id} served at table ${table(id)}.`)
  }

  // The payment goes through after a moment, then the order is sent.
  useEffect(() => {
    if (!paying) return
    const timer = setTimeout(send, PAYING)
    return () => clearTimeout(timer)
  }, [paying])

  // A played order takes one step at a time.
  useEffect(() => {
    if (!playing || paying) return
    const order = orders.find((o) => o.id === playing.id)
    const entering = playing.enter && !order && picked < PLAYED.length
    const timer = setTimeout(
      () => {
        if (order?.stage === 'kitchen') ready(order.id)
        else if (order) {
          serve(order.id)
          setPlaying(undefined)
        } else if (entering) add(PLAYED[picked])
        else pay()
      },
      entering ? PICK : STEP,
    )
    return () => clearTimeout(timer)
  }, [playing, paying, cart, orders])

  const play = () => {
    if (playing) {
      setPlaying(undefined)
      setPaying(false) // a played payment stops with the play
      setStatus('Stopped. Carry on by hand.')
      return
    }
    if (paying) return
    setPlaying({ id: next, enter: !picked })
    setStatus(
      `Playing ${picked ? 'your' : 'one'} order, from cashier to waiter.`,
    )
  }

  const restart = () => {
    const first = sample()
    for (const order of orders) {
      const node = card(order.id)
      if (node && !first.some((o) => o.id === order.id))
        fadeAway(node, root.current!)
    }
    returning.current = first
      .filter((o) => orders.find((now) => now.id === o.id)?.stage !== o.stage)
      .map((o) => o.id)
    setOrders(first)
    setCart({})
    setNext(2)
    setPlaying(undefined)
    setPaying(false)
    setStatus('Back to one order in the kitchen.')
  }

  const busy = !!playing || paying
  const picked = Object.values(cart).reduce<number>((n, q) => n + q!, 0)

  const payButton = (className: string) => (
    <button
      type="button"
      className={`demo-button ${className} ${total && !paying ? 'demo-button-primary' : ''}`}
      aria-disabled={busy || !total}
      onClick={() => busy || !total || pay()}
    >
      {paying && <Spinner />}
      {paying ? 'Paying' : 'Take payment'}
    </button>
  )

  const queue = (
    stage: Order['stage'],
    action: string,
    act: (id: number) => void,
    empty: string,
  ) => {
    const list = orders.filter((o) => o.stage === stage)
    if (!list.length) return <p className="enter-fade text-soft">{empty}</p>
    return (
      <ul className="relative -mx-1.5 min-h-0 flex-1 overflow-y-auto px-1.5 pb-1">
        {list.map((o) => (
          <li
            key={o.id}
            data-order={o.id}
            className="border-b border-rule bg-paper py-1.5"
          >
            <b className="font-semibold">
              Order {o.id}, table {table(o.id)}
            </b>
            <p className="text-soft">{o.items}</p>
            <button
              type="button"
              className="demo-button mt-1.5 w-full"
              aria-disabled={busy}
              aria-label={`${action}: order ${o.id}`}
              onClick={() => busy || act(o.id)}
            >
              {action}
            </button>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div
      ref={root}
      className="col-span-full mt-6 min-w-0 text-meta print:hidden"
      role="group"
      aria-label="Example point of sale, three stations"
    >
      {/* Above the screens, so nothing that happens below can move them. */}
      <div className="flex flex-wrap gap-x-6">
        <button
          type="button"
          className="text-button"
          aria-disabled={paying && !playing}
          onClick={play}
        >
          {playing ? 'Stop' : 'Play an order'}
        </button>
        <button type="button" className="text-button" onClick={restart}>
          Start again
        </button>
      </div>
      <section
        aria-labelledby="pos-menu"
        className="mb-3 rounded-lg border-[1.6px] border-ink px-2.5 py-2"
      >
        <h4 id="pos-menu" className="border-b border-rule pb-1 font-semibold">
          Menu
        </h4>
        {STATIONS.map((station) => (
          <div
            key={station}
            role="group"
            aria-label={station}
            className="mt-2 flex flex-wrap items-center gap-2"
          >
            <span className="w-full text-soft">{station}</span>
            {MENU.filter((m) => m.station === station).map((m) => (
              <button
                key={m.name}
                type="button"
                className="demo-button"
                aria-disabled={busy}
                aria-label={`Add ${m.name}, ${m.price} thousand rupiah`}
                onClick={() => busy || add(m.name)}
              >
                <Plus />
                {m.name}
                <span className="text-soft tabular-nums">{m.price}k</span>
              </button>
            ))}
          </div>
        ))}
      </section>
      {/* Phones: the till is below the menu, so the order stays in reach. */}
      <div className="sticky bottom-2 z-10 mb-3 hidden items-center gap-3 rounded-lg border-[1.6px] border-ink bg-paper px-2.5 py-2 max-phone:flex">
        <p key={picked} className="pop min-w-0 flex-1 origin-left">
          {picked ? (
            <b className="font-semibold tabular-nums">
              {picked} {picked === 1 ? 'item' : 'items'} · {total}k
            </b>
          ) : (
            status
          )}
        </p>
        {payButton('shrink-0')}
      </div>
      <div className="grid grid-cols-3 gap-3 max-phone:grid-cols-1">
        <Screen name="Cashier">
          <ul
            ref={till}
            className="min-h-0 flex-1 overflow-y-auto max-phone:min-h-12 max-phone:flex-none"
          >
            {lines(cart).map((line) => (
              // Keyed by its text, so a new quantity pops again.
              <li key={line} className="pop origin-left">
                {line}
              </li>
            ))}
            {!total && <li className="enter-fade text-soft">No items yet</li>}
          </ul>
          <div className="max-phone:hidden">
            <p className="flex justify-between py-1.5 font-semibold">
              Total <span className="tabular-nums">{total}k</span>
            </p>
            {payButton('w-full')}
          </div>
        </Screen>
        <Screen name="Kitchen / bar">
          {queue('kitchen', 'Mark ready', ready, 'Waiting for paid orders.')}
        </Screen>
        <Screen name="Waiter">
          {queue('ready', 'Served', serve, 'Nothing to carry yet.')}
        </Screen>
      </div>
      <p className="mt-3 grid gap-1">
        <output aria-live="polite">{status}</output>
        <span className="text-soft">
          A simulation with a made-up menu. No server or payment is involved.
        </span>
      </p>
    </div>
  )
}

function Plus() {
  return (
    <svg
      className="size-3 shrink-0 fill-none stroke-current stroke-2 opacity-60 [stroke-linecap:round]"
      viewBox="0 0 12 12"
      aria-hidden="true"
    >
      <path d="M6 1v10M1 6h10" />
    </svg>
  )
}

function Spinner() {
  return (
    <svg
      className="size-3.5 shrink-0 fill-none stroke-current stroke-2 [stroke-linecap:round] motion-safe:animate-spin"
      viewBox="0 0 16 16"
      aria-hidden="true"
    >
      <path d="M8 2a6 6 0 0 1 6 6" />
      <circle cx="8" cy="8" r="6" className="opacity-25" />
    </svg>
  )
}

function Screen({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section
      tabIndex={-1}
      aria-label={name}
      className="flex h-80 min-w-0 flex-col rounded-lg border-[1.6px] border-ink px-2.5 py-2 max-phone:h-auto max-phone:min-h-28"
    >
      <h4 className="mb-1 border-b border-rule pb-1 font-semibold">{name}</h4>
      {children}
    </section>
  )
}
