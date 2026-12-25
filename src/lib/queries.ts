// Every query the pages run: its key, its fetcher and how long it stays fresh.
import { queryOptions } from '@tanstack/react-query'
import { fetchJson } from './fetch-json'

export interface Day {
  date: string
  count: number
  level: number
}

export interface Contributions {
  total: number
  since: string
  days: Array<Day>
}

export type Repository = { name: string; url: string } & Partial<
  Record<'commit' | 'pullRequest' | 'issue' | 'review', number>
>

export interface Track {
  playing: boolean
  title: string
  artist: string
  url: string
  art: string
  cover: string
  progress: number
  duration: number
  /** Set when the song was played from its album. */
  album: { name: string; url: string } | null
  /** Set when the song was played from a public playlist. */
  playlist: {
    name: string
    url: string
    songs: Array<{ title: string; artist: string }>
  } | null
}

export const githubQuery = queryOptions({
  queryKey: ['github'],
  queryFn: () => fetchJson<Contributions>('/api/github'),
  staleTime: 3600_000,
  retry: false,
})

export const githubDayQuery = (date: string) =>
  queryOptions({
    queryKey: ['github', date],
    queryFn: () =>
      fetchJson<{ repositories: Array<Repository> }>(
        `/api/github?date=${date}`,
      ),
    staleTime: 3600_000,
    retry: false,
  })

export const spotifyQuery = queryOptions({
  queryKey: ['spotify'],
  queryFn: () => fetchJson<Track>('/api/spotify', { cache: 'no-store' }),
  // Every minute, or as soon as the current song should have ended.
  refetchInterval: ({ state: { data: t } }) =>
    t?.playing
      ? Math.min(60000, Math.max(5000, t.duration - t.progress + 1000))
      : 60000,
  retry: false,
})
