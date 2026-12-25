// Server route at /api/github: the last 26 weeks of the contribution calendar,
// or with ?date=YYYY-MM-DD, the public repositories worked on that day.
import { createFileRoute } from '@tanstack/react-router'

const USER = 'hallwack'
const WEEKS = 26
const LEVELS = [
  'NONE',
  'FIRST_QUARTILE',
  'SECOND_QUARTILE',
  'THIRD_QUARTILE',
  'FOURTH_QUARTILE',
]
const QUERY = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } }
    }
  }
}`

interface Calendar {
  totalContributions: number
  weeks: Array<{
    contributionDays: Array<{
      date: string
      contributionCount: number
      contributionLevel: string
    }>
  }>
}

const TTL = 3600 // seconds
// The grid plus every day it can show (190 days back) fits with room to spare.
const MAX_ENTRIES = 250

const send = (status: number, body: string, maxAge: number) =>
  new Response(body, {
    status,
    headers: {
      'content-type': 'application/json',
      'cache-control': `public, max-age=${maxAge}`,
    },
  })

const reply = (body: object, status = 200) =>
  send(status, JSON.stringify(body), status === 200 ? TTL : 60)

// ---------------------------------------------------------------------------
// Module-level caches. They live as long as the Node process, so they must be
// declared here and not inside a function.
// ---------------------------------------------------------------------------

// Successful answers by key ('graph' or a date), so a crowd of visitors costs
// GitHub one call per key per hour and not one per visitor.
const answers = new Map<string, { body: string; exp: number }>()

// Visitors who arrive while a lookup is running wait for that same lookup.
const inflight = new Map<string, Promise<{ status: number; body: string }>>()

function remember(key: string, body: string) {
  const now = Date.now()
  if (answers.size >= MAX_ENTRIES) {
    for (const [k, v] of answers) if (v.exp <= now) answers.delete(k)
    // Still full: drop the oldest, Maps iterate in insertion order.
    if (answers.size >= MAX_ENTRIES)
      answers.delete(answers.keys().next().value!)
  }
  answers.set(key, { body, exp: now + TTL * 1000 })
}

/** Serve from memory while fresh; otherwise run `load` once for all callers. */
async function cached(key: string, load: () => Promise<Response>) {
  const hit = answers.get(key)
  if (hit && hit.exp > Date.now())
    return send(200, hit.body, Math.ceil((hit.exp - Date.now()) / 1000))

  let pending = inflight.get(key)
  if (!pending) {
    pending = load()
      .then(async (res) => {
        const body = await res.text()
        // Errors are not kept, the next visitor tries again.
        if (res.status === 200) remember(key, body)
        return { status: res.status, body }
      })
      .finally(() => inflight.delete(key))
    inflight.set(key, pending)
  }
  const { status, body } = await pending
  return send(status, body, status === 200 ? TTL : 60)
}

const KINDS = {
  commit: 'commitContributionsByRepository',
  pullRequest: 'pullRequestContributionsByRepository',
  issue: 'issueContributionsByRepository',
  review: 'pullRequestReviewContributionsByRepository',
} as const

const DAY_QUERY = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      ${Object.values(KINDS)
        .map(
          (field) =>
            `${field}(maxRepositories: 10) { repository { nameWithOwner url isPrivate } contributions { totalCount } }`,
        )
        .join('\n')}
    }
  }
}`

type ByRepository = Array<{
  repository: { nameWithOwner: string; url: string; isPrivate: boolean }
  contributions: { totalCount: number }
}>

const graphql = (token: string, query: string, from: string, to: string) =>
  fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
      'user-agent': 'portfolio-site',
    },
    body: JSON.stringify({ query, variables: { login: USER, from, to } }),
  })

async function oneDay(token: string, date: string) {
  const res = await graphql(
    token,
    DAY_QUERY,
    `${date}T00:00:00Z`,
    `${date}T23:59:59Z`,
  )
  if (!res.ok) return reply({ error: 'github request failed' }, 502)
  const json: {
    data?: {
      user?: {
        contributionsCollection?: Partial<Record<string, ByRepository>>
      } | null
    }
  } = await res.json()
  const collection = json.data?.user?.contributionsCollection
  if (!collection) return reply({ error: 'nothing to show' }, 502)

  const repositories = new Map<
    string,
    { name: string; url: string } & Partial<Record<keyof typeof KINDS, number>>
  >()
  for (const [kind, field] of Object.entries(KINDS)) {
    for (const { repository, contributions: made } of collection[field] ?? []) {
      // Never name a private repository, whatever the token can see.
      if (repository.isPrivate) continue
      const name = repository.nameWithOwner
      repositories.set(name, {
        ...repositories.get(name),
        name,
        url: repository.url,
        [kind]: made.totalCount,
      })
    }
  }
  return reply({ repositories: [...repositories.values()] })
}

async function contributions({ request }: { request: Request }) {
  const token = process.env.GITHUB_TOKEN
  if (!token) return reply({ error: 'not configured' }, 404)

  const date = new URL(request.url).searchParams.get('date')
  if (date !== null) {
    const age = Date.now() - Date.parse(`${date}T00:00:00Z`)
    // Only days the grid can show.
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !(age >= 0 && age <= 190 * 864e5))
      return reply({ error: 'bad date' }, 400)
    return cached(date, () => oneDay(token, date))
  }

  return cached('graph', () => graph(token))
}

async function graph(token: string) {
  const to = new Date()
  // Start on a Sunday so every column of the grid is a whole week.
  const from = new Date(
    Date.UTC(
      to.getUTCFullYear(),
      to.getUTCMonth(),
      to.getUTCDate() - to.getUTCDay() - (WEEKS - 1) * 7,
    ),
  )
  const res = await graphql(token, QUERY, from.toISOString(), to.toISOString())
  if (!res.ok) return reply({ error: 'github request failed' }, 502)
  const json: {
    data?: {
      user?: {
        contributionsCollection?: { contributionCalendar?: Calendar }
      } | null
    }
  } = await res.json()
  const calendar =
    json.data?.user?.contributionsCollection?.contributionCalendar
  if (!calendar) return reply({ error: 'nothing to show' }, 502)

  return reply({
    total: calendar.totalContributions,
    since: from.toISOString().slice(0, 10),
    days: calendar.weeks
      .flatMap((week) => week.contributionDays)
      .map((d) => ({
        date: d.date,
        count: d.contributionCount,
        level: Math.max(LEVELS.indexOf(d.contributionLevel), 0),
      })),
  })
}

export const Route = createFileRoute('/api/github')({
  server: { handlers: { GET: contributions } },
})
