# components/ — UI

**Parent**: This extends [../CLAUDE.md](../CLAUDE.md).

**Purpose**: All React components, organized by ownership and stability tier.

---

## Folder ownership (read this before editing)

| Folder | Owner | Stability | Edit policy |
|---|---|---|---|
| `components/ui/` | shadcn/ui generator | **Stable / generated** | Edit only when adapting a primitive's API for the project. Don't add app logic here. |
| `components/custom/` | This repo | App-specific shared chrome | `Navbar`, `Footer`, `BackButton`, `SectionHeading`, animation-aware blog components |
| `components/landing/` | This repo | Page-level sections | Sections of the home page (`HeroSection`, `CaseStudiesSection`, `ProcessSection`, `TestimonialSection`, `ContactSection`, `FAQSection`). One file per section. |
| `components/magicui/` | Third-party-style decorative | Visual effects | `marquee`, `interactive-grid-pattern`. Treat like `ui/` — don't add business logic. |

`components.json` configures the shadcn aliases — see [../components.json](../components.json). Style is **`new-york`**, base color **`neutral`**, icon library **`lucide`**.

---

## "use client" rules

- ✅ Add `"use client"` when the component uses: `useState`, `useEffect`, `useRef`, `useGSAP`, `usePathname`, event handlers, browser APIs.
- ✅ Most components in `landing/`, `custom/`, and `magicui/` are client components.
- ❌ Don't make a component client-only "just in case." Server-render whatever can be server-rendered (logos, static markup) so the JS bundle stays small.

---

## GSAP usage pattern (mandatory cleanup)

Every client component that uses `ScrollTrigger` MUST kill its triggers in the cleanup function. The repo-wide pattern is:

```tsx
"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/all";

gsap.registerPlugin(ScrollTrigger);

useGSAP(() => {
  // setup …
  return () => {
    for (const trigger of ScrollTrigger.getAll()) {
      trigger.kill();
    }
  };
}, []);
```

Effects are pre-registered globally in [../lib/GSAPAnimations.ts](../lib/GSAPAnimations.ts) and called as `gsap.effects.fadeUpOnScroll(...)`, `gsap.effects.staggerFadeUpOnScroll(...)`, `gsap.effects.fadeUp(...)`. Use them rather than rolling new tweens.

`SplitText` is a paid GSAP plugin used in `HeroSection.tsx` and `app/blog/page.tsx`. It is imported from `gsap/all`. Don't replace it with a community substitute.

---

## Form components

Forms use:
- `components/ui/form.tsx` (RHF wrapper)
- `react-hook-form` + `@hookform/resolvers/zod`
- `zod` for schema validation

The home contact form in [landing/ContactSection.tsx](landing/ContactSection.tsx) is currently a static HTML form with no submit handler — wiring it to a real backend is **not in scope** until the rebrand decides on a provider.

---

## Adding a new landing section

1. Create `components/landing/<NameSection>.tsx` — `"use client"` if it animates.
2. Use [`SectionHeading`](custom/SectionHeading.tsx) for the section header (badge + heading + description, with screen-reader options).
3. If you need scroll-triggered animation, use the registered effects:
   ```tsx
   gsap.effects.fadeUpOnScroll(ref.current, { start: "top 80%", duration: 0.8 });
   ```
4. Mount the section from [../app/page.tsx](../app/page.tsx). Order matters — see [../docs/SITE-MAP.md](../docs/SITE-MAP.md).
5. Don't mount `FAQSection` on home unless the user explicitly asks — agency-kit parity.

---

## Adding a new shadcn primitive

```bash
npx shadcn@latest add <component-name>
```

Aliases (from [../components.json](../components.json)): `@/components`, `@/components/ui`, `@/lib/utils`, `@/hooks`. The generator will respect these.

---

## Quick Search

```bash
# Find a section component
rg -n "^(export default function|function) [A-Z]" components/landing/

# Find usages of a section across app/
rg -n "<HeroSection|<CaseStudiesSection|<ContactSection" app/

# Find all GSAP effect calls
rg -n "gsap\.effects\." components/

# Find shadcn primitive usages
rg -n "from \"@/components/ui/" components/ app/
```

---

## Common Gotchas

- **`components/landing/HeroSection.tsx` uses `SplitText` and a hard-coded `trustedPartnerLogos` array** of agency-template URLs. Those logos are placeholder content — replace with First Choice carrier logos as part of the rebrand.
- **`components/custom/Navbar.tsx` hard-codes the `centurion-logo.svg` path and a `https://centurionstudio.example/source` GitHub link.** Both need to come out for the First Choice rebrand. Phone `(786) 360-1021` and the two Miami office addresses from the legacy site should land here or in `Footer.tsx`.
- **`components/custom/Footer.tsx`** has not been audited yet — assume it still has Centurion strings.
- **`useExhaustiveDependencies` is `warn` in Biome** (see [../biome.json](../biome.json)). Suppress with `// biome-ignore lint/correctness/useExhaustiveDependencies: <reason>` only when the reason is genuine — the existing example in `ContactSection.tsx` is the model.
