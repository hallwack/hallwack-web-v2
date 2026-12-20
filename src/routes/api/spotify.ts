// Server route at /api/spotify: what is playing now, or what played last.
// Needs the secrets SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET and SPOTIFY_REFRESH_TOKEN.
import { createFileRoute } from '@tanstack/react-router'

const API = 'https://api.spotify.com/v1/me/player'
const TIMEOUT_MS = 5000

interface Track {
  name: string
  duration_ms: number
  artists: Array<{ name: string }>
  external_urls?: { spotify?: string }
  album?: {
    name: string
    external_urls?: { spotify?: string }
    images?: Array<{ url: string }>
  }
}

interface Context {
  type: string
  uri: string
}

// What the route answers with, plus how long the server may reuse it.
interface Result {
  body: object
  status: number
  ttl: number // seconds
}

// Authorized fetch against the Spotify API (retries once on a rejected token).
type Fetcher = (url: string) => Promise<Response>

// Errors are never cached by browsers or proxies.
const send = ({ body, status, ttl }: Result) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json',
      'cache-control': status === 200 ? `public, max-age=${ttl}` : 'no-store',
    },
  })

// ---------------------------------------------------------------------------
// Module-level caches. They live as long as the Node process, so they must be
// declared here and not inside a function.
// ---------------------------------------------------------------------------

// The access token is valid for about an hour; refresh it only when needed.
let cachedToken: { value: string; exp: number } | null = null

// The last answer, so a crowd of visitors costs Spotify only one set of calls.
let cachedResult: { result: Result; exp: number } | null = null

// Visitors who arrive while a lookup is running wait for that same lookup.
let inflight: Promise<Result> | null = null

async function getToken(id: string, secret: string, refresh: string) {
  if (cachedToken && Date.now() < cachedToken.exp) return cachedToken.value

  const auth = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      authorization: `Basic ${btoa(`${id}:${secret}`)}`,
      'content-type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refresh,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!auth.ok) return null

  const { access_token, expires_in } = await auth.json()
  cachedToken = {
    value: access_token as string,
    exp: Date.now() + (Number(expires_in ?? 3600) - 60) * 1000, // keep a 60 s margin
  }
  return cachedToken.value
}

// The first songs of a playlist, in its own order. Spotify only gives these for
// playlists the account owns or collaborates on; otherwise the list is empty.
async function firstSongs(spotify: Fetcher, id: string) {
  try {
    const res = await spotify(
      `https://api.spotify.com/v1/playlists/${id}/items?limit=5`,
    )
    if (!res.ok) return []
    // Entries can be podcast episodes, which have no artists.
    type Song = Partial<Track>
    const { items = [] }: { items?: Array<{ item?: Song; track?: Song }> } =
      await res.json()
    return items.flatMap(({ item, track }) => {
      const song = item ?? track
      if (!song?.name) return []
      const artist = (song.artists ?? []).map((a) => a.name).join(', ')
      return [{ title: song.name, artist }]
    })
  } catch {
    return []
  }
}

// The playlist being played from. Only public ones are named, so a private
// playlist never reaches a visitor. Spotify's own mixes often cannot be read.
async function publicPlaylist(spotify: Fetcher, context: Context | null) {
  if (context?.type !== 'playlist') return null
  const id = context.uri.split(':').at(-1)
  if (!id) return null
  try {
    const res = await spotify(
      `https://api.spotify.com/v1/playlists/${id}?fields=name,public,external_urls`,
    )
    if (!res.ok) return null
    const list = await res.json()
    if (list.public !== true) return null
    return {
      name: list.name,
      url: list.external_urls?.spotify ?? '',
      songs: await firstSongs(spotify, id),
    }
  } catch {
    return null
  }
}

// One full lookup against Spotify. Throws when Spotify is unreachable or
// rate-limiting us, so the caller can fall back to the last good answer.
async function load(): Promise<Result> {
  const {
    SPOTIFY_CLIENT_ID: id,
    SPOTIFY_CLIENT_SECRET: secret,
    SPOTIFY_REFRESH_TOKEN: refresh,
  } = process.env
  // Same answer as "nothing playing", so visitors can't tell what is missing.
  if (!id || !secret || !refresh)
    return { body: { error: 'nothing to show' }, status: 404, ttl: 30 }

  const first = await getToken(id, secret, refresh)
  if (!first)
    return { body: { error: 'authorization failed' }, status: 502, ttl: 5 }
  let token = first

  const spotify: Fetcher = async (url) => {
    const call = () =>
      fetch(url, {
        headers: { authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
    let res = await call()
    if (res.status === 401) {
      // The token was rejected early: drop it, fetch a new one, try once more.
      cachedToken = null
      const fresh = await getToken(id, secret, refresh)
      if (!fresh) return res
      token = fresh
      res = await call()
    }
    return res
  }
  const get = (path: string) => spotify(`${API}${path}`)

  let track: Track | null = null
  let playing = false
  let progress = 0
  let context: Context | null = null

  const now = await get('/currently-playing')
  if (now.status === 429 || now.status >= 500)
    throw new Error(`spotify ${now.status}`)
  if (now.status === 200) {
    const data = await now.json()
    if (data.is_playing && data.currently_playing_type === 'track')
      [track, playing, progress] = [data.item, true, data.progress_ms ?? 0]
    context = data.context
  }
  if (!track) {
    const recent = await get('/recently-played?limit=1')
    if (recent.status === 429 || recent.status >= 500)
      throw new Error(`spotify ${recent.status}`)
    if (recent.ok) {
      const last = (await recent.json()).items?.[0]
      // The context has to be the one this song was played from.
      track = last?.track ?? null
      context = last?.context ?? null
    }
  }
  if (!track)
    return { body: { error: 'nothing to show' }, status: 404, ttl: 30 }

  const body = {
    playing,
    // Position in the song; the recently played list has none.
    progress,
    duration: track.duration_ms,
    playlist: await publicPlaylist(spotify, context),
    // Named only when the song was played from its album.
    album:
      context?.type === 'album' && track.album
        ? {
            name: track.album.name,
            url: track.album.external_urls?.spotify ?? '',
          }
        : null,
    title: track.name,
    artist: track.artists.map((a) => a.name).join(', '),
    url: track.external_urls?.spotify ?? '',
    art: track.album?.images?.at(-1)?.url ?? '',
    // The middle size, sharp enough for the record shown on hover.
    cover: (track.album?.images?.[1] ?? track.album?.images?.[0])?.url ?? '',
  }
  // A moving position goes stale quickly, so keep it for less time.
  return { body, status: 200, ttl: playing ? 10 : 30 }
}

// Runs a lookup and remembers the answer. If Spotify fails, the last good
// answer is served again (and not retried for 15 s) instead of an error.
async function refreshResult(): Promise<Result> {
  try {
    const result = await load()
    cachedResult = { result, exp: Date.now() + result.ttl * 1000 }
    return result
  } catch {
    if (cachedResult) {
      cachedResult.exp = Date.now() + 15_000
      return cachedResult.result
    }
    return { body: { error: 'unavailable' }, status: 502, ttl: 0 }
  }
}

async function nowPlaying() {
  if (cachedResult && Date.now() < cachedResult.exp)
    return send(cachedResult.result)

  inflight ??= refreshResult().finally(() => {
    inflight = null
  })
  return send(await inflight)
}

export const Route = createFileRoute('/api/spotify')({
  server: { handlers: { GET: nowPlaying } },
})
