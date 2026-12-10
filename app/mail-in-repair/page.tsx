import type { Metadata } from 'next';
import Link from 'next/link';
import FAQAccordion from '@/components/FAQAccordion';
import FAQSchema from '@/components/FAQSchema';
import BreadcrumbSchema from '@/components/BreadcrumbSchema';
import ContactForm from '@/components/ContactForm';
import {
  MAIL_IN_WHATSAPP,
  mailInConsoles,
  mailInOtherRepairs,
  mailInSteps,
  mailInPacking,
} from '@/lib/mailIn';
import { CheckIcon, PhoneIcon, ShieldCheckIcon, TruckIcon, WrenchIcon, ArrowRightIcon } from '@/components/Icons';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/contact';

const URL = 'https://www.werepairmac.co.uk/mail-in-repair';

export const metadata: Metadata = {
  // The root layout appends " | We Repair Mac" via `title.template`, so the
  // brand is not repeated here. Base kept ≤44 chars so the full title fits 60.
  title: 'Mail-In PS5 & Xbox HDMI Port Repair UK',
  description: 'Outside London? Post your PS5 or Xbox to us for an HDMI port repair. MacBook board, liquid damage and data recovery by post too, with a 90-day warranty.',
  alternates: { canonical: URL },
  openGraph: {
    title: 'Mail-In PS5 & Xbox HDMI Port Repair UK | We Repair Mac',
    description: 'Post your console to us for an HDMI port repair, returned insured with a 90-day warranty.',
    url: URL,
  },
};

const faqs = [
  {
    q: 'How much does a mail-in repair cost?',
    a: 'Message us with your console and the fault first, and we confirm the cost before you post anything, so there are no surprises. You pay for posting the console to us, and return postage by insured Special Delivery is added to your invoice at cost.',
  },
  {
    q: 'What does an HDMI port repair include?',
    a: 'A new HDMI port fitted and tested on a real display, plus our 90-day warranty on the repair.',
  },
  {
    q: 'Why post it rather than book a visit?',
    a: 'An HDMI port is a workshop job either way, so posting the console saves waiting for a collection and a return trip. For anyone outside our call-out area, it is the quickest way to get it fixed.',
  },
  {
    q: 'What if the damage is worse than the port?',
    a: 'Sometimes a forced cable also damages the chip behind the port or the board tracks. If we find that, we stop and call you with a quote before doing anything else. If you decide not to go ahead, there is no repair charge and we post it back.',
  },
  {
    q: 'What if you cannot fix it?',
    a: 'No fix, no fee: you pay nothing for the repair. The only cost is return postage to send the console back to you.',
  },
  {
    q: 'How long does it take?',
    a: 'Most HDMI port repairs are done within a couple of working days of the console reaching us. We message you when it arrives and again when it is on its way back.',
  },
  {
    q: 'Is my console insured while it is with you?',
    a: 'We photograph every parcel when it arrives and before it leaves, and send it back by tracked and insured Royal Mail Special Delivery. On the way to us, use a tracked and insured service and keep your proof of postage.',
  },
  {
    q: 'Can I post a MacBook?',
    a: 'Yes, for logic board faults, liquid damage and data recovery. We inspect it when it arrives and quote before any work. Please back up anything you can first, and tell us the device value so we can return it with the right level of insurance.',
  },
  {
    q: 'I live in London. Can I still post it?',
    a: 'Yes. If you cannot be home for a collection, posting works anywhere in the UK. For everything else in London, we still come to you.',
  },
];

export default function MailInRepairPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: 'https://www.werepairmac.co.uk' },
          { name: 'Mail-In Repair', url: URL },
        ]}
      />

      {/* Hero */}
      <section className="bg-brand-dark text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <span className="inline-block bg-accent-600 text-white text-xs font-semibold tracking-widest uppercase px-3 py-1 rounded-full mb-4">
            Mail-In Repair · UK-Wide
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold mb-4 leading-tight">
            Outside our area? Post it to us.
          </h1>
          <p className="text-brand-100 text-lg mb-6 max-w-2xl mx-auto leading-relaxed">
            PS5 and Xbox HDMI port repairs from anywhere in the UK, with the cost confirmed before you post anything. MacBook logic board, liquid damage and data recovery repairs too, quoted after inspection. Everything comes back insured with a 90-day warranty.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href="#mail-in-form" className="btn-accent py-3.5 px-8 text-base inline-flex items-center gap-2">
              Start a mail-in repair <ArrowRightIcon className="w-4 h-4" />
            </a>
            <a href={PHONE_TEL} className="btn-ghost-white py-3.5 px-6 text-base inline-flex items-center gap-2">
              <PhoneIcon className="w-4 h-4" /> {PHONE_DISPLAY}
            </a>
            <a href={MAIL_IN_WHATSAPP} target="_blank" rel="noopener noreferrer" className="btn-ghost-white py-3.5 px-6 text-base">
              Start on WhatsApp <ArrowRightIcon className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* What the HDMI repair includes (no price published: confirmed per job) */}
      <section className="py-14 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-8 text-center">
            <div className="text-sm text-gray-500 uppercase tracking-wider font-semibold mb-1">Mail-in HDMI port repair</div>
            <div className="text-2xl md:text-3xl font-extrabold text-brand mb-2">Cost confirmed before you post</div>
            <p className="text-base text-gray-600 max-w-md mx-auto mb-6">
              Message us with your console and the fault and we confirm the cost up front. Damage beyond the port is quoted before any work. No fix, no fee.
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-600">
              <span className="inline-flex items-center gap-1.5"><WrenchIcon className="w-4 h-4 text-brand" /> Tested on a real display</span>
              <span className="inline-flex items-center gap-1.5"><TruckIcon className="w-4 h-4 text-brand" /> Returned by insured Special Delivery</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheckIcon className="w-4 h-4 text-brand" /> 90-day warranty</span>
            </div>
          </div>

          <div className="mt-10">
            <h2 className="section-heading text-center">Consoles we repair by post</h2>
            <div className="grid sm:grid-cols-3 gap-3 mt-6">
              {mailInConsoles.map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                  <CheckIcon className="w-4 h-4 text-brand flex-shrink-0" />
                  <span className="text-sm font-medium text-gray-800">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-gray-50 border-t border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="section-heading text-center">How mail-in works</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-10">
            {mailInSteps.map((step, i) => (
              <div key={step.title} className="card">
                <div className="w-8 h-8 rounded-full bg-brand text-white flex items-center justify-center font-bold text-sm mb-3">
                  {i + 1}
                </div>
                <h3 className="font-bold text-gray-900 mb-1.5">{step.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Packing */}
      <section className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="section-heading">How to pack your device</h2>
          <p className="text-gray-500 mt-2">Most transit damage comes from loose packing. Five minutes here protects your device.</p>
          <ul className="mt-6 space-y-3">
            {mailInPacking.map((tip) => (
              <li key={tip} className="flex items-start gap-3 text-gray-700">
                <CheckIcon className="w-4 h-4 text-brand flex-shrink-0 mt-1" />
                <span className="leading-relaxed">{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Other mail-in repairs */}
      <section className="py-16 bg-gray-50 border-t border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="section-heading">Mac and other workshop repairs by post</h2>
            <p className="text-gray-500 mt-2 max-w-xl mx-auto">
              Specialist repairs we also take by post. We inspect the device when it arrives and quote before any work starts. If you decide not to go ahead, we post it back.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {mailInOtherRepairs.map((r) => (
              <div key={r.title} className="card">
                <h3 className="font-bold text-gray-900 mb-1.5">{r.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{r.desc}</p>
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-gray-500 mt-6">
            Batteries, screens and keyboards are not taken by post. Screens in particular are easily damaged in transit.
          </p>
          <p className="text-center text-sm text-gray-500 mt-4">
            In London, Surrey or nearby? We come to you instead. <Link href="/quote" className="text-brand font-semibold hover:underline">Get a quote for a home visit</Link>.
          </p>
        </div>
      </section>

      {/* Enquiry form */}
      <section id="mail-in-form" className="py-16 bg-white scroll-mt-24">
        <div className="max-w-2xl mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="section-heading">Start a mail-in repair</h2>
            <p className="text-gray-500 mt-2">
              Tell us the device and the fault. We will confirm it is a repair we can do by post and send you our address with a job reference.
            </p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 sm:p-8">
            <ContactForm
              source="Mail-in"
              devicePlaceholder="e.g. PS5 Slim - no picture on TV after cable was pulled"
              areaPlaceholder="e.g. Manchester, M1"
              messagePlaceholder="Anything else about the fault, or what has been tried already..."
              submitLabel="Send mail-in request →"
            />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-gray-50 border-t border-gray-100">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="section-heading text-center">Mail-in repair FAQs</h2>
          <div className="mt-8">
            <FAQAccordion items={faqs} />
          </div>
          <div className="mt-10 text-center">
            <a href={PHONE_TEL} className="btn-primary py-3.5 px-8 text-base inline-flex items-center gap-2">
              <PhoneIcon className="w-4 h-4" /> Call {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </section>
      <FAQSchema items={faqs} />
    </>
  );
}
