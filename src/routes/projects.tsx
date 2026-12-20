import { Link, createFileRoute } from '@tanstack/react-router'
import { PosDemo } from '#/components/demos/pos'
import { Demo, FieldNote } from '#/components/note'
import { Page, Section, h1, link } from '#/components/ui'
import { ledger, notes } from '#/content/projects'
import { seo } from '#/lib/seo'

export const Route = createFileRoute('/projects')({
  head: () =>
    seo({
      title: 'Projects by Raihan Adam',
      description:
        'Fourteen client projects built by Raihan Adam, full-stack developer.',
      path: '/projects',
    }),
  component: Projects,
})

function Projects() {
  return (
    <Page skipTo="all">
      <header className="relative">
        <p className="mb-5">
          <Link className={link} to="/">
            Back home
          </Link>
        </p>
        <h1 className={h1}>Projects</h1>
        <p className="mt-4 text-lg leading-[1.45]">
          Fourteen client projects, 2022 to 2026.
        </p>
      </header>

      <Section id="all" headingId="detail-h" title="In more detail" first>
        {notes.map((note) => (
          <FieldNote
            key={note.title}
            note={note}
            drawing={note.drawingOnProjects !== false}
          >
            {note.title === 'Rooftop Point-of-Sales' && (
              <Demo
                name="point of sale"
                hint="send an order from till to table"
              >
                <PosDemo />
              </Demo>
            )}
          </FieldNote>
        ))}
      </Section>

      <Section headingId="also-h" title="Also built">
        <ul>
          {ledger.map((item) => (
            <li
              key={item.title}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-t border-rule py-3.5"
            >
              <h3 className="text-body">{item.title}</h3>
              <p className="col-span-full mt-1 text-meta">
                {item.body} <span className="text-soft">{item.client}</span>
              </p>
              <time className="col-start-2 row-start-1 text-meta whitespace-nowrap text-soft tabular-nums">
                {item.years}
              </time>
              <p className="col-span-full mt-1 text-meta text-soft">
                {item.stack}
              </p>
            </li>
          ))}
        </ul>
      </Section>
    </Page>
  )
}
