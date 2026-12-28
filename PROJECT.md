# We Repair Mac — Project Bible

> **Single source of truth for all developers and AI assistants.**  
> Read this before writing any code, copy, or design for this project.

---

## 1. Business Overview

| Field | Value |
|---|---|
| **Business name** | We Repair Mac Call Out (trading name; matches Google Business Profile and Facebook). "We Repair Mac" is the short form. |
| **Website** | https://werepairmac.co.uk |
| **Phone** | 07378 349222 (tel:07378349222) — written exactly as Google Business Profile shows it; source of truth `lib/contact.ts` |
| **Email** | info@werepairmac.co.uk |
| **WhatsApp** | https://wa.me/447378349222 |
| **Address** | 18 Vincent House, Burlington Road, New Malden, KT3 4NX |
| **Google Place ID** | ChIJw5ByVHEJdkgRUdKAOadEHgA |
| **Geo** | Lat 51.404, Lon -0.257 |

### What we do
Mobile Mac, laptop, PC and console repair service covering all of **Greater London**. Engineers come to the customer's **home or office** — no shop visit ever required. Most repairs are done **on-site within the hour**.

### Core USPs (use these in all copy)
1. **No shop visit, ever** — we come to you
2. **Same-day callout** (book before 2 pm)
3. **No Fix, No Fee** — customer pays nothing if repair fails
4. **Fixed price quotes** — no surprise bills
5. **90-day warranty** on all parts and labour
6. **Evening & weekend** appointments at no extra charge
7. **Covered: all of Greater London** — no callout charge to any area

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 14 (App Router, TypeScript) |
| **Styling** | Tailwind CSS v3 + custom component classes |
| **Font** | Inter (Google Fonts — loaded via `@import` in globals.css) |
| **Images** | `next/image` (optimised), Unsplash for stock images |
| **Email / Contact** | Nodemailer via `/api/contact` route, SMTP via Gmail app password |
| **Reviews** | Google Places API (polled server-side every hour) |
| **Deployment** | Vercel |
| **Analytics** | Google Analytics 4 and optional Microsoft Clarity, loaded only after cookie consent (`components/CookieConsent.tsx`) |

### Key directories
```
app/                  Next.js pages (App Router)
  layout.tsx          Root layout — global metadata, Header, Footer, WhatsApp
  page.tsx            Homepage
  [slug]/page.tsx     Dynamic route handles BOTH service pages and location pages
  about/              About page
  contact/            Contact page
  faqs/               FAQs page
  robots.ts           Robots.txt generation
  sitemap.ts          Sitemap XML generation
  globals.css         Global styles + Tailwind directives + component classes
components/           Shared UI components
  Header.tsx          Sticky top nav — top bar, logo, desktop nav, mobile drawer
  Footer.tsx          Footer — CTA band, links, contact info
  HeroSlider.tsx      Full-width hero section (homepage only)
  ServiceGrid.tsx     Grid of service cards (pulls from lib/services.ts)
  TrustBadges.tsx     Row of trust indicators (No Fix No Fee, same-day, warranty)
  FAQAccordion.tsx    Accordion component for FAQ sections
  GoogleReviews.tsx   Fetches and displays Google reviews
  ContactForm.tsx     Contact/quote form (posts to /api/contact)
  WhatsAppButton.tsx  Floating WhatsApp CTA (bottom-right)
  LocalBusinessSchema.tsx  JSON-LD structured data injected into <head>
  Icons.tsx           SVG icon library (all icons live here)
lib/
  services.ts         Master list of all services (slug, title, copy, meta, image)
  locations.ts        Master list of all London locations (slug, name, postcode)
public/
  logo.jpg / logo.png  Business logo
  og-image.jpg         Open Graph image (1200×630)
  images/              Photo assets
```

---

## 3. Design System

The full specification is **`docs/design-system.md`** (colour roles with contrast
ratios, type scale, spacing, layers, components, patterns, writing rules). Open
issues and rollout batches: `docs/design-system-issues.md`.

- Tokens: `tailwind.config.ts` (brand and accent 50–950 scales, semantic
  success / warning / danger / info / whatsapp / star, radius, z-index, widths).
- Shared classes: `app/globals.css` (`.btn-*`, `.section-heading`, `.lead`,
  `.eyebrow`, `.card`, `.tag`, `.field-*`).
- Building blocks: `components/ui` (Button, Container, Section, SectionHeader,
  Card, Badge, IconBadge, Input/Select/Textarea, Callout, ClosingCTA, PriceList).
  Use these for new work; the full catalogue is §7 of `docs/design-system.md`.
- Contact details: `lib/contact.ts` only (phone, WhatsApp, email). Labour rate:
  `LABOUR_RATE` in `lib/quotes.ts`. Never type them into a page.
- Font: Inter, self-hosted via `next/font` in `app/layout.tsx` (not Google Fonts CSS).
- Icons: `components/Icons.tsx` only. No emoji as icons.
- Key rules: white text on orange uses `accent-600`; no `gray-400` text on light
  backgrounds; WhatsApp buttons use dark `whatsapp-ink` text; no arbitrary
  `text-[11px]` sizes or `z-[90]` layers; `bg-brand/8` does not exist (use `bg-brand-50`).

## 4. Services

Each service is defined in `lib/services.ts` as a `Service` object with:

```ts
interface Service {
  slug: string;          // URL slug — becomes /[slug]
  title: string;         // Full H1 title
  shortTitle: string;    // Short nav/card label
  icon: string;          // Emoji icon
  image: string;         // Unsplash URL or /public path
  description: string;   // Card blurb (~15 words)
  longDescription: string; // Page intro paragraph
  commonIssues: string[]; // Bullet list shown on service page
  metaTitle: string;     // <title> tag
  metaDescription: string; // <meta description>
}
```

### Current services (in order shown in nav/grid):

| Slug | Short Title |
|---|---|
| `macbook-repair-london` | MacBook Repair |
| `laptop-repair-london` | Laptop Repair |
| `data-recovery-london` | Data Recovery |
| `gaming-pc-repair-london` | Gaming PC Repair |
| `virus-removal-london` | Virus Removal |
| `macbook-screen-repair-london` | Screen Repair |
| `macbook-battery-replacement-london` | Battery Replacement |
| `water-damage-repair-london` | Water Damage Repair |
| `playstation-repair-london` | PlayStation Repair |

To add a new service:
1. Add a new object to the `services` array in `lib/services.ts`
2. The dynamic `[slug]/page.tsx` will automatically generate the page
3. The sitemap, header nav dropdown, footer links, and ServiceGrid all pull from `services` — no other files need updating

---

## 5. Location Pages

Defined in `lib/locations.ts` as `{ slug, name, postcode }`.  
URLs follow the pattern `/mac-repair-[slug]` (e.g. `/mac-repair-kingston`).  
The same dynamic `[slug]/page.tsx` handles location pages.

---

## 6. SEO Strategy

### On-page fundamentals
- Every page has a unique `<title>` and `<meta description>` — set via Next.js `Metadata`
- Canonical URLs set on all pages
- HomePage and service pages have OpenGraph + Twitter card metadata
- Structured data (JSON-LD) injected via `<LocalBusinessSchema />`

### Structured data implemented
- `LocalBusiness` schema on all pages (via `LocalBusinessSchema` component)
- `FAQPage` schema on pages with FAQ sections (via `FAQSchema` component — see SEO improvements)

### Local SEO
- Dedicated location landing pages for 50+ London boroughs/areas
- Location-specific meta titles and descriptions
- `areaServed` in LocalBusiness schema (40 km radius from New Malden)

### Keywords approach
- Primary: `[service] london` (e.g. "macbook repair london")
- Secondary: `[service] home visit london`, `mobile [service] london`
- Hyper-local: `[service] [area]` matched by location pages
- Long-tail: FAQ content targets conversational queries

### SEO improvement candidates (backlog)
- [ ] Add `AggregateRating` to LocalBusiness schema once review count is available
- [ ] Add `BreadcrumbList` schema to service/location pages
- [ ] Migrate font loading from `@import` to `next/font` for better CWV
- [ ] Add a blog/articles section for long-tail content
- [ ] Add `geo.region` and `geo.placename` meta tags
- [ ] Implement Core Web Vitals monitoring

---

## 7. Routing Architecture

| URL pattern | Handler | Notes |
|---|---|---|
| `/` | `app/page.tsx` | Homepage |
| `/[slug]` | `app/[slug]/page.tsx` | Service OR location page |
| `/about` | `app/about/page.tsx` | About page |
| `/contact` | `app/contact/page.tsx` | Contact + form |
| `/faqs` | `app/faqs/page.tsx` | Full FAQ page |
| `/api/contact` | `app/api/contact/route.ts` | Email POST handler |
| `/sitemap.xml` | `app/sitemap.ts` | Auto-generated |
| `/robots.txt` | `app/robots.ts` | Auto-generated |

The `[slug]/page.tsx` inspects the slug:
- If it matches a service slug → renders `ServicePage`
- If it matches `mac-repair-[locationSlug]` → renders `LocationPage`
- Otherwise → `notFound()`

---

## 8. Environment Variables

Stored in `.env.local` (never commit to git):

| Variable | Purpose |
|---|---|
| `GOOGLE_PLACES_API_KEY` | Google Places API — fetch reviews |
| `GOOGLE_PLACE_ID` | Business Place ID for reviews |
| `SMTP_HOST` | SMTP server (smtp.gmail.com) |
| `SMTP_PORT` | 587 |
| `SMTP_USER` | info@werepairmac.co.uk |
| `SMTP_PASSWORD` | Gmail app password (16-char) |
| `CONTACT_EMAIL` | Recipient for contact form emails |

---

## 9. Coding Conventions

- **TypeScript strict mode** — always type props and function signatures
- **Named exports for utilities** (`export function getService`), default exports for components
- **No inline styles** — use Tailwind utility classes only
- **Component structure**: large data arrays at the top of file, JSX below
- **Image sources**: prefer `/public/images/` for owned photos; Unsplash for stock (with `?w=600&auto=format&fit=crop&q=80` params)
    - All monetary figures: `£120/hr labour + parts` — the rate is £120 per hour (minimum 1 hour billing). Parts are quoted separately upfront. Never state a lower "from £XX" figure on the site
- **Phone number formats**:
  - Display: `07378 349222` (Google's format)
  - `href`: `tel:07378349222`  
  - WhatsApp: `+447378349222`
- **Tone of voice**: professional but friendly, direct, confidence-building. Avoid jargon. British English spelling (colour, realise, etc.)

---

## 10. Content Guidelines

### Headlines
- Lead with the benefit, not the feature
- Include location keyword where natural: "MacBook Repair London"
- Power words: same-day, no fix no fee, home visit, door to door, we come to you

### Body copy
- Short paragraphs (2–3 sentences)
- Use bullet lists for features/issues
- Always end sections with a CTA (phone number or button)

### Calls to action
- Primary: **"Call 07378 349222"** — phone call is highest-converting
- Secondary: **"WhatsApp Us"** or **"Email for a Quote"**
- Never use vague CTAs like "Click here" or "Learn more" without context

---

## 11. Deployment

- Hosted on **Vercel** (auto-deploy from git push to main)
- Domain: `werepairmac.co.uk`
- Vercel project in `.vercel/` directory
- Build command: `next build`
- Run locally: `npm run dev` (port 3000)

---

## 12. Future Roadmap (candidates)

- Blog / articles section for long-tail SEO content (high priority — no booking/shop needed, just useful how-to posts)
- Live chat widget (Tidio or Crisp) — lower friction than a form for mobile callout enquiries
- Core Web Vitals optimisation (move to `next/font`, image size audits)
- Loyalty / referral programme page
- iPhone / iPad repair expansion section
- Xbox repair service page

**Not suitable for this business:**
- Online booking system — callout times are flexible/ad-hoc, not fixed slots
- Fixed pricing page — labour is £120/hr + parts which varies per job; upfront pricing page would be misleading

---

## Facebook publishing setup (/admin/social)

Set in Vercel → Settings → Environment Variables (Production), then redeploy:

- `FACEBOOK_PAGE_ID` = `104414389169834` — the Graph Page id. **Not** the number in the
  `facebook.com/profile.php?id=…` URL; posting to that id fails with error #200.
- `FACEBOOK_PAGE_TOKEN` = a never-expiring **Page** token, made like this:
  1. Graph API Explorer → app **AutoPost** → User Token with `pages_show_list`,
     `pages_read_engagement`, `pages_manage_posts` and `business_management` → Generate Access Token
     (opt in to all Pages).
  2. Access Token Debugger → debug that user token → **Extend Access Token**.
  3. Explorer with the extended token → `GET me/accounts?fields=name,id,access_token` → copy
     We Repair Mac Call Out's `access_token`.
  4. Debug it: **Type: Page**, **Expires: Never**. A User-type token fails with #200.

**Automatic repair posts:** every day at about 17:23 UTC, `/api/cron/facebook-repairs` (schedule in
`vercel.json`) posts the oldest repair published since 28 December 2026 that is not in
`lib/social-log.json` or already on the Page: its summary, up to six photos and the link. One a day at
most. Untick "Post to Facebook automatically" in `/admin/repairs`, or set `"facebook": false` on the
entry in `lib/case-studies.json`, to leave one out. A failed run shows in Vercel → Logs and is retried
the next day. Optional: set `CRON_SECRET` in Vercel so only its scheduler can call the route.

**When the token stops working:** "Expires: Never" still ends if the Facebook password changes or
Facebook resets the session ("Error validating access token: The session has been invalidated").
Repeat steps 1–4, update `FACEBOOK_PAGE_TOKEN` in Vercel, then redeploy: the site keeps using the
old value until then. An empty commit does not redeploy (`ignoreCommand` in `vercel.json` skips
builds with no file changes), so use Vercel → Deployments → Redeploy, or push a real change.

To test outside the site: Explorer → select the Page under "User or Page" → `POST 104414389169834/feed`
with `message`. Delete the test post afterwards.
