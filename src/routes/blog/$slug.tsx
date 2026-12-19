import { Link, createFileRoute } from '@tanstack/react-router'
import { PostDate } from '#/components/post-date'
import { TableOfContents } from '#/components/table-of-contents'
import { Page, h1, h2, link } from '#/components/ui'
import { person, seo } from '#/lib/seo'
import { getPost } from '#/server/posts'

export const Route = createFileRoute('/blog/$slug')({
  loader: ({ params }) => getPost({ data: params.slug }),
  head: ({ loaderData: post }) =>
    post
      ? seo({
          title: `${post.title}, by Raihan Adam`,
          description: post.summary,
          path: `/blog/${post.slug}`,
          type: 'article',
          data: {
            '@type': 'BlogPosting',
            headline: post.title,
            description: post.summary,
            datePublished: post.date,
            author: person,
          },
        })
      : {},
  component: Post,
})

function Post() {
  const post = Route.useLoaderData()

  return (
    <Page skipTo="post" skipLabel="Skip to post">
      <article className="relative" id="post">
        <header className="mb-8">
          <p className="mb-5">
            <Link className={link} to="/blog">
              All posts
            </Link>
          </p>
          <h1 className={h1}>{post.title}</h1>
          <p className="mt-3">
            <PostDate date={post.date} />
          </p>
        </header>
        {post.headings.length > 1 && (
          <TableOfContents headings={post.headings} />
        )}
        {/* The HTML comes from Markdown files in this repository. */}
        <div
          className="post border-t border-rule pt-8"
          dangerouslySetInnerHTML={{ __html: post.html }}
        />
      </article>
      {post.others.length > 0 && (
        <nav className="mt-[5.5rem] max-phone:mt-16" aria-labelledby="others-h">
          <h2 className={h2} id="others-h">
            Other posts
          </h2>
          <ul>
            {post.others.map((other) => (
              <li key={other.slug} className="border-t border-rule py-5">
                <h3 className="text-base">
                  <Link className={link} to="/blog/$slug" params={other}>
                    {other.title}
                  </Link>
                </h3>
                <p className="mt-1">
                  <PostDate date={other.date} />
                </p>
                <p className="mt-2">{other.summary}</p>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </Page>
  )
}
