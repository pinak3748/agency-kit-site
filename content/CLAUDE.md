# content/ — MDX blog posts

**Parent**: This extends [../CLAUDE.md](../CLAUDE.md).

**Purpose**: One `.mdx` file per blog post. The filename (minus `.mdx`) is the slug — `<filename>.mdx` becomes `/blog/<filename>`.

---

## How content flows

```
content/<slug>.mdx
        │
        ├── frontmatter (gray-matter)
        │     │
        │     └── lib/blog.ts → app/blog/[slug]/page.tsx → generateBlogPostMetadata()
        │
        └── body (markdown + GFM + rehype-pretty-code) → markdownToHTML → AnimatedMainContent
```

- `generateStaticParams` in `app/blog/[slug]/page.tsx` calls `getBlogPosts()` and emits one route per file.
- Build is fully static — adding/removing/renaming a file changes the route map at build time.

---

## Required frontmatter

```mdx
---
title: "Your Post Title"
publishedAt: "2025-08-16"
summary: "One-paragraph summary used for the meta description and OG description."
image: "https://res.cloudinary.com/.../your-cover.png"
---

Your post body here…
```

| Field | Required | Used by |
|---|---|---|
| `title` | ✅ | `generateBlogPostMetadata()` → page `<title>`, OG title, JSON-LD `headline` |
| `publishedAt` | ✅ | OG `publishedTime`, JSON-LD `datePublished` and `dateModified` |
| `summary` | ✅ | meta description, OG description |
| `image` | optional | OG image (falls back to `siteConfig.ogImage`) |

If you add new frontmatter fields, update the `Metadata` type in [../lib/blog.ts](../lib/blog.ts) so TypeScript knows about them.

`publishedAt` format is **`YYYY-MM-DD`** (ISO date, no time component) — the date is consumed verbatim as `publishedTime` in OpenGraph metadata and as `datePublished`/`dateModified` in the BlogPosting JSON-LD.

---

## Markdown features available

- **GitHub-flavored markdown** (tables, task lists, autolinks) via `remark-gfm`
- **Syntax-highlighted code blocks** via `rehype-pretty-code` with `min-light` / `min-dark` themes (see [../lib/blog.ts](../lib/blog.ts))
- Standard headings, lists, blockquotes, links, images

```ts
// example fenced code (gets syntax highlighting)
const x: number = 1;
```

---

## Adding a new post

1. Pick a slug (kebab-case, no extension, no `/blog/` prefix). Example: `understanding-florida-auto-coverage`.
2. Create `content/understanding-florida-auto-coverage.mdx`.
3. Add the four required frontmatter fields.
4. Write the body in markdown.
5. Run `npm run build` to confirm the route generates without errors.
6. The post will appear at `/blog/understanding-florida-auto-coverage` automatically (no router config needed).

---

## Gotchas

- **Filename → slug**: `lib/blog.ts` uses `path.basename(file, path.extname(file))` so any character that's not URL-safe will produce a broken route. Stick to `[a-z0-9-]+`.
- **Server-only**: `lib/blog.ts` reads from disk via `fs`. The blog post route must run on the Node runtime (Edge runtime would fail to read files).
- **Blog index** (`app/blog/page.tsx`) is currently a hardcoded array, **not** sourced from `content/`. Until that's migrated, adding a new MDX file will create a working detail page but not list it on `/blog`. Migration is tracked in [../docs/MINIMAL-DELETIONS.md](../docs/MINIMAL-DELETIONS.md) §Phase 2.

---

## Quick Search

```bash
# List all posts (slugs)
rg --files content/ | rg "\.mdx$"

# Find every post that references a specific carrier or topic
rg -ni "geico|progressive|state farm" content/

# Validate frontmatter is present
rg -n "^---$" content/ -c
```
