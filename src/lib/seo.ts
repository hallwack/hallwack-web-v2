// Head tags for each page. Canonical and share tags need absolute addresses, so
// they are left out until VITE_SITE_URL is set at build time.
export const SITE_URL = (
  import.meta.env.VITE_SITE_URL as string | undefined
)?.replace(/\/+$/, '') || undefined

const NAME = 'Raihan Adam'

export function seo({
  title,
  description,
  path,
  type = 'website',
  noindex,
  data,
}: {
  title: string
  description: string
  path: string
  type?: 'website' | 'article'
  noindex?: boolean
  /** Structured data (schema.org), without the @context. */
  data?: object
}) {
  const url = SITE_URL && `${SITE_URL}${path}`
  const image = SITE_URL && `${SITE_URL}/og.png`

  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: type },
      { property: 'og:site_name', content: NAME },
      ...(url ? [{ property: 'og:url', content: url }] : []),
      ...(image
        ? [
            { property: 'og:image', content: image },
            { property: 'og:image:width', content: '1200' },
            { property: 'og:image:height', content: '630' },
            {
              property: 'og:image:alt',
              content: `${NAME}, full-stack developer`,
            },
          ]
        : []),
      {
        name: 'twitter:card',
        content: image ? 'summary_large_image' : 'summary',
      },
      ...(noindex ? [{ name: 'robots', content: 'noindex' }] : []),
    ],
    links: url ? [{ rel: 'canonical', href: url }] : [],
    scripts: data
      ? [
          {
            type: 'application/ld+json',
            // "<" is escaped so no text can close the script element.
            children: JSON.stringify({
              '@context': 'https://schema.org',
              ...data,
            }).replace(/</g, '\\u003c'),
          },
        ]
      : [],
  }
}

export const person = {
  '@type': 'Person',
  name: NAME,
  jobTitle: 'Full-stack developer',
  ...(SITE_URL && { url: `${SITE_URL}/` }),
  sameAs: ['https://github.com/hallwack'],
}
