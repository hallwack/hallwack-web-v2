import type { ReactNode } from 'react'

export const link =
  'text-blue underline decoration-1 underline-offset-[0.22em] hover:decoration-2'
export const action = `inline-block py-2.5 ${link}`
export const h1 = 'text-[clamp(2rem,6vw,2.5rem)] tracking-[-0.025em]'
export const h2 = 'mb-6 text-[1.1875rem] tracking-[-0.01em]'

/** For links that leave the site, and the CV. */
export const newTab = { target: '_blank', rel: 'noopener' }

export const EMAIL = 'hallwack.id@gmail.com'
export const CV = '/assets/raihan-adam-cv.pdf'
export const GITHUB = 'https://github.com/hallwack'

export const ICONS = {
  mail: 'M3 6h18v12H3zM3.5 6.5l8.500 7 8.500-7',
  page: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  github:
    'M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.500.080-1.250-.270-2.480-1-3.500.280-1.150.280-2.350 0-3.500 0 0-1 0-3 1.500-2.640-.500-5.360-.500-8 0C6 2 5 2 5 2c-.300 1.150-.300 2.350 0 3.500A5.400 5.400 0 0 0 4 9c0 3.500 3 5.500 6 5.500-.390.490-.680 1.050-.850 1.650S8.930 17.380 9 18v4M9 18c-4.510 2-5-2-7-2',
  arrow: 'M4 12h15M13 6l6 6-6 6',
}

/** A 1rem line icon beside a button's label. */
export function Icon({ d }: { d: string }) {
  return (
    <svg
      className="size-4 shrink-0 fill-none stroke-current stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  )
}

export function Page({
  skipTo,
  skipLabel = 'Skip to work',
  children,
}: {
  skipTo: string
  skipLabel?: string
  children: ReactNode
}) {
  return (
    <>
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:bg-paper focus:p-2"
        href={`#${skipTo}`}
      >
        {skipLabel}
      </a>
      <main className="mx-auto w-[min(100%-3rem,34rem)] pt-16 pb-20 max-fig:pt-15">
        {children}
        <Footer />
      </main>
    </>
  )
}

export function Section({
  id,
  headingId,
  title,
  first,
  children,
}: {
  id?: string
  headingId: string
  title: string
  first?: boolean
  children: ReactNode
}) {
  return (
    <section
      className={first ? 'mt-12' : 'mt-[5.5rem] max-phone:mt-16'}
      id={id}
      aria-labelledby={headingId}
    >
      <h2 className={h2} id={headingId}>
        {title}
      </h2>
      {children}
    </section>
  )
}

function Footer() {
  return (
    <footer className="mt-[5.5rem] border-t-2 border-ink pt-10 max-phone:mt-16">
      <h2 className={h2}>Say hello</h2>
      <p>
        Hiring a full-stack developer? Write to{' '}
        <a className={link} href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        .
      </p>
      <p className="mt-4 flex flex-wrap gap-2 text-meta">
        <a className="btn" href={CV} {...newTab}>
          <Icon d={ICONS.page} />
          View CV (PDF)
        </a>
        <a className="btn" href={GITHUB} {...newTab}>
          <Icon d={ICONS.github} />
          github.com/hallwack
        </a>
      </p>
    </footer>
  )
}
