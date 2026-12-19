import { createFileRoute } from '@tanstack/react-router'
import { SITE_URL } from '#/lib/seo'

function robots({ request }: { request: Request }) {
  const origin = SITE_URL ?? new URL(request.url).origin
  return new Response(
    `User-agent: *
Disallow: /api/

Sitemap: ${origin}/sitemap.xml
`,
    { headers: { 'content-type': 'text/plain; charset=utf-8' } },
  )
}

export const Route = createFileRoute('/robots.txt')({
  server: { handlers: { GET: robots } },
})
