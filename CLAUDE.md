# CLAUDE.md

Instructions for Claude (and any developer) working on werepairmac.co.uk.
Claude Code loads this file automatically at the start of every session.

## Read first

1. `PROJECT.md` — the business, brand, SEO rules and conventions.
2. `docs/design-system.md` — the design system: colours, type, spacing,
   components and writing rules. **Every UI change follows it.**
3. `docs/design-system-issues.md` — known issues and what has been fixed.

## The design library — use it, don't rebuild it

Before writing any markup, check whether one of these already does the job.
If something new is genuinely needed, add it to `components/ui`, export it from
`components/ui/index.ts` and add a row to §7 of `docs/design-system.md`.

| Need | Use |
|---|---|
| Button or button-styled link | `Button` (`components/ui`) or the `.btn-*` classes |
| Page width / gutter | `Container`; a full section: `Section` + `SectionHeader` |
| Card, pill, icon tile | `Card`, `Badge`, `IconBadge` |
| Form field | `Input`, `Select`, `Textarea` (label, help, error wired up) |
| Info / cross-sell box | `Callout` |
| End-of-page call to action | `ClosingCTA` (one per page; the footer has none) |
| Price table | `PriceList`; per-service guide: `ServicePriceGuide` |
| Breadcrumbs | `BreadcrumbSchema` — renders the schema and the visible trail |
| FAQ | `FAQAccordion` + `FAQSchema` from the same array |
| Related posts / repairs | `RelatedAdvice`, `RelatedRepairs` |
| Repair video (loads YouTube on click) | `RepairVideo` |
| Icons | `components/Icons.tsx` only — no emoji as icons, no inline SVG copies |
| Phone, WhatsApp, email | `lib/contact.ts` — never type the number or address |
| Labour rate / price ranges | `LABOUR_RATE`, `formatRange` in `lib/quotes.ts` — never type £120 |

## Rules that are easy to break

- Colours come from the tokens in `tailwind.config.ts` (`brand-*`, `accent-*`,
  `success`, `warning`, `danger`, `whatsapp`, `star`). No `blue-*`, `orange-*`,
  `slate-*` or hex values in components.
- White text on orange uses `bg-accent-600` (hover `accent-700`), not `bg-accent`.
- Body text on light backgrounds is `gray-600` or darker; `gray-500` only for
  small secondary text; never `gray-400` on white.
- Type uses the Tailwind scale (`text-xs` … `text-5xl`). No `text-[13px]`.
- Layers use `z-raised/header/floating/consent/modal`. No `z-[90]`.
- Hero titles: `text-3xl md:text-5xl font-extrabold leading-tight`, one `h1` per page.
- Decorative or duplicate images get `alt=""`; whole-card links use one link
  (title link with `after:absolute after:inset-0`).
- **Mail-in pages show no prices.**
- British English. Promises worded the same everywhere: No fix, no fee ·
  Same-day callout · 90-day warranty · We come to you.

## Before you ship

```bash
npx tsc --noEmit && npm run lint && npm run build && npm run seo:audit
```

For visual changes, also check desktop (1280px) and phone (390px) widths and
run an axe accessibility scan on the pages you touched: 0 violations is the bar.
Pages that touch `lib/services.ts`, `lib/locations.ts`, metadata, headings or the
sitemap get an SEO review (`seo-guardian` agent) before going live.

## Working rules

- Work on a branch; `main` auto-deploys to Vercel. Blog posts go straight to
  `main`.
- The repo is public: no customer data in photos, no secrets in code or chat.
- Don't open pull requests unless asked.
