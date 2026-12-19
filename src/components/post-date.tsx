const format = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

export function PostDate({ date }: { date: string }) {
  return (
    <time className="text-meta text-soft tabular-nums" dateTime={date}>
      {format.format(new Date(date))}
    </time>
  )
}
