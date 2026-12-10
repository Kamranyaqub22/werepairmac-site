import type { Metadata } from 'next';
import FAQAccordion from '@/components/FAQAccordion';
import { LABOUR_RATE } from '@/lib/quotes';
import { EMAIL_HREF, PHONE_DISPLAY, PHONE_TEL } from '@/lib/contact';

export const metadata: Metadata = {
  title: 'FAQs | Mac & Laptop Repair London',
  description:
    'Common questions about our London Mac and laptop repair service: costs, same-day visits, warranties and our No Fix, No Fee policy.',
  alternates: { canonical: 'https://www.werepairmac.co.uk/faqs' },
};

const faqCategories = [
  {
    category: 'General Service',
    faqs: [
      {
        q: 'Do you come to my home or office?',
        a: 'Yes - we are fully mobile. Our engineers visit you at your home, office, or any other convenient location across Greater London. There is no callout charge for this service.',
      },
      {
        q: 'What areas do you cover?',
        a: 'We cover all of Greater London and parts of Surrey. We are based in New Malden, KT3, and travel to all London boroughs including Kingston, Wimbledon, Croydon, Chelsea, Clapham, Brixton, Greenwich and everywhere in between.',
      },
      {
        q: 'How quickly can you come?',
        a: 'We offer same-day callouts when you book before 2pm. Evening and weekend appointments are also available. In many cases we can arrive within 2–4 hours of your call.',
      },
      {
        q: 'What are your working hours?',
        a: 'We are available 24 hours a day, 7 days a week. You can call or book at any time — we work around your schedule, whenever you need us.',
      },
    ],
  },
  {
    category: 'Trust & Guarantees',
    faqs: [
      {
        q: 'Is We Repair Mac a genuine, established business?',
        a: 'Yes. We Repair Mac is a real, established repair service that has operated across Greater London since 2015. We are based in New Malden, KT3, our engineers are Apple-experienced technicians, and you can find and review us on our Google Business listing. We are not to be confused with similarly named repair firms — our only website is werepairmac.co.uk.',
      },
      {
        q: 'How do I know I can trust an engineer in my home?',
        a: 'We understand you are handing a £1,000+ device to someone in your own home, and we take that seriously. Founder Kamran and our engineers come to you in person, explain exactly what is wrong in plain English, and carry out the repair in front of you wherever possible. You only pay once the repair is complete and you are happy with the result.',
      },
      {
        q: 'What protection do I have if the repair goes wrong?',
        a: 'Every repair is backed by a 90-day parts and labour warranty. If the same fault returns within 90 days, we fix it again at no charge. And because we work on a No Fix, No Fee basis, you pay absolutely nothing if we cannot repair your device — no diagnostic fee, no callout charge.',
      },
      {
        q: 'Are your engineers qualified to work on Apple and other devices?',
        a: 'Yes. Our engineers are Apple-experienced technicians with many years of hands-on repair work — our founder alone has over 14 years of experience. We repair every MacBook, iMac and Mac Mini model, Windows laptops and PCs, gaming rigs and games consoles, and have handled every common fault from liquid-damaged logic boards to failed SSDs.',
      },
    ],
  },
  {
    category: 'Pricing & Payment',
    faqs: [
      {
        q: 'What does "No Fix, No Fee" mean?',
        a: 'If we cannot repair your device, you pay absolutely nothing - no diagnostic fee, no callout charge, nothing at all. You only pay once the repair is complete and you are satisfied.',
      },
      {
        q: 'Is there a callout charge?',
        a: 'No. We never charge a callout or travel fee. You only pay for the repair itself.',
      },
      {
        q: 'How much does a repair cost?',
        a: `Our labour rate is £${LABOUR_RATE} per hour (minimum 1 hour), plus the cost of any parts required. We always give you a clear quote covering both labour and parts before we start — no surprises and no hidden fees. For simple software jobs with no parts needed, you just pay the hourly labour charge.`,
      },
      {
        q: 'What payment methods do you accept?',
        a: 'We accept cash, bank transfer and major debit/credit cards. Our engineers carry a card reader, so contactless, Apple Pay and Google Pay all work on the doorstep — you do not need to have cash ready. Payment is only due on completion of the repair.',
      },
    ],
  },
  {
    category: 'Mac & Laptop Repairs',
    faqs: [
      {
        q: 'Do you repair all MacBook models?',
        a: 'Yes. We repair all MacBook Pro and MacBook Air models, including M1, M2 and M3 chip variants, as well as older Intel models. We also repair iMac, Mac Mini, and Mac Studio.',
      },
      {
        q: 'Can you repair a MacBook with water damage?',
        a: 'Yes - but act fast. Do not turn it on after a liquid spill. Call us immediately. The sooner we assess it, the better the chance of a full recovery. We handle water and liquid damage repair as an emergency same-day service.',
      },
      {
        q: 'Can you recover data from a dead hard drive?',
        a: 'In most cases, yes. We recover data from failed hard drives, SSDs, corrupted partitions, accidentally formatted drives and more. We handle Mac APFS and Windows NTFS drives.',
      },
      {
        q: 'Do you repair gaming PCs and laptops?',
        a: 'Yes. We repair gaming desktops and laptops from all brands including Alienware, ASUS ROG, Razer, MSI and custom-built systems. We fix GPU faults, PSU failures, overheating, and Windows gaming issues.',
      },
    ],
  },
  {
    category: 'Warranty & After-Care',
    faqs: [
      {
        q: 'Do repairs come with a warranty?',
        a: 'Yes. All repairs carry a 90-day parts and labour warranty. If the same fault recurs within 90 days of the repair, we fix it at no extra charge.',
      },
      {
        q: 'What if I have a question after my repair?',
        a: 'Simply call or email us. We are available 7 days a week to answer any question after your repair. We consider our job done only when you are fully satisfied.',
      },
    ],
  },
];

// FAQ Schema
function FAQPageSchema() {
  const allFaqs = faqCategories.flatMap((c) => c.faqs);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: allFaqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export default function FAQPage() {
  return (
    <>
      <FAQPageSchema />

      {/* Hero */}
      <section className="bg-brand-dark text-white py-14">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-4">Frequently Asked Questions</h1>
          <p className="text-brand-100 text-lg">
            Everything you need to know about our Mac and laptop repair service across London.
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 space-y-12">
          {faqCategories.map((cat) => (
            <div key={cat.category}>
              <h2 className="text-xl font-bold text-gray-900 mb-5 flex items-center gap-2">
                <span className="w-1 h-6 bg-brand rounded-full inline-block" />
                {cat.category}
              </h2>
              <FAQAccordion items={cat.faqs} />
            </div>
          ))}
        </div>
      </section>

      <section className="bg-brand text-white py-12 text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-2xl font-bold mb-3">Still have a question?</h2>
          <p className="text-brand-100 mb-6">Call or email - we usually respond within 30 minutes.</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <a href={PHONE_TEL} className="btn-accent py-3 px-8">📞 {PHONE_DISPLAY}</a>
            <a href={EMAIL_HREF} className="btn-outline border-white text-white hover:bg-white hover:text-brand py-3 px-6">
              ✉️ Email Us
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
