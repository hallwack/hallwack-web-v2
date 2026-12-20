// Server route at /api/spotify: what is playing now, or what played last.
// Needs the secrets SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET and SPOTIFY_REFRESH_TOKEN.
import { createFileRoute } from '@tanstack/react-router'

const API = 'https://api.spotify.com/v1/me/player'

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

const reply = (body: object, status = 200, maxAge = 30) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json',
      'cache-control': `public, max-age=${maxAge}`,
    },
  })

interface Context {
  type: string
  uri: string
}

// The first songs of a playlist, in its own order. Spotify only gives these for
// playlists the account owns or collaborates on; otherwise the list is empty.
async function firstSongs(token: string, id: string) {
  const res = await fetch(
    `https://api.spotify.com/v1/playlists/${id}/items?limit=5`,
    { headers: { authorization: `Bearer ${token}` } },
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
}

// The playlist being played from. Only public ones are named, so a private
// playlist never reaches a visitor. Spotify's own mixes often cannot be read.
async function publicPlaylist(token: string, context: Context | null) {
  if (context?.type !== 'playlist') return null
  const id = context.uri.split(':').at(-1)
  const res = await fetch(
    `https://api.spotify.com/v1/playlists/${id}?fields=name,public,external_urls`,
    { headers: { authorization: `Bearer ${token}` } },
  )
  if (!res.ok) return null
  const list = await res.json()
  if (list.public !== true) return null
  return {
    name: list.name,
    url: list.external_urls?.spotify ?? '',
    songs: id ? await firstSongs(token, id) : [],
  }
}

async function nowPlaying() {
  const {
    SPOTIFY_CLIENT_ID: id,
    SPOTIFY_CLIENT_SECRET: secret,
    SPOTIFY_REFRESH_TOKEN: refresh,
  } = process.env
  if (!id || !secret || !refresh) return reply({ error: 'not configured' }, 404)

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
  })
  if (!auth.ok) return reply({ error: 'authorization failed' }, 502)
  const { access_token: token } = await auth.json()
  const get = (path: string) =>
    fetch(`${API}${path}`, { headers: { authorization: `Bearer ${token}` } })

  let track: Track | null = null
  let playing = false
  let progress = 0
  let context: Context | null = null
  const now = await get('/currently-playing')
  if (now.status === 200) {
    const data = await now.json()
    if (data.is_playing && data.currently_playing_type === 'track')
      [track, playing, progress] = [data.item, true, data.progress_ms ?? 0]
    context = data.context
  }
  if (!track) {
    const recent = await get('/recently-played?limit=1')
    if (recent.ok) {
      const last = (await recent.json()).items?.[0]
      // The context has to be the one this song was played from.
      track = last?.track ?? null
      context = last?.context ?? null
    }
  }
  if (!track) return reply({ error: 'nothing to show' }, 404)

  const body = {
    playing,
    // Position in the song; the recently played list has none.
    progress,
    duration: track.duration_ms,
    playlist: await publicPlaylist(token, context),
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
  // A moving position goes stale quickly, so cache it for less time.
  return reply(body, 200, playing ? 10 : 30)
}

export const Route = createFileRoute('/api/spotify')({
  server: { handlers: { GET: nowPlaying } },
})
