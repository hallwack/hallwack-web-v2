import { ClientOnly } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import type { Note } from '#/content/projects'
import { link, newTab } from './ui'

export function FieldNote({
  note,
  id,
  drawing = true,
  children,
}: {
  note: Note
  id?: string
  drawing?: boolean
  children?: ReactNode
}) {
  return (
    <article
      className="note relative grid grid-cols-[minmax(0,1fr)_8.75rem] gap-x-8 border-t border-rule pt-8 pb-9 max-phone:grid-cols-1"
      id={id}
    >
      <div className={drawing ? 'min-w-0' : 'col-span-full min-w-0'}>
        <h3 className="text-base">{note.title}</h3>
        <p className="mt-1 mb-3.5 flex flex-wrap gap-x-4 text-meta text-soft">
          {note.client}
          <span className="tabular-nums">{note.period}</span>
        </p>
        {note.aside && (
          <p className="-mt-1.5 mb-3.5 -rotate-[1.5deg] font-hand text-[0.875rem] leading-[1.4] text-blue gutter:absolute gutter:top-9 gutter:right-[calc(100%+1.75rem)] gutter:m-0 gutter:w-40 gutter:text-right">
            {note.aside}
          </p>
        )}
        <p>{note.body}</p>
        <p className="mt-3 text-meta text-soft">{note.stack}</p>
        {note.link && (
          <p className="mt-2 text-meta">
            <a className={link} href={note.link.href} {...newTab}>
              {note.link.label}
            </a>
          </p>
        )}
      </div>
      {drawing && (
        <svg
          className="ink w-35 self-center max-phone:mt-5 max-phone:w-30"
          viewBox="0 0 140 100"
          aria-hidden="true"
        >
          {note.paths.map((d) => (
            <path key={d} pathLength="1" d={d} />
          ))}
        </svg>
      )}
      {children}
    </article>
  )
}

const summaryText =
  'underline decoration-1 underline-offset-[0.22em] group-hover/sum:decoration-2'

/** A working miniature. It needs script, so it is left out of the server render. */
export function Demo({
  name,
  hint,
  defaultOpen,
  children,
}: {
  name: string
  hint?: string
  defaultOpen?: boolean
  children: ReactNode
}) {
  return (
    <ClientOnly>
      <details
        className="demo group/demo col-span-full mt-3 print:hidden"
        open={defaultOpen}
      >
        <summary className="group/sum flex w-fit cursor-pointer list-none items-center gap-2 py-2.5 text-meta text-blue [&::-webkit-details-marker]:hidden">
          <svg
            className="size-3.5 shrink-0 fill-none stroke-current stroke-[1.6] [stroke-linecap:round] group-open/demo:rotate-90 motion-safe:transition-transform"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M9 5l7 7-7 7" />
          </svg>
          <span>
            <span className={`${summaryText} group-open/demo:hidden`}>
              Try the {name}
            </span>{' '}
            <span className={`${summaryText} hidden group-open/demo:inline`}>
              Close the {name}
            </span>{' '}
            {hint && (
              <span className="text-soft group-open/demo:hidden">{hint}</span>
            )}
          </span>
        </summary>
        {children}
      </details>
    </ClientOnly>
  )
}
