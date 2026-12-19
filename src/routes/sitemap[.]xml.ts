import { createFileRoute } from '@tanstack/react-router'
import { SITE_URL } from '#/lib/seo'
import { summaries } from '#/server/posts'

function sitemap({ request }: { request: Request }) {
  const origin = SITE_URL ?? new URL(request.url).origin
  const posts = summaries()
  const pages: Array<{ path: string; date?: string }> = [
    { path: '/' },
    { path: '/projects' },
    // An empty blog is not worth listing.
    ...(posts.length ? [{ path: '/blog' }] : []),
    ...posts.map((p) => ({ path: `/blog/${p.slug}`, date: p.date })),
  ]
  const urls = pages.map(
    ({ path, date }) =>
      `  <url><loc>${encodeURI(origin + path)}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>`,
  )
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`,
    { headers: { 'content-type': 'application/xml; charset=utf-8' } },
  )
}

export const Route = createFileRoute('/sitemap.xml')({
  server: { handlers: { GET: sitemap } },
})
