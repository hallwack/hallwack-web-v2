// Blog posts are Markdown files in src/content/blog. They are read and rendered
// on the server only. A file name starting with "_" is a draft: the dev server
// shows it and the production build leaves it out.
import { notFound } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { Marked } from 'marked'

const files: Record<string, string> = import.meta.env.DEV
  ? import.meta.glob('../content/blog/*.md', {
      query: '?raw',
      import: 'default',
      eager: true,
    })
  : import.meta.glob(['../content/blog/*.md', '!../content/blog/_*.md'], {
      query: '?raw',
      import: 'default',
      eager: true,
    })

export interface Heading {
  id: string
  text: string
  level: number
}

const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
}

/** Renders a post, collecting its ## and ### headings for the contents list. */
function render(body: string) {
  const headings: Array<Heading> = []
  const used = new Set(['post']) // the id of the article itself

  const markdown = new Marked({
    renderer: {
      // Links that leave the site open in a new tab.
      link({ href, title, tokens }) {
        const external = /^https?:\/\//.test(href)
        const attributes = [
          `href="${href}"`,
          title ? `title="${title.replaceAll('"', '&quot;')}"` : '',
          external ? 'target="_blank" rel="noopener"' : '',
        ]
        return `<a ${attributes.filter(Boolean).join(' ')}>${this.parser.parseInline(tokens)}</a>`
      },
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens)
        const text = html
          .replace(/<[^>]*>/g, '')
          .replace(/&(amp|lt|gt|quot|#39);/g, (entity) => ENTITIES[entity])
        const base =
          text
            .toLowerCase()
            .replace(/[^\p{L}\p{N}]+/gu, '-')
            .replace(/^-|-$/g, '') || 'section'
        let id = base
        for (let n = 2; used.has(id); n++) id = `${base}-${n}`
        used.add(id)
        if (depth === 2 || depth === 3)
          headings.push({ id, text, level: depth })
        return `<h${depth} id="${id}">${html}</h${depth}>\n`
      },
    },
  })

  return { html: markdown.parse(body, { async: false }), headings }
}

function read(path: string, source: string) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(source)
  const fields = Object.fromEntries(
    (match?.[1] ?? '').split('\n').map((line) => {
      const colon = line.indexOf(':')
      return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()]
    }),
  )
  const { title, date, summary } = fields
  if (!match || !title || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !summary)
    throw new Error(`${path} needs a title, a date (YYYY-MM-DD) and a summary`)
  const slug = path.split('/').at(-1)!.replace(/\.md$/, '')
  return { slug, title, date, summary, body: match[2] }
}

const posts = () =>
  Object.entries(files)
    .map(([path, source]) => read(path, source))
    .sort((a, b) => b.date.localeCompare(a.date))

export const summaries = () => posts().map(({ body: _, ...post }) => post)

export const listPosts = createServerFn({ method: 'GET' }).handler(summaries)

export const getPost = createServerFn({ method: 'GET' })
  .validator((slug: string) => slug)
  .handler(({ data }) => {
    const post = posts().find((p) => p.slug === data)
    if (!post) throw notFound()
    const { body, ...meta } = post
    // The newest posts besides this one.
    const others = summaries()
      .filter((p) => p.slug !== data)
      .slice(0, 3)
    return { ...meta, ...render(body), others }
  })
