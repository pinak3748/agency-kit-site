# app/ — Next.js App Router

**Parent**: This extends [../CLAUDE.md](../CLAUDE.md). Read it first.

**Purpose**: Route definitions, layouts, and page-level metadata. Static-first — no API routes, no middleware, no `route.ts` handlers as of today.

---

## Current routes

| Route | File | Notes |
|---|---|---|
| `/` | [page.tsx](page.tsx) | Mounts Hero → CaseStudies → Process → Testimonial → Contact (in that order). `FAQSection` exists but is intentionally NOT mounted — agency-kit parity. |
| `/about` | [about/page.tsx](about/page.tsx) | Still legacy Centurion "Our Story" copy. **Rebrand pending** — see [tasks/legacy-site-audit/inventory.md](../tasks/legacy-site-audit/inventory.md) §4. |
| `/blog` | [blog/page.tsx](blog/page.tsx) | Static blog list defined inline in the file (legacy template style). Slated for migration to read from `content/*.mdx`. |
| `/blog/[slug]` | [blog/[slug]/page.tsx](blog/[slug]/page.tsx) | Reads MDX from `content/` via `getPost` and renders through `AnimatedHeroSection` + `AnimatedMainContent`. Emits BlogPosting JSON-LD. |
| Root layout | [layout.tsx](layout.tsx) | Loads Geist fonts, registers GSAP via side-effect import, mounts Navbar + Footer, applies `defaultMetadata`. |

---

## Conventions

### Server vs Client Components
- ✅ **Server by default** — `app/page.tsx`, `app/blog/[slug]/page.tsx`, `app/layout.tsx`, `app/about/layout.tsx`, `app/blog/layout.tsx` are all server components.
- ✅ **`"use client"` only when needed** — most landing-section components are client because they call `useGSAP`/`useState`/`useRef`. The page files themselves stay server.
- ❌ **Don't add `"use client"` at the top of `page.tsx` or `layout.tsx`** — push interactivity into a child component (see how `app/blog/[slug]/page.tsx` delegates to `AnimatedHeroSection`).

### Metadata pattern
- Route metadata comes from [`lib/metadata.ts`](../lib/metadata.ts) — call `generatePageMetadata("home" | "about" | "blog")`.
- Per-post blog metadata uses `generateBlogPostMetadata(...)`.
- Root layout exports `defaultMetadata` from the same module.
- **DO**: add a new entry to `pageMetadata` in `lib/metadata.ts`, then `export const metadata = generatePageMetadata("yourpage")` in your route.
- **DON'T**: inline OpenGraph/Twitter/JSON-LD objects in route files — keep them centralized.

### Static params for dynamic routes
- `app/blog/[slug]/page.tsx` defines `generateStaticParams` from `getBlogPosts()` (file-system MDX scan). Mirror this pattern for any new dynamic route.

### Next.js 15 async params (gotcha)
- Next 15 changed `params` and `searchParams` to be Promises in some contexts. The blog slug page currently uses the synchronous-typed signature — if you hit a runtime warning about `params` being a Promise, switch to:
  ```ts
  export default async function Blog({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
  }
  ```

### JSON-LD / structured data
- Inject via `<script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />` — see `app/about/page.tsx` and `app/blog/[slug]/page.tsx`.

---

## Adding a new route

1. Create `app/<route>/page.tsx` (server component if at all possible).
2. If the route needs branded `<title>` and SEO, add a key to `pageMetadata` in [lib/metadata.ts](../lib/metadata.ts) and call `generatePageMetadata("<key>")`.
3. If the route is interactive, build a client component in `components/landing/` or `components/custom/` and import it from your server `page.tsx`.
4. Update [docs/SITE-MAP.md](../docs/SITE-MAP.md) so the route map stays current.
5. If the route mirrors a legacy `1fcinsurance.com` page, cross-reference the entry in [tasks/legacy-site-audit/inventory.md](../tasks/legacy-site-audit/inventory.md).

---

## Quick Search

```bash
# Find route definitions
rg -n "^export default" app/

# Find route metadata wiring
rg -n "generatePageMetadata" app/

# Find client-component boundaries inside app/
rg -n '"use client"' app/

# List all dynamic segments
rg --files app/ | rg "\["
```

---

## Common Gotchas

- **`app/blog/[slug]/page.tsx` reads from disk via `fs`** — that requires Node runtime; do not opt the route into the Edge runtime.
- **`app/layout.tsx` does `import "@/lib/GSAPAnimations"`** for the side-effect of registering `gsap.effects`. Don't remove it — landing-section components depend on those effects existing.
- **`app/about/page.tsx` is `"use client"`** because of GSAP refs. Its JSON-LD is injected from `pageMetadata.about.structuredData` — keep that contract intact when porting to First Choice content.
