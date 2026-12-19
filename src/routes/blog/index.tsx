import { Link, createFileRoute } from '@tanstack/react-router'
import { PostDate } from '#/components/post-date'
import { Page, h1, link } from '#/components/ui'
import { seo } from '#/lib/seo'
import { listPosts } from '#/server/posts'

export const Route = createFileRoute('/blog/')({
  loader: () => listPosts(),
  head: ({ loaderData }) =>
    seo({
      title: 'Blog by Raihan Adam',
      description: 'Posts by Raihan Adam.',
      path: '/blog',
      // Nothing to find here until a post is published.
      noindex: !loaderData?.length,
    }),
  component: Blog,
})

function Blog() {
  const posts = Route.useLoaderData()

  return (
    <Page skipTo="posts" skipLabel="Skip to posts">
      <header>
        <p className="mb-5">
          <Link className={link} to="/">
            Back home
          </Link>
        </p>
        <h1 className={h1}>Blog</h1>
      </header>

      <div className="mt-12" id="posts">
        {posts.length === 0 && <p>No posts yet.</p>}
        <ul>
          {posts.map((post) => (
            <li key={post.slug} className="border-t border-rule py-5">
              <h2 className="text-base">
                <Link className={link} to="/blog/$slug" params={post}>
                  {post.title}
                </Link>
              </h2>
              <p className="mt-1">
                <PostDate date={post.date} />
              </p>
              <p className="mt-2">{post.summary}</p>
            </li>
          ))}
        </ul>
      </div>
    </Page>
  )
}
