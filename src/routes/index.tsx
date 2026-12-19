import { Link, createFileRoute } from '@tanstack/react-router'
import { Contributions } from '#/components/contributions'
import { CalendarDemo } from '#/components/demos/calendar'
import { NfcDemo } from '#/components/demos/nfc'
import { PlateDemo } from '#/components/demos/plate'
import { LocalTime, SpotifyCard } from '#/components/header-widgets'
import { Demo, FieldNote } from '#/components/note'
import {
  CV,
  EMAIL,
  GITHUB,
  Page,
  Section,
  action,
  h1,
  link,
  newTab,
} from '#/components/ui'
import { notes } from '#/content/projects'
import { person, seo } from '#/lib/seo'
import { listPosts } from '#/server/posts'

export const Route = createFileRoute('/')({
  loader: () => listPosts(),
  head: () =>
    seo({
      title: 'Raihan Adam, full-stack developer',
      description:
        'Raihan Adam is a full-stack developer who builds warehouse, point-of-sale, membership and e-commerce web applications.',
      path: '/',
      data: {
        ...person,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Bekasi',
          addressRegion: 'West Java',
          addressCountry: 'ID',
        },
        alumniOf: 'UIN Sunan Gunung Djati Bandung',
        knowsAbout: [
          'PHP',
          'Laravel',
          'React',
          'Next.js',
          'TypeScript',
          'Node.js',
        ],
      },
    }),
  component: Home,
})

const note = (title: string) => notes.find((n) => n.title === title)!

const STACK = [
  { label: 'Languages', tools: 'PHP, JavaScript, TypeScript' },
  {
    label: 'Front end',
    tools: 'React, Next.js, Tailwind CSS, Bootstrap',
    about:
      'Storefronts, admin interfaces, and calendar, canvas and camera components.',
  },
  {
    label: 'Back end',
    tools: 'Laravel, Node.js, Express, Nest.js',
    about:
      'APIs, business logic, queued and scheduled jobs, and role-based access.',
  },
  {
    label: 'Services',
    tools: 'Supabase Realtime, Midtrans, Xendit',
    about: 'Live order sync and payments.',
  },
  { label: 'Tools', tools: 'Git, Docker, Linux, Zsh, Neovim, VS Code, Figma' },
]

function Entry({
  title,
  when,
  children,
}: {
  title: string
  when: string
  children: string
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-rule py-5">
      <h3 className="text-base">{title}</h3>
      <time className="text-meta whitespace-nowrap text-soft tabular-nums">
        {when}
      </time>
      <p className="mt-2 w-full">{children}</p>
    </div>
  )
}

function Home() {
  // No link to the blog until there is something in it.
  const hasPosts = Route.useLoaderData().length > 0

  return (
    <Page skipTo="work">
      <header className="relative">
        <h1 className={h1}>Raihan Adam</h1>
        <p className="mt-4 text-lg leading-[1.45]">
          Full-stack developer. Notes on things I have built.
        </p>
        <p className="mt-4">
          For nearly four years I have built web applications for businesses:
          warehouses, point of sale, memberships and online shops, mostly with
          Laravel, React, Next.js, TypeScript and Node.js.
        </p>
        <p className="mt-4 flex flex-wrap gap-x-6">
          <a className={action} href={`mailto:${EMAIL}`}>
            Email me
          </a>
          <a className={action} href={CV} {...newTab}>
            View CV (PDF)
          </a>
          <a className={action} href={GITHUB} {...newTab}>
            GitHub
          </a>
          {hasPosts && (
            <Link className={action} to="/blog">
              Blog
            </Link>
          )}
        </p>
        <SpotifyCard />
        <LocalTime />
      </header>

      <Section id="work" headingId="work-h" title="Three to start with" first>
        <FieldNote note={note('Non-Grade Management')}>
          <Demo name="plate" defaultOpen>
            <PlateDemo />
          </Demo>
        </FieldNote>
        <FieldNote note={note('Hairnerds Studio Rebuild')} id="studio">
          <Demo name="calendar" hint="book and remove slots">
            <CalendarDemo />
          </Demo>
        </FieldNote>
        <FieldNote note={note('Hairnerds Membership')}>
          <Demo name="card reader" hint="tap a card and watch the messages">
            <NfcDemo />
          </Demo>
        </FieldNote>
        <p className="border-t border-rule pt-4">
          <Link className={link} to="/projects">
            All 14 projects
          </Link>
        </p>
      </Section>

      <Section headingId="open-h" title="Open source">
        <h3 className="mb-2 text-base">ZenNotes on Nix and NixOS</h3>
        <p>
          I packaged the ZenNotes desktop and server apps for Nix, with a
          development shell and install docs. It was merged upstream in{' '}
          <a
            className={link}
            href="https://github.com/ZenNotes/zennotes/pull/149"
            {...newTab}
          >
            PR #149
          </a>{' '}
          and released in v2.4.0.
        </p>
        <Contributions />
      </Section>

      <Section headingId="work-history-h" title="Work">
        <Entry
          title="Full-Stack Developer, Bandung Semesta Teknologi"
          when="Oct 2022 – Feb 2026"
        >
          Front end and back end of enterprise applications: calendar, canvas
          drawing and camera components, REST and event-driven APIs, scheduled
          and queued jobs, performance work and code review.
        </Entry>
      </Section>

      <Section headingId="study-h" title="Study">
        <Entry title="Bachelor of Informatics Engineering" when="Aug 2026">
          UIN Sunan Gunung Djati Bandung. GPA 3.42 of 4.0.
        </Entry>
      </Section>

      <Section headingId="stack-h" title="Stack">
        <dl>
          {STACK.map(({ label, tools, about }) => (
            <div
              key={label}
              className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 border-t border-rule py-3.5 max-phone:grid-cols-1 max-phone:gap-y-1"
            >
              <dt className="font-semibold">{label}</dt>
              <dd>
                {tools}
                {about && <p className="mt-1 text-meta text-soft">{about}</p>}
              </dd>
            </div>
          ))}
        </dl>
      </Section>
    </Page>
  )
}
