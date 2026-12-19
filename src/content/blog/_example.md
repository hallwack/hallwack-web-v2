---
title: An example post
date: 2026-12-20
summary: Shows how a post is written. It is a draft, so only the dev server lists it.
---

Start a post with the three lines above: `title`, `date` and `summary`. The file name becomes the address, so `my-first-post.md` is served at `/blog/my-first-post`.

A file name starting with `_` is a draft. Remove the `_` to publish.

## Headings, lists and links

- A list item with **bold** and _italic_ text
- A [link to another site](https://github.com/hallwack), which opens in a new tab
- A [link within this site](/projects)

### Quotations and code

> A quotation.

```ts
const greet = (name: string) => `Hello, ${name}`
```

## Tables and images

| Column | Another |
| ------ | ------- |
| One    | Two     |

Images go in `public/blog/` and are written as `![description](/blog/name.png)`.
