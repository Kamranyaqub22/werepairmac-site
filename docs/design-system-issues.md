# Design system issues register

Found in the December 2026 audit (axe-core on 18 pages at 1280 and 390px, rendered colour pairs, review of all 29 components). Fixed in batches; tick the status when a batch ships.

## Batch A: Colour and focus

| ID | Sev | Problem | Where | Fix | Status |
|---|---|---|---|---|---|
| A11Y-01 | High | White text on orange buttons fails contrast: 3.68:1, hover 2.84:1 (56 buttons rendered on 18 pages) | app/globals.css .btn-accent; 19 files | Fill accent-600, hover accent-700 | Fixed (batch A) |
| A11Y-02 | High | gray-400 text on white and gray-50: 2.54:1 (621 rendered text blocks) | 60 class uses, e.g. repairs cards, blog meta | gray-500 minimum; gray-600 for card text | Fixed (batch A) |
| A11Y-03 | High | Footer text gray-500 / gray-600 on gray-950: 4.16:1 and 2.66:1 | components/Footer.tsx:57,63,153,162 | gray-400 minimum in the footer | Fixed (batch A) |
| A11Y-04 | High | White text on WhatsApp green: 1.98:1 | components/WhatsAppButton.tsx, Header, service pages | Dark ink #06371B, as on /scan | Fixed (batch A) |
| BUG-01 | High | Icon tiles and glass cards use bg-brand/8 and bg-white/8, which Tailwind never generates: they render with no background | Header.tsx:128,138; TrustBadges.tsx:19; app/page.tsx:135; [slug]:235,329,864,979; contact, care-plans, why-choose-us, about | Use the brand-50 token (or /10) | Fixed (batch A) |
| A11Y-08 | Med | No shared focus style; 8 inputs remove the outline and rely on a ring, buttons rely on browser default | globals.css, form components | One focus-visible ring token on every interactive element | Fixed (batch A) |

## Batch B: Forms, labels, screen readers

| ID | Sev | Problem | Where | Fix | Status |
|---|---|---|---|---|---|
| A11Y-05 | High | No form label is linked to its field (0 htmlFor in ContactForm and QuoteBooking); selects and the date input have no accessible name at all | ContactForm.tsx:96-170; QuoteBooking.tsx:219-269; EnquiryFields.tsx:24 | Field component with a real label for every control | Fixed (batch B) |
| A11Y-12 | High | Hero slider auto-advances every 5s with no pause and ignores reduced motion (WCAG 2.2.2) | components/HeroSlider.tsx:34-39 | Pause button; no autoplay under reduced motion | Fixed (batch B) |
| A11Y-13 | High | Mobile menu button has no aria-expanded / aria-controls, 36px target | components/Header.tsx:169 | Add state, type="button", 44px | Fixed (batch B) |
| A11Y-14 | Med | No “Skip to content” link; keyboard users tab through the whole header | app/layout.tsx:98 | Skip link to #main | Fixed (batch B) |
| A11Y-15 | Med | Form errors not announced (no role="alert"); focus lost when the success message replaces the form | ContactForm.tsx:173; QuoteBooking.tsx:273 | role="alert"; move focus to the success heading | Fixed (batch B) |
| A11Y-16 | Med | Star ratings have no text alternative | components/GoogleReviews.tsx:13-20 | “Rated 5 out of 5” label, stars hidden | Fixed (batch B) |
| A11Y-17 | Med | Hero slider background images all carry alt text: 10 images announced | components/HeroSlider.tsx:51-57 | alt="" on the background layer | Fixed (batch B) |
| A11Y-18 | Low | Icons are exposed to screen readers (only Facebook has aria-hidden); emoji used as icons in menu, FAQ, quote, 404 | components/Icons.tsx; Header, faqs, QuoteBooking, not-found | aria-hidden by default; replace emoji with Icons | Fixed (batch B) |
| A11Y-06 | Med | WhatsApp floating button’s accessible name does not include its visible text | components/WhatsAppButton.tsx:45 | Name it “WhatsApp Engineer” or drop aria-label | Fixed (batch B) |
| A11Y-07 | Med | Hero slider dots are 8×8px touch targets | components/HeroSlider.tsx:137 | 24px hit area around an 8px dot; add pause | Fixed (batch B) |
| A11Y-09 | Low | Floating WhatsApp button sits outside any landmark (axe “region”, every page) | components/WhatsAppButton.tsx | Wrap in an aside with a label | Fixed (batch B) |
| A11Y-10 | Low | Logo image alt repeats the visible name next to it | components/Header.tsx, Footer.tsx | alt="" on the logo image | Fixed (batch B) |
| COL-02 | Low | No semantic colours: success and error states use ad hoc green, red and amber shades | forms, review, admin | success / warning / danger tokens | Fixed (batch B) |

## Batch C: Floating UI, layers, targets

| ID | Sev | Problem | Where | Fix | Status |
|---|---|---|---|---|---|
| A11Y-19 | Low | No aria-current on nav links; cookie banner says role="dialog" but does not behave as one | Header.tsx:78-157; CookieConsent.tsx:97 | aria-current from the path; role="region" | Fixed (batch C) |
| A11Y-20 | Low | Cards have three links to the same page (image, title, “Read”) | RelatedAdvice.tsx, RelatedRepairs.tsx | One stretched link per card | Fixed (batch C) |
| PRIV-01 | Med | Google Maps embed loads before cookie consent | components/LocationMap.tsx:11 | Click-to-load placeholder until consent | Fixed (batch C) |
| A11Y-11 | Low | Footer social icons 36px; blog “Read article” links 20px tall | Footer.tsx:82; app/blog | 44px icon buttons; make the whole card the link | Fixed (batch C) |
| UX-01 | Med | Cookie banner covers the hero call buttons on first visit at desktop width | components/CookieConsent.tsx | Bottom-anchored compact bar on all pages, as on /scan | Fixed (batch C) |
| UX-02 | Med | Layer order inverted: WhatsApp button (z 100) and mobile call bar (z 90) sit above the cookie banner (z 60) | WhatsAppButton.tsx:15, MobileCTABar.tsx:9, CookieConsent.tsx | z-index tokens: floating 50, consent 60 | Fixed (batch C) |
| UX-03 | Low | Home service grid has 21 cards in 4 columns, leaving one orphan card | components/ServiceGrid.tsx | Group into Mac / PC / Console, or 3 columns with a balanced count | Fixed (batch C) |
| LAY-03 | Low | z-index uses arbitrary values (z-[60], z-[90], z-[100]) | see UX-02 | Named z-index tokens | Fixed (batch C) |

## Batch D: Type and brand colour clean-up

| ID | Sev | Problem | Where | Fix | Status |
|---|---|---|---|---|---|
| TYPE-01 | Med | Most paragraph text renders at 14px | site-wide (2,008 blocks at 14px/400) | body 16px, small 14px for cards and meta | Fixed (batch D) |
| TYPE-02 | Low | 18 font sizes in use, including arbitrary 10, 11, 12.5, 13 and 15px (31 uses) | Header.tsx, admin pages, scan | Map onto the 9-step scale; 12px floor | Fixed (batch D) |
| TYPE-03 | Low | Page titles use 800 and 700 inconsistently; section headings hand-styled in many files instead of .section-heading | app/**/page.tsx | SectionHeader component | Ongoing: hero titles unified (D); SectionHeader used for new and edited sections |
| COL-01 | Med | Off-brand colours: orange-400/300 (15), blue-50/100/200/900 (48), slate (17), emerald, raw hex | app/[slug]/page.tsx, areas-we-cover, quote, GoogleReviews, HeroSlider, Footer, scan | Map to brand-100, accent-300, gray; keep raw hex only in email templates | Fixed (batch D) |
| UX-06 | Low | Hero has five variants with different padding, title size, eyebrow style; /faqs uses a one-off blue gradient | see Page patterns | One Hero pattern with 2 options | Fixed (batch D) |

| BUG-02 | High | The “pound” icon (CurrencyPoundIcon) actually drew a euro sign, shown on 9 pages including the site-wide trust strip | components/Icons.tsx | Correct pound outline; plain £ in the quote estimate | Fixed (batch D) |

## Batch E: Layout, duplicates, docs

| ID | Sev | Problem | Where | Fix | Status |
|---|---|---|---|---|---|
| LAY-01 | Low | Five section paddings and eight container widths | app/** | Section and Container components | Ongoing: Section/Container used for new and edited pages, no site-wide rewrite |
| LAY-02 | Low | Seven radius values, ten shadow values (two custom) | site-wide | 4 radius tokens, 4 elevation levels | Ongoing: tokens defined; adopted as pages are edited |
| DUP-01 | Med | The same thing is built several times: two accordions, three card recipes, two price lists, three WhatsApp buttons, MailInCallout copied into 3 pages, RelatedAdvice copied into [slug] | FAQAccordion / CommonIssueCard; ServicePriceGuide / repair-costs-london:137; [slug]:386-424; care-plans:101; remote-support:126 | One component each (Card, PriceList, WhatsAppLink, Accordion) | Partly fixed (batch E): RelatedAdvice copy removed, one WhatsAppIcon, one Callout. Fixed (batch G): shared `PriceList` used by ServicePriceGuide and repair-costs. Two accordions kept on purpose (FAQ list vs long fault cards) |
| DUP-02 | Med | Service pages show two cost sections, and £120 is typed by hand in 27 places although LABOUR_RATE exists; phone number typed ~97 times | app/[slug]/page.tsx:283,356; HeroSlider.tsx:112 | One price section; read LABOUR_RATE and a contact constant | Partly fixed: labour rate reads LABOUR_RATE (batch E); the £120/hr panel now shows on service pages only when ServicePriceGuide has no figures (printer, networking) and stays on combo pages, which have no guide (batch F). Fixed (batch G): phone, WhatsApp and email come from `lib/contact.ts` (146 places in 41 files; /scan keeps its sticker format) |
| UX-04 | Low | Every page ends with two CTA bands in a row (the page’s, then the footer’s) | Footer.tsx:15 + each page | Keep one | Fixed (batch F): footer band removed; care-plans, remote-support, repair-costs and common-problems now close with the shared ClosingCTA. Case-study CTA heading no longer says “Mac” on console repairs |
| UX-05 | Low | Breadcrumb schema on 12 pages but no visible breadcrumbs; /faqs has no FAQ schema | BreadcrumbSchema pages; app/faqs | Visible Breadcrumbs component; add FAQSchema (SEO review first) | Fixed (batch F): BreadcrumbSchema renders a visible trail from the same items (14 placements, ~209 pages); town crumb named consistently; duplicate “Back to real repairs” link removed. /faqs already had FAQPage schema, so nothing added |
| DOC-01 | Low | PROJECT.md says Inter loads from Google Fonts; the code self-hosts it with next/font | PROJECT.md §3 | Rewrite §3 from this document | Fixed (PROJECT.md §3 rewritten) |
| DOC-02 | Low | No style guide or token reference for whoever edits the site next | repo | Keep this document in the repo as docs/design-system | Fixed (docs/design-system.md) |

