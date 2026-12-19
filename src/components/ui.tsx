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
      <p className="mt-2 flex flex-wrap gap-x-6">
        <a className={action} href={CV} {...newTab}>
          View CV (PDF)
        </a>
        <a className={action} href={GITHUB} {...newTab}>
          github.com/hallwack
        </a>
      </p>
    </footer>
  )
}
