# We Repair Mac design system

The rules every page follows. Tokens live in `tailwind.config.ts`, shared CSS
classes in `app/globals.css`, React building blocks in `components/ui`.
Approved December 2026. The open issues list and rollout batches are tracked in
`docs/design-system-issues.md`.

## 1. Colour

Navy `brand` is the identity colour. Orange `accent` marks the one main action
on a screen (usually "Call"). Neutrals are Tailwind `gray` only (no `slate`).

| Scale | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| brand | #eef3fb | #d9e4f5 | #b6cbeb | #86a7dc | #567fc9 | #3461b5 | #1a45a0 | #163a85 | #12316f | **#0f2b5b** | #091d3e |
| accent | #fff4ed | #ffe6d4 | #ffc9a8 | #ffa171 | #ff6b2b | **#e8540a** | #c94606 | #a8390a | #882f0e | #6f290f | #3c1306 |

Legacy aliases: `brand` = 900, `brand-dark` = 950, `brand-light` = 600,
`accent` = 500, `accent-light` = 400.

### Text roles (contrast against the background named)

| Role | Class | On | Ratio |
|---|---|---|---|
| Headings | `text-gray-900` | white | 17.7 |
| Body | `text-gray-700` | white | 10.3 |
| Secondary | `text-gray-600` | white | 7.6 |
| Minimum on light | `text-gray-500` | white / gray-50 | 4.8 / 4.6 |
| Brand text, links | `text-brand` | white | 13.8 |
| Accent text on light | `text-accent-600` | white | 4.8 |
| Text on navy | `text-white` | brand | 13.8 |
| Muted on navy | `text-brand-100` | brand | 10.8 |
| Eyebrow on navy | `text-accent-300` | brand | 7.0 |
| Footer minimum | `text-gray-400` | gray-950 | 7.9 |

Never: `gray-400` or lighter as text on white/gray-50 (2.5); white on
`accent`/`accent-light` (3.7 / 2.8); white on WhatsApp green (2.0);
`gray-500`/`gray-600` on the footer (4.2 / 2.7). `accent-500` as text only at 24px+.

### Fills

| Use | Classes | Ratio |
|---|---|---|
| Main action | `bg-accent-600 hover:bg-accent-700 text-white` | 4.8 / 6.5 |
| Secondary action | `bg-brand hover:bg-brand-dark text-white` | 13.8 |
| WhatsApp | `bg-whatsapp hover:bg-whatsapp-hover text-whatsapp-ink` | 6.7 |
| Icon tile | `bg-brand-50 text-brand` | 12.4 |

### Semantic

| Token | Text | Background / border | Use |
|---|---|---|---|
| `success` | #15803d | `success-light` / `success-border` | sent, fixed |
| `warning` | #92400e | `warning-light` / `warning-border` | notices |
| `danger` | #b91c1c | `danger-light` / `danger-border` | errors, required |
| `info` | #1a45a0 | `info-light` / `info-border` | tips |
| `star` | #fbbf24 | | rating stars only, never text |

Tailwind opacity modifiers only exist in steps of 5 (`/5`, `/10`…). `bg-brand/8`
generates nothing; use `bg-brand-50`.

## 2. Typography

Inter, self-hosted with `next/font` (`--font-inter`) with a size-matched
fallback. Weights 400, 500, 600, 700; 800 for display and page titles only.

| Name | Size / line-height · weight | Tailwind | Use |
|---|---|---|---|
| display | 48 / 1.15 · 800 (30 on phones) | `text-3xl md:text-5xl font-extrabold leading-tight` | Hero titles (navy hero bands) |
| h1 | 36 / 1.15 · 800 (30 on phones) | `text-3xl md:text-4xl font-extrabold` | Page titles outside a hero (forms, legal, scan) |
| h2 | 30 / 1.2 · 700 (24 on phones) | `.section-heading` | Section headings |
| h3 | 20 / 1.3 · 700 | `text-xl font-bold` | Card titles |
| h4 | 16 / 1.4 · 600 | `text-base font-semibold` | Small headings |
| lead | 18 / 1.6 | `.lead` | Intro paragraph |
| body | 16 / 1.6 | `text-base` | Paragraphs |
| small | 14 / 1.5 | `text-sm` | Cards, meta, help |
| caption | 12 / 1.4 · 500 | `text-xs` | Badges, legal. The floor |

No arbitrary sizes (`text-[11px]` etc.). Sentence case for headings and buttons.
Lines under ~70 characters. Prices and phone numbers never wrap.

## 3. Spacing and layout

4px scale (Tailwind default). Containers (`<Container size>`):

| Size | Width | Use |
|---|---|---|
| `page` | 1280 · `max-w-page` | header, footer, grids |
| `content` | 1024 · `max-w-content` | service/area bands |
| `reading` | 768 · `max-w-reading` | blog, FAQs, legal |
| `form` | 672 · `max-w-form` | forms |

Gutter `px-4 sm:px-6`. Section padding (`<Section size>`): compact
`py-10 md:py-12`, default `py-14 md:py-20`, spacious `py-20 md:py-28`.
Sections alternate `white` and `muted` (gray-50); `tint` (brand-50) is for interactive tools; navy for heroes and the
closing call to action. Breakpoints: Tailwind defaults; test at 360, 390, 768,
1024, 1280.

## 4. Shape, elevation, layers, motion

- Radius: `rounded-control` 8px (buttons, inputs), `rounded-card` 12px,
  `rounded-panel` 16px, `rounded-full` pills.
- Elevation: flat (border only), `shadow-sm` at rest, `shadow-md` hover,
  `shadow-lg` / `shadow-floating` for floating UI. No other shadows.
- Layers: `z-raised` 10, `z-header` 40, `z-floating` 50 (WhatsApp, mobile call
  bar), `z-consent` 60 (cookie banner, above everything it asks about),
  `z-modal` 70.
- Motion: colours 150ms, shadow/transform 200ms, ease-out; press `scale-[0.98]`.
  Under `prefers-reduced-motion` no autoplay, no bounce, no smooth scroll.

## 5. Interaction states

- Focus: every interactive element shows a 2px outline, offset 2px, brand-600
  (white on navy). Never remove the outline without replacing it.
- Hover darkens (never lightens) a filled button.
- Disabled: 50–60% opacity, no pointer events. Loading keeps the width and says
  what is happening ("Sending…").
- Touch targets 44px; at minimum 24px with spacing.
- Links that navigate are `<a>`/`<Link>`; actions are `<button type="button">`.

## 6. Icons and images

- Icons: `components/Icons.tsx` only (24px grid, outline, `currentColor`).
  Sizes 16 / 20 / 24. Decorative icons `aria-hidden`; icon-only buttons need an
  accessible name. No emoji as icons.
- Images: real repair photos, no customer data visible, 4:3 or 16:9. Alt text
  describes the repair; decorative and duplicate images use `alt=""`.

## 7. Components (`components/ui`)

| Component | Purpose |
|---|---|
| `Button` | Variants `accent`, `primary`, `outline`, `white`, `ghost-white`, `whatsapp`; sizes `sm`, `md`, `lg`. Renders `Link`, `a` or `button` |
| `Container` | Width + gutter |
| `Section` | Tone + vertical rhythm + Container |
| `SectionHeader` | Eyebrow, heading, lead; `onDark` for navy |
| `Card` | White card; `href` makes the whole card one link |
| `Badge` | Status/category pill; replaces `.tag` overrides |
| `IconBadge` | Icon tile for feature lists and trust strips |
| `Input`, `Select`, `Textarea` | Labelled form controls with help and error wiring |
| `Callout` | Pale-navy info box with icon tile, title, body and one action (cross-sells, mail-in notice) |
| `ClosingCTA` | The navy band that ends a page: title, body, Call button, optional WhatsApp and one internal link. One per page, worded for that page |
| `PriceList` | Striped price table (label, note, “often fixable remotely”, `£min – £max`). Server-rendered so prices are indexable |
| `SalePrice` | Full price crossed out, then the discounted price in bold, with hidden screen reader labels |
| `ToggleSwitch` | Side-by-side buttons that switch what is shown; the chosen one is filled navy |
| `OptionCard` | A radio choice shown as a card; the chosen one has an accent-600 border. Wrap a set in a `<fieldset>` |

Outside `components/ui`, these are also shared and must be reused rather than copied:

| Component / module | Purpose |
|---|---|
| `components/BreadcrumbSchema` | Breadcrumb JSON-LD **and** the visible trail from the same `items` array. Put it first on the page. `visible={false}` for schema only |
| `components/ServicePriceGuide` | Per-service price guide (uses `PriceList`, data in `lib/servicePricing.ts`) |
| `components/RepairVideo` | YouTube video of a repair; shows our own poster and loads the player only on click |
| `components/RelatedAdvice`, `RelatedRepairs` | Related blog posts / case studies, whole card is one link |
| `components/FAQAccordion` + `FAQSchema` | Visible FAQ and its schema, from the same array |
| `components/Icons` | Every icon, including `WhatsAppIcon` and `CurrencyPoundIcon` (a real £) |
| `lib/contact.ts` | Phone, WhatsApp and email: `PHONE_DISPLAY`, `PHONE_TEL`, `PHONE_E164`, `WHATSAPP_URL`, `whatsappLink(msg)`, `EMAIL`, `EMAIL_HREF`. **Never type the number or address** |
| `lib/screenPrices.ts` | MacBook screen prices by model and screen type, and `SCREEN_DISCOUNT`. Used by `components/screen-repair` |
| `lib/quotes.ts` | `LABOUR_RATE`, fault price ranges, `formatRange`. **Never type £120** |

CSS classes: `.btn-primary`, `.btn-accent`, `.btn-outline`, `.btn-white`,
`.btn-ghost-white`, `.btn-whatsapp`, `.btn-sm`, `.btn-lg`, `.section-heading`,
`.lead`, `.eyebrow`, `.card`, `.tag`, `.field-label`, `.field-control`.

## 8. Page patterns

Hero (navy, eyebrow, title, lead, one accent button + one secondary, trust
ticks) · trust strip · card grid (full last row) · feature split · steps · price
guide (never on mail-in pages) · FAQ (+ FAQ schema) · reviews · CTA band (one
per page end, `ClosingCTA`) · form page · breadcrumbs (`BreadcrumbSchema`) · prose.

## 9. Writing

British English. Phone `07378 349222` linked as `tel:07378349222`, always from `lib/contact.ts`. Prices
`£120/hr`, ranges `£79–£149`. **Mail-in pages show no prices.** Button labels
start with a verb. Promises worded the same everywhere: No fix, no fee ·
Same-day callout · 90-day warranty · We come to you.
