// Dates, sample bookings and helpers for the example scheduling calendar.

export const OPEN = 12.5 * 60 // first visible minute, 12:30
export const ROWS = 17 // half hours, until 21:00
export const BARBERS = ['Barber A', 'Barber B', 'Barber C']
export const VIEWS = ['Day', 'Week', 'Month', 'Resource', 'List'] as const

export type View = (typeof VIEWS)[number]
export type Kind = 'booking' | 'break' | 'other'
export interface CalEvent {
  id: number
  day: string
  start: number
  end: number
  title: string
  kind: Kind
  barber: number
}

export const key = (d: Date) =>
  `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
export const toDate = (dayKey: string) => {
  const [y, m, d] = dayKey.split('-').map(Number)
  return new Date(y, m, d)
}
export const add = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export const monday = (d: Date) => add(d, -((d.getDay() + 6) % 7))
export const clock = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
export const format = (d: Date, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', opts).format(d)
export const clampStart = (event: CalEvent, start: number) =>
  Math.min(Math.max(start, OPEN), OPEN + ROWS * 30 - (event.end - event.start))
export const eventsOn = (events: Array<CalEvent>, d: Date) =>
  events.filter((e) => e.day === key(d)).sort((a, b) => a.start - b.start)

// The sample follows the visitor's date, so it is never stale.
export const today = () => add(new Date(), 0) // at midnight

// [days from this week's Monday, hour, title, kind, barber]
const SAMPLE: Array<[number, number, string, Kind, number?]> = [
  [0, 13, 'Lunch break', 'break'],
  [0, 14, 'Team meeting', 'booking', 1],
  [0, 15, 'Asr break', 'break'],
  [0, 18, 'Booking', 'booking', 2],
  [1, 14, 'Booking', 'booking'],
  [1, 14, 'Lunch break', 'break', 1],
  [1, 16, 'Status check', 'other', 2],
  [2, 13, 'Break', 'break'],
  [2, 14, 'Study', 'booking', 1],
  [2, 17, 'Break', 'break', 2],
  [5, 14, 'Lunch break', 'break'],
  [5, 14, 'Booking', 'booking', 1],
  [-19, 14, 'Booking', 'booking'],
  [-10, 15, 'Booking', 'booking', 1],
  [-4, 16, 'Booking', 'booking', 2],
]

export const sampleEvents = (): Array<CalEvent> =>
  SAMPLE.map(([day, hour, title, kind, barber = 0], i) => ({
    id: i + 1,
    day: key(add(monday(today()), day)),
    start: hour * 60,
    end: hour * 60 + 60,
    title,
    kind,
    barber,
  }))
