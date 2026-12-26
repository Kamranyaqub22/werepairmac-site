import Image from 'next/image';
import Link from 'next/link';
import BreadcrumbSchema from '@/components/BreadcrumbSchema';
import FAQAccordion from '@/components/FAQAccordion';
import FAQSchema from '@/components/FAQSchema';
import RelatedAdvice from '@/components/RelatedAdvice';
import RelatedRepairs from '@/components/RelatedRepairs';
import ScreenPricePicker from './ScreenPricePicker';
import ScreenPriceTables from './ScreenPriceTables';
import { Button, Card, ClosingCTA, IconBadge, Section, SectionHeader } from '@/components/ui';
import {
  ArrowRightIcon, CheckIcon, ClockIcon, CurrencyPoundIcon, PhoneIcon, ShieldCheckIcon, TruckIcon, WhatsAppIcon,
} from '@/components/Icons';
import { getBlogPostsForServices } from '@/lib/blog';
import { getCaseStudiesForService } from '@/lib/caseStudies';
import { PHONE_DISPLAY, PHONE_TEL, whatsappLink } from '@/lib/contact';
import {
  ASK, RANGE_NAME, SCREEN_DISCOUNT, SCREEN_MODELS, SCREEN_TYPES, discounted, type MacRange,
} from '@/lib/screenPrices';
import { services, type Service } from '@/lib/services';

/**
 * /macbook-screen-repair-london. The one service page with its own layout,
 * because it sells by model and screen type. Prices: lib/screenPrices.ts.
 * FAQs and metadata: lib/services.ts. Rendered by app/[slug]/page.tsx.
 */

const SCREEN_CHOICES = [
  {
    name: 'Premium',
    body: 'A higher-grade replacement chosen to match the original closely for brightness, colour and sharpness. Suits everyday work and study.',
    note: 'it is not made or supplied by Apple, and True Tone may not work on some models.',
  },
  {
    name: 'Original Apple',
    body: 'A genuine Apple display. The best match for photo, video and design work, or if you want to keep the MacBook all original.',
    note: 'it costs more and is ordered for your exact model and colour, so it can take a little longer.',
  },
];

const MODEL_NUMBER_GUIDES = [
  {
    title: 'Newer MacBooks',
    image: '/images/find-macbook-model-number-trackpad-side.svg',
    alt: 'Underside of a newer MacBook. The model number, such as A2681, is in the small print on the trackpad side.',
    body: '14 and 16-inch Pro, and M2 Air or newer. Turn the MacBook over. In the small print on the trackpad side, opposite the hinge, look for the letter A followed by four digits, such as A2681.',
  },
  {
    title: 'Older MacBooks',
    image: '/images/find-macbook-model-number.svg',
    alt: 'Underside of an older MacBook. The model number, such as A2337, is in the small print near the hinge.',
    body: 'All Intel models, the M1 Air and every 13-inch Pro. Turn the MacBook over. In the small print near the hinge, look for the letter A followed by four digits, such as A2337.',
  },
  {
    title: 'iMac',
    image: '/images/find-imac-model-number.svg',
    alt: 'An iMac on its stand. The model number, such as A2438, is in the small print under the foot of the stand.',
    body: <>
      Unplug it and lay it screen-down on a soft towel. The number is in the small print under the foot of the stand,
      such as A2438. iMac screens are priced separately: see{' '}
      <Link href="/imac-repair-london" className="text-brand font-semibold underline hover:no-underline">iMac repair</Link>.
    </>,
  },
];

const STEPS = [
  { title: 'Tell us the model and screen type.', body: 'We reply with a guide price and a visit time.' },
  { title: 'We test it at your door.', body: 'Flicker or lines can be the display cable, not the screen.' },
  { title: 'You approve the price.', body: 'We only order a part once you say yes, and confirm any second visit first.' },
  { title: 'We fit and check it.', body: 'Brightness, colour, camera and hinge are tested with you there.' },
];

const WHY_US = [
  { Icon: TruckIcon, title: 'We come to you', body: 'Your home or office, anywhere in Greater London.' },
  { Icon: ShieldCheckIcon, title: 'Quality Parts & Warranty', body: 'Premium or original Apple screens, with 90 days on parts and labour.' },
  { Icon: CurrencyPoundIcon, title: 'Fixed price quotes', body: 'You agree the exact price before we order or open anything.' },
  { Icon: ClockIcon, title: 'No fix, no fee', body: 'If we cannot fix it, you pay nothing.' },
];

// Without JavaScript: show both tables and every FAQ answer, hide the switches.
const NO_JS_CSS = '#screen-repair [hidden]{display:block!important}#screen-repair [data-needs-js]{display:none!important}';

function serviceSchema(service: Service) {
  const url = `https://www.werepairmac.co.uk/${service.slug}`;
  const offers = (Object.keys(SCREEN_MODELS) as MacRange[]).flatMap((range) =>
    SCREEN_MODELS[range].flatMap((m) =>
      SCREEN_TYPES.flatMap((t) => {
        const full = m[t.id];
        // "Ask us" models have no visible price, so they get no offer.
        if (full === ASK) return [];
        return [{
          '@type': 'Offer',
          name: `${RANGE_NAME[range]} ${m.model} (${m.aNumber}) – ${t.name} screen, fitted`,
          price: discounted(full),
          priceCurrency: 'GBP',
          url: `${url}#prices`,
        }];
      }),
    ),
  );
  const prices = offers.map((o) => o.price);
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    serviceType: service.shortTitle,
    description: service.metaDescription,
    url,
    provider: { '@id': 'https://www.werepairmac.co.uk/#business' },
    areaServed: { '@type': 'City', name: 'London' },
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'GBP',
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: offers.length,
      offers,
    },
  };
}

export default function ScreenRepairPage({ service }: { service: Service }) {
  const faqs = service.faqs ?? [];
  const related = service.relatedServiceSlugs ?? [];
  const relatedPosts = getBlogPostsForServices([service.slug, ...related], 3);

  // The pages this one has always linked to: its related repairs, then the first
  // four others in the same category.
  const others = services.filter((s) => s.slug !== service.slug);
  const linkedServices = [
    ...others.filter((s) => related.includes(s.slug)),
    ...others.filter((s) => s.category === service.category).slice(0, 4),
  ].filter((s, i, all) => all.indexOf(s) === i);
  const links = [
    ...linkedServices.map((s) => ({ href: `/${s.slug}`, label: s.shortTitle })),
    { href: '/repair-costs-london', label: 'Other repair costs' },
    { href: '/common-computer-problems-london', label: 'Common computer problems' },
  ];

  return (
    <div id="screen-repair">
      <noscript><style dangerouslySetInnerHTML={{ __html: NO_JS_CSS }} /></noscript>
      <BreadcrumbSchema items={[
        { name: 'Home', url: 'https://www.werepairmac.co.uk' },
        { name: service.shortTitle, url: `https://www.werepairmac.co.uk/${service.slug}` },
      ]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema(service)) }} />

      {/* 1. Intro */}
      <section className="relative bg-brand-dark text-white py-12 md:py-16 overflow-hidden">
        <div className="absolute inset-0">
          <Image src={service.image} alt="" fill priority className="object-cover opacity-20" sizes="100vw" quality={45} />
        </div>
        <div className="relative z-raised max-w-page mx-auto px-4 sm:px-6">
          <div className="max-w-reading">
            <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-4">MacBook screen replacement in London</h1>
            <p className="text-brand-100 text-lg mb-6 leading-relaxed">{service.longDescription}</p>
            <div className="flex flex-wrap gap-3">
              <Button variant="accent" size="lg" href="#price-picker">Get a price for my MacBook</Button>
              <Button variant="ghost-white" size="lg" href={PHONE_TEL}>
                <PhoneIcon className="w-4 h-4" /> Call {PHONE_DISPLAY}
              </Button>
            </div>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 mt-6 text-sm text-brand-100">
              {['No fix, no fee.', 'Free callout.', '90-day parts and labour warranty.'].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5">
                  <CheckIcon className="w-4 h-4 text-accent-300 flex-shrink-0" /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 2. Price picker */}
      <Section id="price-picker" tone="tint" size="compact" className="scroll-mt-16 lg:scroll-mt-24">
        <ScreenPricePicker />
      </Section>

      {/* 3. Full price table */}
      <Section id="prices" container="content" className="scroll-mt-16 lg:scroll-mt-24">
        <SectionHeader
          title="All MacBook screen prices"
          intro={<>
            Guide prices, including fitting. Not sure which model you have?{' '}
            <a href="#model-number" className="text-brand font-semibold underline hover:no-underline">Find your model number</a>.
          </>}
        />
        <ScreenPriceTables />
        <p className="mt-4 text-gray-600">
          “Ask us” means we check stock and price for you first, then take £{SCREEN_DISCOUNT} off.
        </p>
      </Section>

      {/* 4. Premium or original Apple? */}
      <Section tone="muted" container="content">
        <SectionHeader
          title="Premium or original Apple?"
          intro="You choose, and we write the type of screen on your quote and invoice so you know exactly what was fitted."
        />
        <div className="grid md:grid-cols-2 gap-4 md:gap-6">
          {SCREEN_CHOICES.map((c) => (
            <Card key={c.name}>
              <h3 className="text-xl font-bold text-gray-900">{c.name}</h3>
              <p className="mt-2 text-gray-700 leading-relaxed">{c.body}</p>
              <p className="mt-3 text-gray-700 leading-relaxed"><strong className="text-gray-900">Good to know:</strong> {c.note}</p>
            </Card>
          ))}
        </div>
      </Section>

      {/* 5. Find your model number */}
      <Section id="model-number" container="content" className="scroll-mt-16 lg:scroll-mt-24">
        <SectionHeader title="Find your model number" className="mb-4" />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-6">
          {MODEL_NUMBER_GUIDES.map((g) => (
            <Card key={g.title}>
              <Image src={g.image} alt={g.alt} width={640} height={400} className="w-full h-auto rounded-card" />
              <h3 className="mt-4 text-xl font-bold text-gray-900">{g.title}</h3>
              <p className="mt-2 text-gray-700 leading-relaxed">{g.body}</p>
            </Card>
          ))}
        </div>
        <div className="max-w-reading space-y-4 text-gray-700 leading-relaxed">
          <p>If the screen still works, open the Apple menu and choose About This Mac to see the model name and year.</p>
          <p>Can’t read it? Send us a photo of the underside on WhatsApp and we’ll identify it.</p>
        </div>
        <Button
          variant="whatsapp"
          className="mt-6"
          href={whatsappLink('Hi, can you identify my Mac? Here is a photo of the underside.')}
        >
          <WhatsAppIcon className="w-5 h-5 flex-shrink-0" /> Send a photo on WhatsApp
        </Button>
      </Section>

      {/* 6. How the repair works, with the 2016–2017 cable advice */}
      <Section tone="muted" container="content">
        <SectionHeader title="How the repair works" />
        <ol className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <IconBadge tone="solid"><span className="font-bold">{i + 1}</span></IconBadge>
              <div>
                <h3 className="text-base font-semibold text-gray-900">{s.title}</h3>
                <p className="mt-1 text-gray-700 leading-relaxed">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-8 rounded-panel bg-brand-50 border border-brand-100 p-6">
          <h3 className="text-lg font-bold text-gray-900">2016 or 2017 MacBook Pro? It may only be the cable</h3>
          <p className="mt-2 text-gray-700 leading-relaxed">
            On the 2016 and 2017 MacBook Pro, the display cable is routed over the hinge and wears through with opening
            and closing. The symptom is a “stage light” effect along the bottom of the screen, uneven backlighting, or a
            display that cuts out entirely once the lid passes a certain angle. It is the cable, not the panel, and it is
            a far cheaper repair than a full assembly.
          </p>
        </div>
      </Section>

      {/* 7. Common questions */}
      <Section container="reading">
        <SectionHeader title="Common questions" />
        <FAQAccordion items={faqs} />
      </Section>
      <FAQSchema items={faqs} />

      {/* Existing content kept from the old page */}
      <Section tone="muted" size="compact">
        <SectionHeader title="Why choose We Repair Mac?" className="mb-6" />
        <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {WHY_US.map(({ Icon, title, body }) => (
            <li key={title} className="flex gap-3">
              <IconBadge className="bg-white"><Icon className="w-5 h-5" /></IconBadge>
              <div>
                <h3 className="text-base font-semibold text-gray-900">{title}</h3>
                <p className="mt-1 text-sm text-gray-600 leading-relaxed">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <RelatedRepairs
        caseStudies={getCaseStudiesForService(service.slug)}
        heading={`${service.title}: jobs we have done`}
        intro="Real repairs of this kind, with the fault, what we found, the parts fitted and the result."
      />
      <RelatedAdvice posts={relatedPosts} intro="Practical guides from our engineers covering screen replacement." />

      <Section tone="muted" size="compact">
        <SectionHeader title="Related repairs" className="mb-6" />
        <ul className="flex flex-wrap gap-3">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="inline-flex items-center gap-1.5 bg-white border border-gray-200 hover:border-brand hover:text-brand text-gray-700 text-sm font-medium rounded-full px-4 py-2.5 transition-colors"
              >
                {l.label} <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* 8. Final call to action */}
      <ClosingCTA
        title="Ready to get your screen fixed?"
        body="Tell us your model and we’ll confirm the price and a visit time. No fix, no fee."
        whatsapp={whatsappLink('Hi, I would like a price for a MacBook screen replacement.')}
        secondary={{ href: '/quote', label: 'Get a quote' }}
      />
    </div>
  );
}
