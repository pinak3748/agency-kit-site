# First Choice Insurance Agency — Web

## Overview
- **Type**: Single-package Next.js 15 site (no monorepo)
- **Stack**: Next.js 15 App Router (Turbopack) · React 19 · TypeScript 5 strict · Tailwind v4 · shadcn/ui (new-york) · Radix UI · GSAP · MDX · Biome
- **Architecture**: Static-first marketing site — `/`, `/about`, `/blog`, `/blog/[slug]`. Content/config is env-driven where it can leak personal values; otherwise lives in `lib/` and `data/`.
- **Active migration**: Repo started as the Centurion Studio "Modern Agency Template" and is being rebranded into **First Choice Insurance Agency, LLC** (Miami, FL — `1fcinsurance.com`). Legacy WordPress audit: [tasks/legacy-site-audit/inventory.md](tasks/legacy-site-audit/inventory.md).

This CLAUDE.md is the authoritative source for development guidelines. Subdirectories contain specialized CLAUDE.md files that extend these rules — read them when working in that area.

---

## Universal Development Rules

### Code Quality (MUST)
- **MUST** keep TypeScript strict — `tsconfig.json` has `"strict": true` and `noEmit: true`
- **MUST** run `npx biome check --write` on touched files before considering work done
- **MUST NOT** commit secrets or edit `.env`, `.env.local`, `.env.prod` (all in `.gitignore`)
- **MUST NOT** introduce ESLint or Prettier — **Biome** is the single source of lint+format (see [biome.json](biome.json))
- **MUST NOT** introduce Framer Motion or alternative animation libs — **GSAP** is the chosen animation system, with effects registered globally in [lib/GSAPAnimations.ts](lib/GSAPAnimations.ts)

### Best Practices (SHOULD)
- **SHOULD** use the `@/` import alias (configured in [tsconfig.json](tsconfig.json) — `@/components/*`, `@/lib/*`, `@/styles/*`, `@/*`)
- **SHOULD** prefer **Server Components** by default; add `"use client"` only when you need state, refs, or browser APIs (most landing-section components need it for GSAP/`useGSAP`)
- **SHOULD** keep contact and external-link config behind `lib/contact.ts` so previews never break on missing env vars
- **SHOULD** use shadcn primitives from `components/ui/` rather than re-implementing
- **SHOULD** keep PRs reviewable in one pass — see [docs/PR-WORKFLOW.md](docs/PR-WORKFLOW.md)

### Anti-Patterns (MUST NOT)
- **MUST NOT** hardcode contact info, calendly URLs, or emails — use `contactConfig`/`contactLinks` from [lib/contact.ts](lib/contact.ts)
- **MUST NOT** mount `components/landing/FAQSection.tsx` on the home page — agency-kit parity (see [docs/SITE-MAP.md](docs/SITE-MAP.md))
- **MUST NOT** reuse the auto-shaped quote form on non-auto products — documented legacy-site bug, see [tasks/legacy-site-audit/inventory.md](tasks/legacy-site-audit/inventory.md) §6
- **MUST NOT** push directly to `main` — use a feature branch + PR per [docs/PR-WORKFLOW.md](docs/PR-WORKFLOW.md)
- **MUST NOT** delete `lib/contact.ts` env fallbacks — Vercel previews depend on them

---

## Core Commands

```bash
# Development
npm run dev            # next dev --turbopack
npm run build          # next build --turbopack
npm start              # next start

# Quality (Biome handles BOTH lint and format)
npm run lint           # biome check .
npm run lint:fix       # biome check --write .
npm run format         # biome format --write .
npm run format:check   # biome format .
npm run check          # biome check --write .   (alias for lint:fix)
npm run check:ci       # biome ci .              (CI-safe, no writes)

# Tests (Vitest — `lib/` smoke tests; UI/E2E pending)
npm test               # vitest (watch mode)
npm run test:ci        # vitest run --coverage --passWithNoTests

# Type-checking (no dedicated script — run TS compiler directly)
npx tsc --noEmit
```

Package manager is **npm**. The repo previously kept a `bun.lockb` alongside `package-lock.json`; that was removed in the CI/test scaffold PR — `package-lock.json` is the single source of truth now.

### Quality gate before PR
```bash
npm run check:ci && npx tsc --noEmit && npm run test:ci && npm run build
```

---

## Project Structure

```
app/                    # Next.js App Router  -> see app/CLAUDE.md
├── about/              # /about page (still has legacy Centurion copy — pending rebrand)
├── blog/               # /blog and /blog/[slug] (MDX-driven)
├── globals.css         # Tailwind v4 entrypoint
├── layout.tsx          # Root layout (Navbar + Footer + GSAP registration)
└── page.tsx            # / (home)

components/             # All UI                -> see components/CLAUDE.md
├── ui/                 # shadcn/ui primitives (DO NOT edit casually)
├── custom/             # App-specific shared (Navbar, Footer, BackButton, etc.)
├── landing/            # Home-page sections (Hero, CaseStudies, Process, Testimonial, Contact)
└── magicui/            # Decorative effects (marquee, interactive-grid-pattern)

lib/                    # Utilities & config    -> see lib/CLAUDE.md
├── metadata.ts         # SEO + Open Graph + JSON-LD
├── contact.ts          # Env-driven contact links with safe fallbacks
├── blog.ts             # MDX file system loader
├── markdownLoader.ts   # In-memory blog content (legacy template-style)
├── GSAPAnimations.ts   # Global GSAP effects: fadeUp, fadeUpOnScroll, staggerFadeUpOnScroll
└── utils.ts            # `cn()` + date formatting

content/                # MDX blog posts        -> see content/CLAUDE.md
data/                   # Static datasets (caseStudies, blogData)
hooks/                  # React hooks (use-mobile)
docs/                   # Project workflow docs (PR-WORKFLOW, SITE-MAP, MINIMAL-DELETIONS)
tasks/                  # Per-project todo/lessons + audits  -> see tasks/CLAUDE.md
public/                 # Static assets (logo, svgs, images)
```

### Specialized context — read when working in these areas
- App Router work: [app/CLAUDE.md](app/CLAUDE.md)
- Components (shadcn vs landing vs custom vs magicui): [components/CLAUDE.md](components/CLAUDE.md)
- Library code (metadata, contact, blog, animations): [lib/CLAUDE.md](lib/CLAUDE.md)
- Blog content authoring: [content/CLAUDE.md](content/CLAUDE.md)
- Per-project tasks and audits: [tasks/CLAUDE.md](tasks/CLAUDE.md)

---

## Quick Find Commands

```bash
# Find a route handler / page / layout
rg -n "^export default" app/

# Find a landing-page section component
rg -n "^export (default )?function" components/landing/

# Find a shadcn primitive's API
rg -n "^export " components/ui/button.tsx   # adjust component name

# Find every "use client" boundary
rg -n '"use client"' app/ components/

# Find Centurion residue (rebrand check)
rg -ni "centurion" app/ components/ lib/ data/ public/ content/

# Find legacy contact info hardcoded somewhere it shouldn't be
rg -n "centurionstudio\.example|@centurionstudio" -- ':!**/CLAUDE.md'

# Find GSAP effect usage
rg -n "gsap\.effects\.(fadeUp|fadeUpOnScroll|staggerFadeUpOnScroll)" components/ app/
```

---

## Security & Secrets

- **NEVER** commit `.env`, `.env.local`, `.env.prod` (already in `.gitignore`)
- All public-runtime config uses `NEXT_PUBLIC_*` (see [.env.example](.env.example))
- `lib/contact.ts` provides safe demo-friendly fallbacks so previews never break — keep it that way
- No backend, database, or auth in this repo as of today — if you add one, write a `services/<name>/CLAUDE.md` for it

### Safe-operation gates (require user confirmation)
- `git push --force` (especially to `main`)
- `git reset --hard`
- `rm -rf` of any tracked path
- Editing `.env*` files
- Adding a new package dependency

---

## Git Workflow

- Branch from `main`: `feature/<short-description>` or `fix/<short-description>`
- Conventional Commits: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `perf:`
- One focused change per PR (see [docs/PR-WORKFLOW.md](docs/PR-WORKFLOW.md))
- Local `npm run build` MUST pass before opening or updating a PR
- CI (`.github/workflows/ci.yml`) runs lint, type-check, tests, and build on every PR
- For each preview, validate: `/`, nav links, Cal.com CTA, mailto CTA, mobile + desktop layout

---

## Testing

> **Honest scope:** Vitest + Testing Library are wired up. **Only `lib/` is covered today** — three smoke-test files (`lib/utils.test.ts`, `lib/contact.test.ts`, `lib/metadata.test.ts`) verify the cross-cutting utilities. UI/component tests and E2E are deliberately **not** in place yet — the visible-quality gate sits in §6/§7 of [tasks/todo.md](tasks/todo.md) (Lighthouse + axe-core in the rebuild plan). Don't claim broader coverage than that.

**Setup:**
- Runner: [vitest.config.ts](vitest.config.ts) — jsdom env, globals enabled, `@/` alias mirrored from `tsconfig.json`, PostCSS bypassed (Tailwind v4's plugin isn't Vite-compatible — tests don't import CSS)
- Setup file: [vitest.setup.ts](vitest.setup.ts) — registers `@testing-library/jest-dom` matchers
- Coverage: v8 provider, restricted to `lib/**/*.ts` (excludes `GSAPAnimations.ts`, `blog.ts`)

**Commands:**
```bash
npm test               # watch mode
npm run test:ci        # one-shot run with coverage artifact
```

**When you add tests:**
- Co-locate as `*.test.ts(x)` next to source
- For new `lib/` helpers: add a `lib/<file>.test.ts`
- For UI: not yet — wait for a real component-test motivation (GSAP + jsdom is a tarpit)
- For E2E: Playwright is available via MCP — add specs under `tests/e2e/` only when launch flows demand it

---

## Available Tools

- **Bash**: `npm`, `npx`, `node`, `git`, `gh` (GitHub CLI), `rg`
- **MCP servers** (already wired through ECC plugin): GitHub (Atlassian/GitHub APIs), Playwright/browser, Context7 (library docs), Exa, sequential-thinking
- **Subagents** (global, see `~/.claude/agents/`): `planner`, `code-reviewer`, `security-reviewer`, `architect`, `tdd-guide`, `refactor-cleaner`, `doc-updater`, `build-error-resolver`

### Tool Permissions
- ✅ Read any file in repo
- ✅ Edit `app/`, `components/`, `lib/`, `data/`, `content/`, `hooks/`, `docs/`, `tasks/`, `public/`
- ✅ Run `npm`/`npx`/`node`/`npm run *`/`npx tsc --noEmit`
- ✅ `gh` for searches and reads (`gh search *`, `gh repo *`, `gh api *` already allowed)
- ⚠️ Adding/removing dependencies — confirm with user first
- ⚠️ Editing `next.config.ts`, `biome.json`, `tsconfig.json`, `components.json` — confirm first
- ❌ Editing `.env`, `.env.local`, `.env.prod` — refuse
- ❌ `git push --force`, `git reset --hard`, `rm -rf` — refuse without explicit user request

---

## Workflow Convention (per-project, from global rules)

- Plan first → write to [tasks/todo.md](tasks/todo.md), confirm, then implement
- After any user correction, append to [tasks/lessons.md](tasks/lessons.md)
- Track progress with `TodoWrite` for multi-step work
