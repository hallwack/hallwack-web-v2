import {
  ClientOnly,
  HeadContent,
  Link,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import { NightSparks } from '../components/night-sparks'
import { ThemeToggle } from '../components/theme-toggle'
import { Page, h1, link } from '../components/ui'
import TanStackQueryDevtools from '../integrations/tanstack-query/devtools'

import appCss from '../styles.css?url'

import type { QueryClient } from '@tanstack/react-query'

interface MyRouterContext {
  queryClient: QueryClient
}

const favicon =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M6 24C10 10 15 6 16 12s2 12 10-4' fill='none' stroke='%2324406b' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E"

// Applies a stored theme before first paint.
const themeScript =
  'try{const t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch{}'

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'color-scheme', content: 'light dark' },
      { title: 'Raihan Adam, full-stack developer' },
      {
        name: 'description',
        content:
          'Raihan Adam is a full-stack developer who builds warehouse, point-of-sale, membership and e-commerce web applications.',
      },
    ],
    links: [
      { rel: 'icon', href: favicon },
      {
        rel: 'preload',
        href: '/assets/fonts/schibsted-grotesk-latin.woff2',
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous',
      },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
})

function NotFound() {
  return (
    <Page skipTo="missing">
      <h1 className={h1} id="missing">
        Page not found
      </h1>
      <p className="mt-4">
        <Link className={link} to="/">
          Back home
        </Link>
      </p>
    </Page>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    // The theme script may set data-theme before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <HeadContent />
      </head>
      <body>
        <ClientOnly>
          <ThemeToggle />
          <NightSparks />
        </ClientOnly>
        {children}
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
            TanStackQueryDevtools,
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}
