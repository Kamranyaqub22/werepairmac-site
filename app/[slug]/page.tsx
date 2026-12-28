import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { getService, serviceLower, services } from '@/lib/services';
import { getLocation, getNearbyLocations, getLocationFaqs, locations } from '@/lib/locations';
import {
  getServiceLocation, serviceLocationSlugs, serviceLocationsForTown,
  serviceLocationsForService, getServiceLocationIntro, getServiceLocationFaqs,
  getServiceLocationFocus, comboHeadings, nearbyCoreTowns, RETIRED_COMBOS, type ServiceLocation,
} from '@/lib/serviceLocations';
import { getBlogPostsForService, getBlogPostsForServices, getRotatedBlogPosts, formatBlogDate } from '@/lib/blog';
import { firstThatFits, MAX_TITLE_BASE } from '@/lib/meta';
import FAQAccordion from '@/components/FAQAccordion';
import FAQSchema from '@/components/FAQSchema';
import BreadcrumbSchema from '@/components/BreadcrumbSchema';
import TrustBadges from '@/components/TrustBadges';
import LocationMap from '@/components/LocationMap';
import ServicePriceGuide from '@/components/ServicePriceGuide';
import { getServicePricing } from '@/lib/servicePricing';
import MailInCallout, { MAIL_IN_SPECIALIST_SLUGS } from '@/components/MailInCallout';
import ServiceCommonIssues from '@/components/ServiceCommonIssues';
import RelatedAdvice from '@/components/RelatedAdvice';
import RelatedRepairs from '@/components/RelatedRepairs';
import ScreenRepairPage from '@/components/screen-repair/ScreenRepairPage';
import { getCaseStudiesForLocation, getCaseStudiesForService } from '@/lib/caseStudies';
import { LABOUR_RATE, formatRange, getDevice } from '@/lib/quotes';
import {
  PhoneIcon, MapPinIcon, CheckIcon,
  ShieldCheckIcon, ClockIcon, TruckIcon, WrenchIcon,
  CurrencyPoundIcon, BoltIcon, ArrowRightIcon, WhatsAppIcon,
} from '@/components/Icons';
import { PHONE_DISPLAY, PHONE_TEL, whatsappLink } from '@/lib/contact';
import { Button, Section, SectionHeader } from '@/components/ui';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const serviceSlugs = services.map((s) => ({ slug: s.slug }));
  const locationSlugs = locations.map((l) => ({ slug: `mac-repair-${l.slug}` }));
  const comboSlugs = serviceLocationSlugs().map((slug) => ({ slug }));
  return [...serviceSlugs, ...locationSlugs, ...comboSlugs];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  const service = getService(slug);
  if (service) {
    return {
      title: service.metaTitle,
      description: service.metaDescription,
      alternates: { canonical: `https://www.werepairmac.co.uk/${slug}` },
      openGraph: {
        title: service.metaTitle,
        description: service.metaDescription,
        url: `https://www.werepairmac.co.uk/${slug}`,
        type: 'website',
        images: [service.image],
      },
    };
  }

  // Location page
  const locationSlug = slug.replace(/^mac-repair-/, '');
  const location = getLocation(locationSlug);
  if (location) {
    const pc = location.postcode ? ` (${location.postcode})` : '';
    return {
      title: `Mac, PC & Laptop Repair ${location.name}`,
      // Lead with the town's own `metaHook` so each area page reads differently
      // rather than being one template with the name swapped in. Towns without a
      // hook yet fall through to the original wording.
      description: firstThatFits([
        location.metaHook
          ? `Mac, PC and laptop repair in ${location.name}${pc} — ${location.metaHook}. Same-day home visits, no fix no fee.`
          : '',
        `Professional Mac, PC, laptop and gaming repair in ${location.name}${pc}. Same-day home visits, no fix no fee. Call ${PHONE_DISPLAY}.`,
      ].filter(Boolean)),
      alternates: { canonical: `https://www.werepairmac.co.uk/mac-repair-${location.slug}` },
    };
  }

  // Service × location combo page
  const sl = getServiceLocation(slug);
  if (sl) {
    const { family, location: loc } = sl;
    // The layout appends " | We Repair Mac", leaving MAX_TITLE_BASE for this.
    // The postcode is the first thing to go: "Laptop & PC Repair Kingston upon
    // Thames (KT1)" is 45 chars and was being truncated in the SERP.
    const title = firstThatFits(
      [
        `${family.label} ${loc.name}${loc.postcode ? ` (${loc.postcode})` : ''}`,
        `${family.label} ${loc.name}`,
      ],
      MAX_TITLE_BASE,
    );
    // Combine the town's own hook with this family's fault list, so a town's four
    // combo pages differ from each other as well as from every other town's.
    const description = firstThatFits([
      loc.metaHook
        ? `${family.label} in ${loc.name} — ${loc.metaHook}. We fix ${family.metaFaults} at your door, no fix no fee.`
        : '',
      loc.metaHook
        ? `${family.label} in ${loc.name} — ${loc.metaHook}. No fix, no fee, 90-day warranty.`
        : '',
      `${family.label} in ${loc.name} at your home or office. We fix ${family.metaFaults}. No fix, no fee, 90-day warranty.`,
    ].filter(Boolean));
    return {
      title,
      description,
      alternates: { canonical: `https://www.werepairmac.co.uk/${slug}` },
      openGraph: {
        title, description,
        url: `https://www.werepairmac.co.uk/${slug}`,
        type: 'website',
        images: [sl.service.image],
      },
    };
  }

  return { title: 'Not Found' };
}

// ─── Service Page ───────────────────────────────────────────────────────────

/** Repairs always done on the bench, per each service's own copy in lib/services.ts. */
const WORKSHOP_ONLY = new Set([
  'ps5-hdmi-port-repair-london',
  'macbook-logic-board-repair-london',
  'water-damage-repair-london',
]);

function ServicePage({ slug }: { slug: string }) {
  const service = getService(slug);
  if (!service) return null;

  // Generic FAQs, used as a fallback for services that don't define their own.
  const genericFaqs = [
    { q: `How quickly can you come for ${service.shortTitle} in London?`, a: 'We offer same-day callouts across Greater London. Book before 2pm and we can usually visit on the same day. Evening and weekend slots are also available.' },
    { q: 'Do I need to bring my device to a shop?', a: 'No - we come to you. Our engineers visit your home or office anywhere in Greater London. Most repairs are completed on-site in front of you.' },
    { q: `What does ${service.shortTitle} cost?`, a: `Our labour rate is £${LABOUR_RATE} per hour (minimum 1 hour), plus the cost of any parts required. We provide a clear upfront quote covering both labour and parts before we start any work — no surprises, no hidden fees.` },
    { q: 'Is there a warranty on the repair?', a: 'Yes. All repairs carry a 90-day parts and labour warranty. If the same fault recurs, we fix it free of charge.' },
    { q: 'What if you cannot fix it?', a: 'If we cannot fix your device, you pay nothing. No diagnostic fee, no callout charge - that is our No Fix, No Fee guarantee.' },
  ];
  const faqs = service.faqs && service.faqs.length > 0 ? service.faqs : genericFaqs;

  // Prefer same-category services in the "Other Services" grid so a console page
  // links to other console/gaming pages rather than an arbitrary first-four slice.
  const otherServices = [
    ...services.filter((s) => s.slug !== slug && s.category === service.category),
    ...services.filter((s) => s.slug !== slug && s.category !== service.category),
  ].slice(0, 4);

  // Related repair advice: this service's own posts, topped up from related
  // services so tightly-focused pages don't render an empty section.
  const relatedPosts = service.relatedServiceSlugs
    ? getBlogPostsForServices([slug, ...service.relatedServiceSlugs], 3)
    : getBlogPostsForService(slug, 3);

  // Tightly related pages for explicit cross-linking (reduces cannibalisation).
  const relatedServices = (service.relatedServiceSlugs ?? [])
    .map((s) => getService(s))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  // Dedicated town pages for this service (only the four families have them).
  // Links the parent service down to its spokes for topical internal linking.
  // PS5 HDMI work has no town pages of its own, so it links to the console ones.
  const townPages = serviceLocationsForService(
    slug === 'ps5-hdmi-port-repair-london' ? 'gaming-console-repair-london' : slug
  );
  const workshopOnly = WORKSHOP_ONLY.has(slug);

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    serviceType: service.shortTitle,
    description: service.metaDescription,
    url: `https://www.werepairmac.co.uk/${slug}`,
    provider: { '@id': 'https://www.werepairmac.co.uk/#business' },
    areaServed: { '@type': 'City', name: 'London' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'GBP',
      price: '120',
      description: `From £${LABOUR_RATE} per hour labour plus parts. No fix, no fee.`,
    },
  };

  const WHY_US = [
    { Icon: TruckIcon, title: 'We Come to You', desc: 'No need to visit a shop. We travel across all Greater London to your home or office. No extra charge for travel.' },
    workshopOnly
      ? { Icon: BoltIcon, title: 'Same-Day Callout', desc: 'Book before 2pm and we will do our best to visit the same day. The repair itself is done at our workshop, and your device comes back tested.' }
      : { Icon: BoltIcon, title: 'Same-Day Repairs', desc: 'Most repairs are completed on-site within an hour. Book before 2pm and we will do our best to visit the same day.' },
    { Icon: ShieldCheckIcon, title: 'Genuine Parts & Warranty', desc: 'We use quality replacement parts and back every repair with a 90-day parts and labour warranty.' },
    { Icon: CurrencyPoundIcon, title: 'Fixed Price Quotes', desc: 'We quote before we start. No surprise bills, no hidden charges - only pay when you are satisfied.' },
    { Icon: WrenchIcon, title: 'Experienced Engineers', desc: 'Our engineers are experienced technicians with years of Mac, Windows PC, laptop and gaming repair expertise.' },
    { Icon: ClockIcon, title: 'No Fix, No Fee', desc: 'If we cannot fix your device, you pay absolutely nothing. That is our guarantee to every customer.' },
  ];

  return (
    <>
      <BreadcrumbSchema items={[
        { name: 'Home', url: 'https://www.werepairmac.co.uk' },
        { name: service.shortTitle, url: `https://www.werepairmac.co.uk/${slug}` },
      ]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />

      {/* Hero */}
      <section className="relative bg-brand-dark text-white py-20 overflow-hidden">
        {/* Background photo */}
        <div className="absolute inset-0 z-0">
          <Image
            src={service.image}
            alt={service.shortTitle}
            fill
            className="object-cover opacity-20"
            sizes="100vw"
            quality={45}
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-block bg-accent-600 text-white text-xs font-semibold tracking-widest uppercase px-3 py-1 rounded-full mb-4">
              Mobile Repair Service · London
            </span>
            <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-4">{service.title}</h1>
            <p className="text-brand-100 text-lg mb-6 leading-relaxed">{service.longDescription}</p>
            <div className="flex flex-wrap gap-3">
              <a href={PHONE_TEL} className="btn-accent py-4 px-8 text-base inline-flex items-center gap-2">
                <PhoneIcon className="w-4 h-4" /> Call {PHONE_DISPLAY}
              </a>
              <Link href="/quote" className="btn-ghost-white py-4 px-6 inline-flex items-center gap-2">
                Get a Quote &amp; Book <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
            <div className="flex flex-wrap gap-4 mt-6">
              {['No Fix, No Fee', 'Same Day Visit', '90-Day Warranty'].map((badge) => (
                <span key={badge} className="inline-flex items-center gap-1.5 text-sm text-brand-100">
                  <CheckIcon className="w-4 h-4 text-accent-300 flex-shrink-0" /> {badge}
                </span>
              ))}
            </div>
          </div>
          {/* Issues card */}
          <div className="hidden md:block">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/15">
              <h2 className="font-bold text-lg mb-4 text-white">Common {service.shortTitle} faults</h2>
              <ul className="space-y-2.5">
                {service.commonIssues.map((issue) => (
                  <li key={issue} className="flex items-center gap-2.5 text-sm text-brand-100">
                    <CheckIcon className="w-4 h-4 text-accent-300 flex-shrink-0" />
                    {issue}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <TrustBadges workshop={workshopOnly} />

      {/* What to expect — unique per-service prose */}
      {service.whatToExpect && service.whatToExpect.length > 0 && (
        <section className="py-14 bg-white border-b border-gray-100">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="section-heading">What to expect with {service.shortTitle}</h2>
            <div className="prose prose-gray max-w-none text-gray-600 leading-relaxed mt-6 space-y-4">
              {service.whatToExpect.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            {relatedServices.length > 0 && (
              <div className="mt-8 rounded-2xl border border-gray-200 bg-gray-50 p-5">
                <p className="text-sm font-semibold text-gray-700 mb-3">Related repairs</p>
                <div className="flex flex-wrap gap-3">
                  {relatedServices.map((s) => (
                    <Link
                      key={s.slug}
                      href={`/${s.slug}`}
                      className="inline-flex items-center gap-1.5 bg-white border border-gray-200 hover:border-brand hover:text-brand text-gray-700 text-sm font-medium rounded-full px-4 py-2 transition-colors"
                    >
                      {s.shortTitle} <ArrowRightIcon className="w-3.5 h-3.5" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* iMac only: the number is under the stand, which few owners would guess. */}
      {slug === 'imac-repair-london' && (
        <Section tone="muted" size="compact" container="content" id="model-number" className="scroll-mt-16 lg:scroll-mt-24">
          <div className="grid md:grid-cols-2 gap-6 md:gap-10 items-center">
            <Image
              src="/images/find-imac-model-number.svg"
              alt="An iMac on its stand. The model number, such as A2438, is in the small print under the foot of the stand."
              width={640}
              height={400}
              className="w-full h-auto rounded-card"
            />
            <div>
              <SectionHeader title="Find your iMac model number" className="mb-4" />
              <div className="space-y-4 text-gray-700 leading-relaxed">
                <p>Unplug the iMac and lay it screen-down on a soft towel. In the small print under the foot of the stand, look for the letter A followed by four digits, such as A2438.</p>
                <p>If the screen still works, open the Apple menu and choose About This Mac to see the model name and year.</p>
              </div>
              <Button
                variant="whatsapp"
                className="mt-6"
                href={whatsappLink('Hi, can you identify my iMac? Here is a photo of the small print under the stand.')}
              >
                <WhatsAppIcon className="w-5 h-5 flex-shrink-0" /> Send a photo on WhatsApp
              </Button>
            </div>
          </div>
        </Section>
      )}

      {/* Console hub only: it owns the cleaning and servicing searches (see lib/services.ts). */}
      {slug === 'gaming-console-repair-london' && (
        <Section tone="muted" size="compact" container="content" id="console-cleaning" className="scroll-mt-16 lg:scroll-mt-24">
          <div className="grid md:grid-cols-[3fr_2fr] gap-6 md:gap-10 items-center">
            <div>
              <SectionHeader title="PS5 and console cleaning in London" className="mb-4" />
              <div className="space-y-4 text-gray-700 leading-relaxed">
                <p>
                  A good share of console jobs are not faults at all but a build-up of dust. After two or three years in a
                  typical London living room, and sooner with carpet, a cabinet or pets, the heatsink is packed and the
                  thermal paste has dried out. The console gets loud, slows down, then cuts out mid-game.
                </p>
                <p>We clean PS5, PS4, Xbox and Switch consoles at your home or office, usually in one visit:</p>
                <ul className="space-y-2">
                  {[
                    'Strip the console down and clear the dust from the fan, heatsink and vents',
                    'Renew the thermal paste, or top up the liquid metal on a PS5 if it needs it',
                    'Run it under load before we leave to check it stays cool and stays on',
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-2.5">
                      <CheckIcon className="w-5 h-5 mt-0.5 text-brand flex-shrink-0" /> {t}
                    </li>
                  ))}
                </ul>
                <p>
                  <strong className="text-gray-900">{formatRange(getDevice('console')!.faults.find((f) => f.id === 'overheat')!)}</strong> for overheating and
                  cleaning work. The exact price is agreed before we start.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 mt-6">
                <Button variant="whatsapp" href={whatsappLink('Hi, I would like my console cleaned. It is a: ')}>
                  <WhatsAppIcon className="w-5 h-5 flex-shrink-0" /> Book a clean on WhatsApp
                </Button>
                <Button variant="outline" href={PHONE_TEL}>
                  <PhoneIcon className="w-4 h-4" /> Call {PHONE_DISPLAY}
                </Button>
              </div>
            </div>
            <figure>
              <Image
                src="/images/repairs/ps5-overheating-shutdown-clean-liquid-metal-battersea-2.jpg"
                alt="PS5 heatsink held in one hand, its fins blocked with thick matted dust"
                width={1350}
                height={1800}
                sizes="(max-width: 768px) 100vw, 400px"
                className="w-full aspect-[4/3] object-cover rounded-card"
              />
              <figcaption className="mt-3 text-sm text-gray-600">
                A PS5 that kept switching off mid-game, serviced at the customer’s home in an hour.{' '}
                <Link href="/repairs/ps5-overheating-shutdown-clean-liquid-metal-battersea" className="text-brand font-semibold underline hover:no-underline">
                  See the repair
                </Link>
              </figcaption>
            </figure>
          </div>
        </Section>
      )}

      {/* Pricing panel: only where ServicePriceGuide has no figures, so the page
          never carries two cost sections. Combo pages keep theirs (no guide there). */}
      {!getServicePricing(service.slug) && (
        <section className="py-12 bg-white">
          <div className="max-w-4xl mx-auto px-4">
            <div className="text-center mb-8">
              <h2 className="section-heading">What {serviceLower(service)} costs</h2>
              <p className="text-gray-500 mt-2">Agreed upfront before we touch your device. No surprises.</p>
            </div>
            <div className="bg-gray-50 rounded-2xl border border-gray-200 p-8">
              <div className="grid md:grid-cols-3 gap-6 items-center text-center">
                <div>
                  <div className="text-4xl font-extrabold text-brand">£{LABOUR_RATE}</div>
                  <div className="text-sm font-semibold text-gray-700 mt-1">per hour labour</div>
                  <div className="text-xs text-gray-500 mt-1">minimum 1 hour · no hidden extras</div>
                </div>
                <div className="text-3xl text-gray-300 font-light text-center hidden md:block">+</div>
                <div>
                  <div className="text-4xl font-extrabold text-brand">Parts</div>
                  <div className="text-sm font-semibold text-gray-700 mt-1">quoted separately</div>
                  <div className="text-xs text-gray-500 mt-1">agreed before any work starts</div>
                </div>
              </div>
              <div className="border-t border-gray-200 mt-6 pt-6 grid sm:grid-cols-3 gap-4 text-center">
                {[
                  { label: 'No fix → you pay £0', sub: 'No diagnostic fee, no callout charge if we cannot repair' },
                  { label: 'No callout charge', sub: 'We travel anywhere in Greater London at no extra cost' },
                  { label: '90-day warranty', sub: 'Parts and labour covered if the same fault returns' },
                ].map(({ label, sub }) => (
                  <div key={label}>
                    <div className="font-bold text-gray-900 text-sm">{label}</div>
                    <div className="text-xs text-gray-500 mt-0.5 leading-relaxed">{sub}</div>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-center text-xs text-gray-500 mt-4">
              Software-only repairs with no parts are just the hourly labour charge. For screen replacements, batteries and board work, we confirm the parts cost with you before starting.
            </p>
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="py-16 bg-gray-50 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="section-heading text-center">Why Choose We Repair Mac?</h2>
          <div className="grid md:grid-cols-3 gap-6 mt-10">
            {WHY_US.map(({ Icon, title, desc }) => (
              <div key={title} className="card">
                <div className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5 text-brand" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mobile common issues */}
      <section className="py-10 bg-gray-50 md:hidden">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold mb-6">{service.shortTitle} problems we fix most often</h2>
          <ul className="space-y-3">
            {service.commonIssues.map((issue) => (
              <li key={issue} className="flex items-center gap-2.5 text-gray-700">
                <CheckIcon className="w-4 h-4 text-brand flex-shrink-0" />
                {issue}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Typical costs — server-rendered so the figures are actually indexable */}
      <ServicePriceGuide service={service} />

      {/* Mail-in option for visitors outside the call-out area — workshop-job pages only */}
      {service.category === 'Consoles & Gaming' && <MailInCallout variant="console" />}
      {MAIL_IN_SPECIALIST_SLUGS.includes(service.slug) && <MailInCallout variant="specialist" />}

      {/* Symptom-level detail. Service pages only, deliberately: the same block on
          every combo page for a service would be identical copy across dozens of
          URLs, which is what put the combos in "crawled, not indexed" before. */}
      <ServiceCommonIssues service={service} />

      {/* Real jobs of this type. First-hand evidence for the service claim, and
          an inbound link the case study pages otherwise do not have. */}
      <RelatedRepairs
        caseStudies={getCaseStudiesForService(service.slug)}
        heading={`${service.title}: jobs we have done`}
        intro="Real repairs of this kind, with the fault, what we found, the parts fitted and the result."
      />

      {/* FAQ */}
      <section className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="section-heading text-center">{service.shortTitle} FAQs</h2>
          <div className="mt-8">
            <FAQAccordion items={faqs} />
          </div>
        </div>
      </section>
      <FAQSchema items={faqs} />

      {/* Related repair advice */}
      <RelatedAdvice
        posts={relatedPosts}
        intro={`Practical guides from our engineers covering ${serviceLower(service)}.`}
      />

      {/* Areas we cover for this service — links to dedicated town pages */}
      {townPages.length > 0 && (
        <section className="py-14 bg-white border-t border-gray-100">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h2 className="section-heading">{service.shortTitle} near you</h2>
            <p className="text-gray-500 mt-2 mb-8 max-w-2xl mx-auto">
              {slug === 'ps5-hdmi-port-repair-london'
                ? 'We are based in New Malden, KT3. We can collect your PS5 from your home across south-west London and Surrey and bring it back tested. You can also drop it off with us by appointment, or post it from anywhere in the UK. See our console repair page for your area:'
                : `We come to you across our core Surrey and south-west London catchment. See our dedicated ${serviceLower(service)} page for your area:`}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {townPages.map((t) => (
                <Link key={t.slug} href={`/${t.slug}`}
                  className="inline-flex items-center gap-1.5 bg-gray-50 border border-gray-200 hover:border-brand hover:text-brand text-gray-700 text-sm font-medium rounded-full px-4 py-2 transition-colors">
                  <MapPinIcon className="w-3.5 h-3.5 text-accent-300" /> {slug === 'ps5-hdmi-port-repair-london' ? 'Console Repair' : service.shortTitle} {t.townName}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Other services */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold mb-8 text-center">Other Services</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {otherServices.map((s) => (
              <Link href={`/${s.slug}`} key={s.slug} className="group relative rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="relative h-36">
                  <Image
                    src={s.image}
                    alt={s.shortTitle}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/80 to-brand-dark/20" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <div className="font-bold text-white text-sm group-hover:text-accent-200 transition-colors">{s.shortTitle}</div>
                  <div className="text-brand-200 text-xs mt-0.5 flex items-center gap-1">
                    See prices &amp; book <ArrowRightIcon className="w-3 h-3" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative bg-brand-dark text-white py-16 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src={service.image}
            alt={service.shortTitle}
            fill
            className="object-cover opacity-15"
            sizes="100vw"
            quality={45}
          />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-3">Book Your {service.shortTitle} Today</h2>
          <p className="text-brand-100 mb-6">Same-day visits across Greater London. No fix, no fee. No callout charge.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={PHONE_TEL} className="btn-accent text-base px-10 py-4 inline-flex items-center gap-2">
              <PhoneIcon className="w-4 h-4" /> Call {PHONE_DISPLAY}
            </a>
            <Link href="/quote" className="btn-ghost-white py-4 px-6 inline-flex items-center gap-2">
              Get a Quote &amp; Book <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

// ─── Location Page ───────────────────────────────────────────────────────────

function LocationPage({ locationSlug }: { locationSlug: string }) {
  const location = getLocation(locationSlug);
  if (!location) return null;

  const nearby = getNearbyLocations(locationSlug);
  const faqs = getLocationFaqs(location);
  // No single service to key off on a hub page, so rotate across the whole
  // archive — seeded by town, so all 86 hubs link to different posts.
  const townAdvice = getRotatedBlogPosts(locationSlug);
  // Core-catchment towns get dedicated service×location pages; surface them so
  // the hub links down to its spokes (empty for towns outside the catchment).
  const townServices = serviceLocationsForTown(locationSlug);

  return (
    <>
      <BreadcrumbSchema items={[
        { name: 'Home', url: 'https://www.werepairmac.co.uk' },
        { name: 'Areas We Cover', url: 'https://www.werepairmac.co.uk/areas-we-cover' },
        { name: location.name, url: `https://www.werepairmac.co.uk/mac-repair-${locationSlug}` },
      ]} />

      {/* Hero */}
      <section className="relative bg-brand-dark text-white py-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/mac-repair-location-hero-unsplash.jpg"
            alt={`Mac repair ${location.name}`}
            fill
            className="object-cover opacity-20"
            sizes="100vw"
            quality={45}
            priority
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 text-brand-100 text-xs font-medium px-3 py-1 rounded-full mb-4">
              <MapPinIcon className="w-3.5 h-3.5 text-accent-300" /> {location.name} &middot; {location.postcode} &middot; {location.borough}
            </span>
            <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-4">
              Mac, PC &amp; Laptop Repair<br />
              <span className="text-accent-300">{location.name}</span>
            </h1>
            <p className="text-brand-100 text-lg mb-6 leading-relaxed">
              Professional Mac, PC, laptop and gaming repair in {location.name} ({location.postcode}). Our engineers come directly to your home or office - same-day service with no callout charge.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href={PHONE_TEL} className="btn-accent py-4 px-8 text-base inline-flex items-center gap-2">
                <PhoneIcon className="w-4 h-4" /> Call {PHONE_DISPLAY}
              </a>
              <Link href="/quote" className="btn-ghost-white py-4 px-6 inline-flex items-center gap-2">
                Get a Quote &amp; Book <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
            <div className="flex flex-wrap gap-4 mt-6">
              {['No Fix, No Fee', 'No Callout Charge', 'Same-Day Visits', '90-Day Warranty'].map((badge) => (
                <span key={badge} className="inline-flex items-center gap-1.5 text-sm text-brand-100">
                  <CheckIcon className="w-4 h-4 text-accent-300 flex-shrink-0" /> {badge}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <TrustBadges />

      {/* Popular repairs — dedicated service pages for this town (core catchment) */}
      {townServices.length > 0 && (
        <section className="py-10 bg-white border-b border-gray-100">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h2 className="text-xl font-bold text-gray-900 mb-1">Popular repairs in {location.name}</h2>
            <p className="text-sm text-gray-500 mb-6">Dedicated {location.name} pages for our most-requested repairs.</p>
            <div className="flex flex-wrap justify-center gap-3">
              {townServices.map((s) => (
                <Link key={s.slug} href={`/${s.slug}`}
                  className="inline-flex items-center gap-1.5 bg-brand/5 border border-brand/20 hover:bg-brand hover:text-white text-brand text-sm font-semibold rounded-full px-4 py-2 transition-colors">
                  {s.label} in {location.name} <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Services in this area */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="section-heading text-center">Repair Services in {location.name}</h2>
          <p className="text-center text-gray-500 mb-10 max-w-2xl mx-auto">
            All our expertise, delivered to your door in {location.name}.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {services.map((s) => (
              <Link href={`/${s.slug}`} key={s.slug} className="group relative rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className="relative h-40">
                  <Image
                    src={s.image}
                    alt={s.shortTitle}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/85 to-brand-dark/10" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-3.5">
                  <h3 className="font-bold text-white text-sm group-hover:text-accent-200 transition-colors">{s.shortTitle}</h3>
                  <p className="text-brand-200 text-xs mt-0.5 flex items-center gap-1">
                    Book now <ArrowRightIcon className="w-3 h-3" />
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* About the area */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4">
          {/* Founder introduction */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-7 mb-10 flex flex-col sm:flex-row gap-6 items-start">
            <Image
              src="/images/kamran-founder.jpg"
              alt="Kamran, founder of We Repair Mac"
              width={112}
              height={140}
              className="rounded-xl object-cover w-28 h-auto flex-shrink-0 mx-auto sm:mx-0"
            />
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Meet Kamran — founder of We Repair Mac</h2>
              <p className="text-sm text-brand font-semibold mb-3">Founder · 14+ years of Mac, PC &amp; laptop repair experience</p>
              <div className="text-gray-600 leading-relaxed space-y-3">
                <p>
                  I founded We Repair Mac to give London a faster, more transparent alternative to the traditional repair shop. With over 14 years of experience across Mac, PC and laptop repair, I&apos;ve built a small team of experienced engineers who work the way I do: we come to you, quote before we start, and charge nothing if we can&apos;t fix the fault.
                </p>
                <p>
                  Every engineer who arrives at your door in {location.name} is personally vetted, and every repair is backed by our 90-day parts-and-labour warranty.
                </p>
              </div>
            </div>
          </div>

          <h2 className="text-2xl font-bold mb-4">Mac, PC &amp; Laptop Repair in {location.name} - What to Expect</h2>
          <div className="prose prose-gray max-w-none text-gray-600 leading-relaxed space-y-4">
            {location.localIntro && <p>{location.localIntro}</p>}
            {location.localRepairs && (
              <>
                <h3 className="text-lg font-bold text-gray-900 !mb-2">What we typically fix in {location.name}</h3>
                <p>{location.localRepairs}</p>
              </>
            )}
            {location.localLogistics && (
              <>
                <h3 className="text-lg font-bold text-gray-900 !mb-2">Getting to you in {location.name}</h3>
                <p>{location.localLogistics}</p>
              </>
            )}
            <p>
              We Repair Mac provides a <Link href="/mac-repair-home-visit-london" className="text-brand font-semibold hover:underline">fully mobile repair service</Link> across {location.description} in the {location.borough || 'London'} area ({location.postcode}). Rather than asking you to travel to a workshop, our engineer comes directly to your address - whether that is your home, your office, or another convenient location.
            </p>
            <p>
              Our {location.name} customers benefit from the same high standard of repair as our London-wide service: experienced technicians across Mac and PC, quality replacement parts, and a genuine No Fix, No Fee guarantee. Most screen replacements, battery swaps, upgrades and software repairs are completed within an hour on-site.
            </p>
            <p>
              For more complex repairs such as liquid damage, logic board issues, or advanced data recovery, we may need to bring the device to our workshop - but we will always discuss this with you and keep you updated throughout.
            </p>
          </div>
          <div className="mt-8">
            <LocationMap name={location.name} postcode={location.postcode} />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="section-heading text-center">Mac, PC &amp; Laptop Repair {location.name} - FAQs</h2>
          <div className="mt-8">
            <FAQAccordion items={faqs} />
          </div>
        </div>
      </section>
      <FAQSchema items={faqs} />

      {/* Jobs we actually did here. Placed above the advice block because a
          real repair in this town is stronger evidence than a general guide —
          and it is the route by which those pages get crawled at all. */}
      <RelatedRepairs
        caseStudies={getCaseStudiesForLocation(location.slug)}
        heading={`Repairs we have done in ${location.name}`}
        intro={`Real repairs for customers in ${location.name}, written up from the engineer's notes with our own photos.`}
      />

      {/* Repair advice — rotated per town so the archive gets linked evenly */}
      <RelatedAdvice
        posts={townAdvice}
        heading="Repair advice from our engineers"
        intro={`Guides written from the jobs we actually get called out to around ${location.name} and the rest of ${location.borough || 'London'}.`}
      />

      {/* Nearby areas we also cover */}
      {nearby.length > 0 && (
        <section className="py-12 bg-gray-50 border-t border-gray-100">
          <div className="max-w-4xl mx-auto px-4">
            <h2 className="text-2xl font-bold mb-2 text-center">Areas near {location.name} we also cover</h2>
            <p className="text-center text-gray-600 mb-8 max-w-2xl mx-auto">
              Our engineer travels across {location.borough || 'Greater London'} and beyond. If you are close to {location.name}, we can almost certainly come to you.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {nearby.map((n) => (
                <Link
                  key={n.slug}
                  href={`/mac-repair-${n.slug}`}
                  className="inline-flex items-center gap-1.5 bg-white border border-gray-200 hover:border-brand hover:text-brand text-gray-700 text-sm font-medium rounded-full px-4 py-2 transition-colors"
                >
                  <MapPinIcon className="w-3.5 h-3.5 text-accent-300" />
                  Mac Repair {n.name}
                </Link>
              ))}
            </div>
            <div className="text-center mt-6">
              <Link href="/areas-we-cover" className="text-sm font-semibold text-brand hover:underline">
                View all areas we cover →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="relative bg-brand-dark text-white py-16 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/laptop-repair-hero-unsplash.jpg"
            alt="Laptop repair"
            fill
            className="object-cover opacity-15"
            sizes="100vw"
            quality={45}
          />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-3">Book a Repair in {location.name}</h2>
          <p className="text-brand-100 mb-6">Same-day visits, no callout charge, no fix no fee.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={PHONE_TEL} className="btn-accent text-base px-10 py-4 inline-flex items-center gap-2">
              <PhoneIcon className="w-4 h-4" /> Call {PHONE_DISPLAY}
            </a>
            <Link href="/quote" className="btn-ghost-white py-4 px-6 inline-flex items-center gap-2">
              Get a Quote &amp; Book <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

// ─── Service × Location Page ─────────────────────────────────────────────────

function ServiceLocationPage({ sl }: { sl: ServiceLocation }) {
  const { family, service, location } = sl;
  const slug = `${family.base}-${location.slug}`;
  const intro = getServiceLocationIntro(sl);
  const faqs = getServiceLocationFaqs(sl);
  const headings = comboHeadings(sl);
  // This family's own posts first, rotated by town so the 29 pages in a family
  // do not all point at the same three articles.
  const comboAdvice = getRotatedBlogPosts(slug, [family.serviceSlug]);

  // Same-service pages in nearby core-catchment towns (spoke → spoke links).
  // Five to seven links depending on the town: the graph gives every town five
  // geographic neighbours, then adds a couple more where a town would otherwise
  // fall below the inbound floor. Rendering the full list is deliberate — see
  // nearbyCoreTowns.
  //
  // Filtered against RETIRED_COMBOS: the neighbour graph is built from towns, so
  // it happily produces a link to `${family.base}-${town}` for a combo that has
  // since been withdrawn — an internal link straight into a 301.
  const nearbySameService = nearbyCoreTowns(location.slug).filter(
    (l) => !RETIRED_COMBOS.has(`${family.base}-${l.slug}`),
  );

  // The three other service families in this same town (sibling cross-links).
  const siblingServices = serviceLocationsForTown(location.slug)
    .filter((s) => s.slug !== slug);

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${family.label} ${location.name}`,
    serviceType: service.shortTitle,
    description: `${family.label} in ${location.name}${location.postcode ? ` (${location.postcode})` : ''} — at your home or office, same-day, no callout charge.`,
    url: `https://www.werepairmac.co.uk/${slug}`,
    provider: { '@id': 'https://www.werepairmac.co.uk/#business' },
    areaServed: { '@type': 'City', name: location.name },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'GBP',
      price: '120',
      description: `From £${LABOUR_RATE} per hour labour plus parts. No fix, no fee.`,
    },
  };

  const WHY_US = [
    { Icon: TruckIcon, title: 'We Come to You', desc: `No shop drop-off. We travel to your home or office in ${location.name} at no extra charge.` },
    { Icon: BoltIcon, title: 'Same-Day Visits', desc: 'Most repairs done on-site within the hour. Book before 2pm and we aim to visit the same day.' },
    { Icon: ShieldCheckIcon, title: 'Genuine Parts & Warranty', desc: 'Quality replacement parts, backed by a 90-day parts and labour warranty.' },
    { Icon: CurrencyPoundIcon, title: 'No Fix, No Fee', desc: 'If we cannot fix it, you pay absolutely nothing — no diagnostic or callout fee.' },
  ];

  return (
    <>
      <BreadcrumbSchema items={[
        { name: 'Home', url: 'https://www.werepairmac.co.uk' },
        { name: 'Areas We Cover', url: 'https://www.werepairmac.co.uk/areas-we-cover' },
        { name: location.name, url: `https://www.werepairmac.co.uk/mac-repair-${location.slug}` },
        { name: `${family.label} ${location.name}`, url: `https://www.werepairmac.co.uk/${slug}` },
      ]} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />

      {/* Hero */}
      <section className="relative bg-brand-dark text-white py-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image src={service.image} alt={`${family.label} ${location.name}`} fill className="object-cover opacity-20"
            sizes="100vw" quality={45}
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 bg-accent-600 text-white text-xs font-semibold tracking-widest uppercase px-3 py-1 rounded-full mb-4">
              <MapPinIcon className="w-3.5 h-3.5" /> Mobile {family.label} · {location.name}
            </span>
            <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-4">
              {family.label} in <span className="text-accent-300">{location.name}</span>
            </h1>
            <div className="text-brand-100 text-lg mb-6 leading-relaxed space-y-3">
              {intro.map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={PHONE_TEL} className="btn-accent py-4 px-8 text-base inline-flex items-center gap-2">
                <PhoneIcon className="w-4 h-4" /> Call {PHONE_DISPLAY}
              </a>
              <Link href="/quote" className="btn-ghost-white py-4 px-6 inline-flex items-center gap-2">
                Get a Quote &amp; Book <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
            <div className="flex flex-wrap gap-4 mt-6">
              {['No Fix, No Fee', 'No Callout Charge', 'Same-Day Visits', '90-Day Warranty'].map((badge) => (
                <span key={badge} className="inline-flex items-center gap-1.5 text-sm text-brand-100">
                  <CheckIcon className="w-4 h-4 text-accent-300 flex-shrink-0" /> {badge}
                </span>
              ))}
            </div>
          </div>
          <div className="hidden md:block">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/15">
              <h2 className="font-bold text-lg mb-4 text-white">{headings.issues}</h2>
              <ul className="space-y-2.5">
                {service.commonIssues.map((issue) => (
                  <li key={issue} className="flex items-center gap-2.5 text-sm text-brand-100">
                    <CheckIcon className="w-4 h-4 text-accent-300 flex-shrink-0" />
                    {issue}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <TrustBadges />

      {/* What to expect — an extract from the parent service page, not the whole thing.
          Republishing the full block copied every word of the parent onto all of
          that family's town pages, so improving a service page automatically
          diluted it: adding four paragraphs to the console hub duplicated them 18
          times and dropped that page from above the uniqueness floor to 19.3%.
          The audit caught it. Two paragraphs give the town page enough context to
          stand up, and the link below sends readers to the full version. */}
      {service.whatToExpect && service.whatToExpect.length > 0 && (
        <section className="py-14 bg-white border-b border-gray-100">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="section-heading">{headings.whatToExpect}</h2>
            <div className="prose prose-gray max-w-none text-gray-600 leading-relaxed mt-6 space-y-4">
              {service.whatToExpect.slice(0, 2).map((para, i) => <p key={i}>{para}</p>)}
            </div>
            <div className="mt-8 rounded-2xl border border-gray-200 bg-gray-50 p-5">
              <p className="text-sm text-gray-600">
                This is our dedicated {family.labelLower} page for {location.name}. For the full picture of everything we repair here, see our{' '}
                <Link href={`/mac-repair-${location.slug}`} className="text-brand font-semibold hover:underline">{location.name} repair page</Link>, or our London-wide{' '}
                <Link href={`/${service.slug}`} className="text-brand font-semibold hover:underline">{service.shortTitle} service</Link>.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Local repair character — the town's own hand-written copy, framed by this
          service. Real per-town content that isn't on the London service page. */}
      {location.localRepairs && (
        <section className="py-14 bg-gray-50 border-b border-gray-100">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="section-heading">{headings.calledOutFor}</h2>
            <div className="prose prose-gray max-w-none text-gray-600 leading-relaxed mt-6 space-y-4">
              <p>{getServiceLocationFocus(sl)}</p>
              <p>{location.localRepairs}</p>
            </div>
          </div>
        </section>
      )}

      {/* Pricing */}
      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="section-heading">What {family.labelLower} costs in {location.name}</h2>
            <p className="text-gray-500 mt-2">Agreed upfront before we touch your device. No surprises.</p>
          </div>
          <div className="bg-gray-50 rounded-2xl border border-gray-200 p-8">
            <div className="grid md:grid-cols-3 gap-6 items-center text-center">
              <div>
                <div className="text-4xl font-extrabold text-brand">£{LABOUR_RATE}</div>
                <div className="text-sm font-semibold text-gray-700 mt-1">per hour labour</div>
                <div className="text-xs text-gray-500 mt-1">minimum 1 hour · no hidden extras</div>
              </div>
              <div className="text-3xl text-gray-300 font-light text-center hidden md:block">+</div>
              <div>
                <div className="text-4xl font-extrabold text-brand">Parts</div>
                <div className="text-sm font-semibold text-gray-700 mt-1">quoted separately</div>
                <div className="text-xs text-gray-500 mt-1">agreed before any work starts</div>
              </div>
            </div>
            <div className="border-t border-gray-200 mt-6 pt-6 grid sm:grid-cols-3 gap-4 text-center">
              {[
                { label: 'No fix → you pay £0', sub: 'No diagnostic fee, no callout charge if we cannot repair' },
                { label: 'No callout charge', sub: `We travel to you in ${location.name} at no extra cost` },
                { label: '90-day warranty', sub: 'Parts and labour covered if the same fault returns' },
              ].map(({ label, sub }) => (
                <div key={label}>
                  <div className="font-bold text-gray-900 text-sm">{label}</div>
                  <div className="text-xs text-gray-500 mt-0.5 leading-relaxed">{sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Getting to you in this town — genuinely location-specific copy */}
      {location.localLogistics && (
        <section className="py-12 bg-gray-50 border-t border-gray-100">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-2xl font-bold mb-4">Getting to you in {location.name}</h2>
            <div className="prose prose-gray max-w-none text-gray-600 leading-relaxed space-y-4">
              <p>{location.localLogistics}</p>
            </div>
            <div className="mt-8">
              <LocationMap name={location.name} postcode={location.postcode} />
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="py-16 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="section-heading text-center">Why {location.name} chooses We Repair Mac</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
            {WHY_US.map(({ Icon, title, desc }) => (
              <div key={title} className="card">
                <div className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5 text-brand" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="section-heading text-center">{family.label} {location.name} — FAQs</h2>
          <div className="mt-8">
            <FAQAccordion items={faqs} />
          </div>
        </div>
      </section>
      <FAQSchema items={faqs} />

      {/* A real job in this town — the one thing a combo page can carry that
          none of its siblings share. */}
      <RelatedRepairs
        caseStudies={getCaseStudiesForLocation(location.slug)}
        heading={`Repairs we have done in ${location.name}`}
        intro={`Real repairs for customers in ${location.name}, with our own photos.`}
      />

      {/* Repair advice — this family's posts first, rotated by town */}
      <RelatedAdvice
        posts={comboAdvice}
        heading={`${family.label} advice`}
        intro={`Written by the engineers who do this work — the faults behind most ${family.labelLower} call-outs, and what you can check before we arrive.`}
      />

      {/* Cross-links: other repairs in this town + this repair in nearby towns */}
      <section className="py-12 bg-white border-t border-gray-100">
        <div className="max-w-4xl mx-auto px-4 grid md:grid-cols-2 gap-10">
          {siblingServices.length > 0 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Other repairs in {location.name}</h2>
              <div className="flex flex-wrap gap-3">
                {siblingServices.map((s) => (
                  <Link key={s.slug} href={`/${s.slug}`}
                    className="inline-flex items-center gap-1.5 bg-white border border-gray-200 hover:border-brand hover:text-brand text-gray-700 text-sm font-medium rounded-full px-4 py-2 transition-colors">
                    {s.label} <ArrowRightIcon className="w-3.5 h-3.5" />
                  </Link>
                ))}
              </div>
            </div>
          )}
          {nearbySameService.length > 0 && (
            <div>
              <h2 className="text-xl font-bold mb-4">{family.label} in nearby areas</h2>
              <div className="flex flex-wrap gap-3">
                {nearbySameService.map((l) => (
                  <Link key={l.slug} href={`/${family.base}-${l.slug}`}
                    className="inline-flex items-center gap-1.5 bg-white border border-gray-200 hover:border-brand hover:text-brand text-gray-700 text-sm font-medium rounded-full px-4 py-2 transition-colors">
                    <MapPinIcon className="w-3.5 h-3.5 text-accent-300" /> {l.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="relative bg-brand-dark text-white py-16 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image src={service.image} alt={`${family.label} ${location.name}`} fill className="object-cover opacity-15"
            sizes="100vw" quality={45}
          />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-3">Book {family.label} in {location.name}</h2>
          <p className="text-brand-100 mb-6">Same-day visits, no callout charge, no fix no fee.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={PHONE_TEL} className="btn-accent text-base px-10 py-4 inline-flex items-center gap-2">
              <PhoneIcon className="w-4 h-4" /> Call {PHONE_DISPLAY}
            </a>
            <Link href="/quote" className="btn-ghost-white py-4 px-6 inline-flex items-center gap-2">
              Get a Quote &amp; Book <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

// ─── Page Router ─────────────────────────────────────────────────────────────

export default async function SlugPage({ params }: PageProps) {
  const { slug } = await params;

  // Check service (exact match first, so real service slugs never fall through
  // to the combo resolver).
  const service = getService(slug);
  if (service) {
    // Screens are sold by model and screen type, so this page has its own layout.
    if (slug === 'macbook-screen-repair-london') return <ScreenRepairPage service={service} />;
    return <ServicePage slug={slug} />;
  }

  // Check location hub
  const locationSlug = slug.replace(/^mac-repair-/, '');
  if (getLocation(locationSlug)) {
    return <LocationPage locationSlug={locationSlug} />;
  }

  // Check service × location combo
  const sl = getServiceLocation(slug);
  if (sl) {
    return <ServiceLocationPage sl={sl} />;
  }

  notFound();
}
