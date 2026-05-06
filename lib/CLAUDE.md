# lib/ — Shared utilities

**Parent**: This extends [../CLAUDE.md](../CLAUDE.md).

**Purpose**: Cross-cutting helpers — metadata, contact config, blog loading, animations, formatting. Imports from `lib/` are universal; nothing in `lib/` should import from `app/` or `components/`.

---

## Files

| File | Used by | Purpose |
|---|---|---|
| [metadata.ts](metadata.ts) | All routes, root layout | `siteConfig`, `pageMetadata` (home/about/blog), `defaultMetadata`, `generatePageMetadata`, `generateBlogPostMetadata`, `generateBlogPostStructuredData` |
| [contact.ts](contact.ts) | Hero CTA, Navbar, Footer, ContactSection | Env-driven booking + email links with safe fallbacks. Read once at module load. |
| [blog.ts](blog.ts) | `app/blog/[slug]/page.tsx` | File-system MDX loader: `getPost`, `getBlogPosts`, `markdownToHTML` (uses unified + remark-rehype + rehype-pretty-code) |
| [markdownLoader.ts](markdownLoader.ts) | Legacy template (currently unused by routes) | In-memory blog content with hardcoded slug map. **Do not extend** — port any new content into MDX files under `content/`. |
| [GSAPAnimations.ts](GSAPAnimations.ts) | Imported as side-effect from `app/layout.tsx` | Registers `gsap.effects.fadeUp`, `fadeUpOnScroll`, `staggerFadeUpOnScroll` |
| [utils.ts](utils.ts) | Everywhere | `cn(...inputs)` (clsx + tailwind-merge), `formatDate(date)` |

---

## metadata.ts — the SEO contract

- **Single source of truth** for site title, description, OG/Twitter cards, JSON-LD, robots, and `metadataBase`.
- Three top-level shapes:
  1. `siteConfig` — site-wide constants
  2. `pageMetadata` — per-route overrides (home/about/blog), each merged via `generatePageMetadata(key)`
  3. `defaultMetadata` — exported by `app/layout.tsx`
- **Rebrand checklist** (Centurion → First Choice):
  - `siteConfig.name`, `description`, `url`, `keywords`, `authors`, `creator`, `publisher`
  - `siteConfig.openGraph.title`, `siteName`, `images`, `url`
  - `siteConfig.twitter.title`, `creator` (`@centurionstudio` → real handle or remove)
  - `siteConfig.alternates.canonical`
  - `siteConfig.verification.google` (currently a placeholder string)
  - `pageMetadata.about.structuredData` — `Organization` JSON-LD: name, description, url, logo, foundingDate, address.addressCountry, sameAs, knowsAbout
  - `pageMetadata.{home,about,blog}.title/description/keywords` — rewrite for insurance-agency intent

---

## contact.ts — env-driven config (DO NOT REMOVE FALLBACKS)

```ts
NEXT_PUBLIC_CALCOM_URL              // booking link
NEXT_PUBLIC_CONTACT_EMAIL           // mailto address
NEXT_PUBLIC_CONTACT_EMAIL_SUBJECT   // mailto subject
NEXT_PUBLIC_CONTACT_EMAIL_BODY      // mailto body (URL-decoded if double-encoded)
```

The fallback constants at the top of the file keep Vercel previews working when env vars aren't set. **Never delete the fallbacks** — see [../docs/PR-WORKFLOW.md](../docs/PR-WORKFLOW.md) "Preview-first validation".

For the First Choice rebrand: update the four `FALLBACK_*` constants to:
- Real phone-friendly booking URL or `tel:+17863601021`
- `info@1fcinsurance.com`
- Subject: "Insurance quote request"
- Body: insurance-agency-appropriate template

---

## blog.ts vs markdownLoader.ts (the duplication)

There are two blog content paths in this repo:

1. **`blog.ts`** — production path used by `app/blog/[slug]/page.tsx`. Reads `content/*.mdx` from disk, parses frontmatter with `gray-matter`, converts to HTML with the `unified`/`remark`/`rehype` pipeline + `rehype-pretty-code`.
2. **`markdownLoader.ts`** — template-era hardcoded slug → markdown map. **Not currently mounted from any route.** Kept for reference until the blog index migration completes (see [../docs/MINIMAL-DELETIONS.md](../docs/MINIMAL-DELETIONS.md)).

When adding blog content: add an `.mdx` file under `content/` with the frontmatter described in [../content/CLAUDE.md](../content/CLAUDE.md). Don't add a new entry to `markdownLoader.ts`.

---

## GSAPAnimations.ts — registered effects API

```ts
gsap.effects.fadeUp(targets, {
  duration?: 0.8, yOffset?: 50, ease?: "sine.out", delay?: 0, stagger?: 0,
  onStart?, onComplete?,
});

gsap.effects.fadeUpOnScroll(targets, {
  start?: "top 90%", duration?: 0.8, yOffset?: 50, ease?: "sine.out",
  once?: true, markers?: false, delay?: 0, onStart?, onComplete?,
});

gsap.effects.staggerFadeUpOnScroll(targets, {
  start?: "top 85%", duration?: 0.7, yOffset?: 40, ease?: "sine.out",
  once?: true, markers?: false, delay?: 0, stagger?: 0.12,
  childSelector?: string,   // selector relative to each container; default = direct children
  onStart?, onComplete?,
});
```

The first two return tweens / `ScrollTrigger[]`. **All three rely on `gsap.registerPlugin(ScrollTrigger)`** which the file does at module load. Don't replicate that registration outside this module.

---

## utils.ts

- `cn(...inputs)` — class merger. Use everywhere conditional Tailwind classes are composed.
- `formatDate(date)` — returns `"Today"`, `"<full date> (Nd ago)"`, `"<full date> (Nw ago)"`, `"<full date> (Nmo ago)"`, or `"<full date> (Ny ago)"`. Tolerates `YYYY-MM-DD` (adds `T00:00:00`) and ISO strings.

---

## Adding new lib code

1. New helpers go in their own file (`lib/<topic>.ts`) — keep `utils.ts` minimal.
2. **Server-only helpers** (using `fs`, `path`, secrets) MUST be imported only from server components or `generateStaticParams`/`generateMetadata`. Never import them into a `"use client"` component.
3. If a helper is reading env vars, give it a sensible fallback so previews don't break (see [contact.ts](contact.ts) for the pattern).
