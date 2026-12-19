// A simulation of the NFC middleware: the same event types it sends over
// WebSocket, with made-up UIDs.
import { useEffect, useRef, useState } from 'react'

const READER = 'Demo NFC Reader'
const UIDS = ['04A23F1B7C5E80', '049C51D2AA6180', '0417B8E43D5F81']

interface Message {
  id: number
  type: string
  time: string
  payload: string
}

const message = (id: number, type: string, data = {}): Message => ({
  id,
  type,
  time: new Date().toLocaleTimeString('en-GB'),
  payload: JSON.stringify({ ...data, reader: READER }),
})
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

export function NfcDemo() {
  const [log, setLog] = useState(() => [message(0, 'reader_connected')])
  const [present, setPresent] = useState(false)
  const [read, setRead] = useState(false)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState(
    'Tap the card to see what the middleware sends.',
  )
  const count = useRef(1)
  const taps = useRef(0)
  const tapButton = useRef<HTMLButtonElement>(null)
  const quickButton = useRef<HTMLButtonElement>(null)
  const pendingFocus = useRef<HTMLButtonElement>(null)

  // Buttons are disabled while busy, so focus is restored once they are back.
  useEffect(() => {
    if (busy) return
    pendingFocus.current?.focus()
    pendingFocus.current = null
  }, [busy])

  const send = (type: string, data?: object) => {
    const next = message(count.current++, type, data)
    setLog((old) => [next, ...old].slice(0, 4))
  }
  const remove = () => {
    setPresent(false)
    setRead(false)
    send('card_removed')
  }

  const tap = async () => {
    if (present) {
      remove()
      setStatus('Card removed.')
      return
    }
    setPresent(true)
    setBusy(true)
    await wait(450)
    const uid = UIDS[taps.current++ % UIDS.length]
    setRead(true)
    send('card_detected', { uid })
    setStatus(`Card read: ${uid}.`)
    pendingFocus.current = tapButton.current
    setBusy(false)
  }

  const quick = async () => {
    setPresent(true)
    setBusy(true)
    await wait(250)
    send('error', { message: 'Failed to read card UID' })
    remove()
    setStatus('The card left too soon, so the read failed.')
    pendingFocus.current = quickButton.current
    setBusy(false)
  }

  return (
    <div className="col-span-full mt-6 grid min-w-0 grid-cols-[12rem_minmax(0,1fr)] items-start gap-x-6 gap-y-3 max-phone:grid-cols-1 print:hidden">
      <svg
        className={`group w-full overflow-visible fill-none stroke-blue stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round] max-phone:max-w-48 ${present ? 'on' : ''} ${read ? 'read' : ''}`}
        viewBox="0 0 160 130"
        aria-hidden="true"
      >
        <g className="stroke-ink">
          <rect x="52" y="52" width="90" height="66" rx="8" />
          <path d="M97 118v9M70 127h54" />
        </g>
        <g className="fill-paper group-[.on]:translate-x-[42px] group-[.on]:translate-y-[34px] motion-safe:transition-[translate] motion-safe:duration-400 motion-safe:ease-ink">
          <rect x="8" y="6" width="72" height="46" rx="6" />
          <path d="M17 17h14v11H17zM17 39h32M17 45h20" />
        </g>
        <g className="opacity-0 group-[.read]:opacity-100 motion-safe:transition-opacity">
          <path d="M147 66c5 6 5 16 0 22M153 58c9 11 9 27 0 38" />
        </g>
      </svg>
      <ul
        className="min-h-46 text-xs"
        aria-label="Messages sent to the browser, newest first"
      >
        {log.map((m) => (
          <li
            key={m.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 border-t border-rule py-1.25"
          >
            <b className="font-semibold">{m.type}</b>
            <time className="text-soft tabular-nums">{m.time}</time>
            <span className="col-span-full font-mono text-tiny [overflow-wrap:anywhere] text-soft">
              {m.payload}
            </span>
          </li>
        ))}
      </ul>
      <div className="col-span-full flex flex-wrap gap-x-6">
        <button
          ref={tapButton}
          className="text-button"
          type="button"
          disabled={busy}
          onClick={tap}
        >
          {present ? 'Remove card' : 'Tap card'}
        </button>
        <button
          ref={quickButton}
          className="text-button"
          type="button"
          disabled={busy || present}
          onClick={quick}
        >
          Lift it too fast
        </button>
      </div>
      <p className="col-span-full grid gap-1 text-meta">
        <output aria-live="polite">{status}</output>{' '}
        <span className="text-soft">
          A simulation with made-up card numbers. No real reader is involved.
        </span>
      </p>
    </div>
  )
}
