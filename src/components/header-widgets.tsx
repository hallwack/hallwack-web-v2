import { ClientOnly } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { spotifyQuery } from '#/lib/queries'
import type { Track } from '#/lib/queries'
import { link } from './ui'
import { Vinyl, useVinyl } from './vinyl'

const songTime = (ms: number) => {
  const seconds = Math.floor(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/** Filled by /api/spotify; a skeleton holds its place until the first answer. */
export function SpotifyCard() {
  return (
    <ClientOnly fallback={<CardSkeleton />}>
      <Card />
    </ClientOnly>
  )
}

/** Same frame and rows as the card, so nothing shifts when it fills in. */
function CardSkeleton() {
  return (
    <div
      className="lifted mt-3 rounded-[10px] p-2"
      role="status"
      aria-label="Loading Spotify"
    >
      <div className="flex items-center gap-3 border-b border-rule pb-2">
        <span className="size-11 flex-none rounded-md bg-wash motion-safe:animate-pulse" />
        <span className="grid min-w-0 flex-1 gap-1.5">
          <span className="h-3.5 w-3/5 rounded bg-wash motion-safe:animate-pulse" />
          <span className="h-3 w-2/5 rounded bg-wash motion-safe:animate-pulse" />
        </span>
        <span className="mr-1 size-[1.3125rem] flex-none rounded-full bg-wash motion-safe:animate-pulse" />
      </div>
      <p className="pt-1.5">
        <span className="block h-3 w-1/3 rounded bg-wash motion-safe:animate-pulse" />
      </p>
    </div>
  )
}

function Card() {
  const { data, isError, isPending, dataUpdatedAt } = useQuery(spotifyQuery)

  const vinyl = useVinyl()

  // The position moves on between fetches.
  const [now, setNow] = useState(Date.now)
  const playing = !isError && data?.playing
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [playing])

  const preview = ['localhost', '127.0.0.1'].includes(location.hostname)
  if (isPending) return <CardSkeleton />
  if (isError ? !preview : !data) return null

  const track = isError ? undefined : data
  const state = !track
    ? 'Placeholder, shown in local preview only'
    : track.playing
      ? 'Playing now'
      : 'Last played'
  const position =
    track?.playing &&
    Math.min(track.duration, track.progress + Math.max(0, now - dataUpdatedAt))

  // Two links cannot nest, so the frame is a div around the track and playlist.
  return (
    <div
      className="lifted mt-3 rounded-[10px] p-2 has-[a[href]]:hover:border-blue"
      {...vinyl.handlers}
    >
      <a
        className="flex items-center gap-3 border-b border-rule pb-2 text-ink"
        href={track?.url || undefined}
        target="_blank"
        rel="noopener"
      >
        <span
          className="size-11 flex-none rounded-md bg-wash bg-cover bg-center"
          style={
            track?.art
              ? { backgroundImage: `url("${encodeURI(track.art)}")` }
              : undefined
          }
        />
        <span className="grid min-w-0 flex-1">
          <b className="truncate text-[0.875rem] font-semibold">
            {track?.title ?? 'Your track shows here'}
          </b>
          <span className="truncate text-meta text-soft">
            {track?.artist ?? 'Spotify is not connected yet'}
          </span>
        </span>
        {/* Spotify's brand rules allow only green, black or white. */}
        <svg
          className="mr-1 size-[1.3125rem] flex-none fill-[#1ED760]"
          viewBox="0 0 24 24"
          role="img"
          aria-label="Spotify"
        >
          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
        </svg>
      </a>
      <p className="truncate pt-1.5 text-meta text-soft">
        {state}
        {/* Left off on phones to make room for the song position. */}
        {track && <span className="max-phone:hidden"> on Spotify</span>}
        {position !== undefined && position !== false && (
          <span className="tabular-nums">
            {' '}
            · {songTime(position)} / {songTime(track.duration)}
          </span>
        )}
      </p>
      {track?.album && (
        <p className="flex gap-1 text-meta text-soft">
          from album
          <a
            className={`block min-w-0 truncate ${link}`}
            href={track.album.url || undefined}
            target="_blank"
            rel="noopener"
          >
            {track.album.name}
          </a>
        </p>
      )}
      {track?.playlist && <Playlist {...track.playlist} />}
      {track?.playing && (
        <Vinyl art={track.cover} ref={vinyl.ref} shown={vinyl.shown} />
      )}
    </div>
  )
}

/** The playlist's name; hovering or focusing it lists its first songs. */
function Playlist({ name, url, songs }: NonNullable<Track['playlist']>) {
  return (
    <div className="flex gap-1 text-meta text-soft">
      from
      <div className="group/list relative min-w-0">
        <a
          className={`peer block truncate ${link}`}
          href={url || undefined}
          target="_blank"
          rel="noopener"
          aria-describedby={songs.length ? 'playlist-songs' : undefined}
        >
          {name}
        </a>
        {songs.length > 0 && (
          // Opens upwards, clear of the record that follows the pointer.
          <div
            className="invisible absolute bottom-full left-0 z-30 mb-2 block w-64 max-w-[70vw] rounded-md border border-rule bg-paper p-3 text-ink opacity-0 peer-focus-visible:visible peer-focus-visible:opacity-100 group-hover/list:visible group-hover/list:opacity-100 motion-safe:transition-[opacity,visibility] [.no-tips_&]:hidden"
            id="playlist-songs"
            role="tooltip"
          >
            <span className="mb-1 block text-soft">
              First {songs.length} songs
            </span>
            <ol>
              {songs.map((song, i) => (
                <li key={i} className="flex gap-2 py-0.5">
                  <span className="text-soft tabular-nums">{i + 1}</span>
                  <span className="min-w-0">
                    <b className="block truncate font-semibold">{song.title}</b>
                    <span className="block truncate text-soft">
                      {song.artist}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  )
}
