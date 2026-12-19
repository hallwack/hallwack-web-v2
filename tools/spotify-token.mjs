// Run once (and again every 6 months) to get a refresh token:
//   SPOTIFY_CLIENT_ID=... SPOTIFY_CLIENT_SECRET=... node tools/spotify-token.mjs
import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'

const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env
if (!id || !secret) {
  console.error('Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET first.')
  process.exit(1)
}
const redirect = 'http://127.0.0.1:8888/callback'
const state = randomUUID()

const server = createServer(async (req, res) => {
  const url = new URL(req.url, redirect)
  if (url.pathname !== '/callback' || url.searchParams.get('state') !== state)
    return res.writeHead(404).end()
  const code = url.searchParams.get('code')
  if (!code) {
    const reason = url.searchParams.get('error') ?? 'no code returned'
    console.error(`Spotify did not approve the request: ${reason}`)
    res.end('Not approved. Return to the terminal.')
    server.close()
    return
  }
  const auth = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'content-type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirect,
    }),
  })
  const data = await auth.json()
  console.log(
    data.refresh_token
      ? `\nSPOTIFY_REFRESH_TOKEN=${data.refresh_token}\n`
      : data,
  )
  res.end('Done. Return to the terminal.')
  server.close()
})

server.listen(8888, '127.0.0.1', () => {
  const query = new URLSearchParams({
    response_type: 'code',
    client_id: id,
    redirect_uri: redirect,
    state,
    scope: 'user-read-currently-playing user-read-recently-played',
  })
  console.log(
    `Open this address and approve:\nhttps://accounts.spotify.com/authorize?${query}`,
  )
})
