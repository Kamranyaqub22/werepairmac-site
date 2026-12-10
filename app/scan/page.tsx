import type { Metadata, Viewport } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { fetchGoogleReviews } from '@/lib/googleReviews';
import { GOOGLE_REVIEW_URL } from '@/lib/googleBusiness';
import { ScanActionTracking, ShareButton } from '@/components/ScanActions';
import { CheckIcon, ClockIcon, PhoneIcon, ShieldCheckIcon, StarIcon, MailIcon, MapPinIcon } from '@/components/Icons';

// The page behind the QR stickers and cards: one screen that does what a
// customer standing next to a broken device wants — call, WhatsApp, save the
// number — and nothing else in the way. The site header, footer and floating
// buttons are hidden here (components/HideOnPaths.tsx).
//
// Kept out of search: it is a contact card, not a page anyone searches for,
// and another thin indexed URL would only dilute the crawl budget the real
// pages need. The printed QR codes point at /scan?src=sticker and ?src=card;
// that address must never change once codes are printed.

const URL = 'https://www.werepairmac.co.uk/scan';
const PHONE_DISPLAY = '0737 834 9222';
const PHONE_TEL = 'tel:+447378349222';
const WHATSAPP = 'https://wa.me/447378349222?text=Hi%2C%20I%20need%20help%20with%20a%20repair';
const WHATSAPP_REPEAT =
  'https://wa.me/447378349222?text=Hi%2C%20you%20repaired%20my%20device%20before%20and%20I%20need%20some%20help';

export const metadata: Metadata = {
  title: { absolute: 'We Repair Mac Call Out | Call, WhatsApp or Save Our Number' },
  description: 'Call, WhatsApp or save our number in one tap. Mac, laptop, PC and console repair across London. We come to you.',
  alternates: { canonical: URL },
  robots: { index: false, follow: false },
  openGraph: {
    title: 'We Repair Mac Call Out',
    description: 'Call, WhatsApp or save our number in one tap. We come to you across London.',
    url: URL,
  },
};

// Colours the phone's address bar to match the page top.
export const viewport: Viewport = { themeColor: '#091d3e' };

const fixes = [
  { label: 'MacBook & iMac', href: '/macbook-repair-london' },
  { label: 'Windows laptops', href: '/laptop-repair-london' },
  { label: 'Gaming PCs', href: '/gaming-pc-repair-london' },
  { label: 'PS5, Xbox & Switch', href: '/gaming-console-repair-london' },
  { label: 'Data recovery', href: '/data-recovery-london' },
  { label: 'Viruses & hacked PCs', href: '/virus-removal-london' },
];

const promises = [
  { icon: ShieldCheckIcon, title: 'No fix, no fee', text: 'You pay nothing if we cannot fix it.' },
  { icon: CheckIcon, title: '90-day warranty', text: 'On parts and labour.' },
  { icon: ClockIcon, title: 'Same-day visits', text: 'Usually, when booked before 2pm.' },
  { icon: MapPinIcon, title: 'We come to you', text: 'Home or office, across London.' },
];

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88m8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41" />
    </svg>
  );
}

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

export default async function ScanPage() {
  const reviews = await fetchGoogleReviews();

  return (
    <div className="min-h-[100svh] bg-slate-50">
      <ScanActionTracking />

      {/* ── Hero: who we are, and the two actions that matter ── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-dark via-brand to-brand-light text-white">
        {/* soft glow, decorative only */}
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-accent/30 blur-3xl" />
        <div className="relative mx-auto max-w-md px-5 pb-7 pt-[max(1.25rem,env(safe-area-inset-top))] text-center">
          <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-blue-100/90">We Repair Mac Call Out</p>

          <div className="relative mx-auto h-24 w-24">
            <Image
              src="/images/kamran-founder.jpg"
              alt="Kamran, your repair engineer"
              width={192}
              height={192}
              priority
              className="h-24 w-24 rounded-full object-cover object-top ring-4 ring-white/90 shadow-xl"
            />
            <span className="absolute bottom-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white">
              <span className="h-3 w-3 rounded-full bg-emerald-500 motion-safe:animate-pulse" />
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold leading-tight">Hi, I&apos;m Kamran.</h1>
          <p className="mt-1.5 text-[15px] leading-relaxed text-blue-100">
            Mac, laptop, PC and console repair.
            <br />I come to you, anywhere in London.
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/20">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Open 7 days, evenings too
            </span>
            {reviews && (
              <a
                href={GOOGLE_REVIEW_URL.replace('/local/writereview', '/local/reviews')}
                target="_blank"
                rel="noopener noreferrer"
                data-scan-action="read_reviews"
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/20 hover:bg-white/20"
              >
                <StarIcon className="h-3.5 w-3.5 text-amber-300" />
                {reviews.rating.toFixed(1)} · {reviews.total} Google reviews
              </a>
            )}
          </div>

          {/* Primary actions */}
          <div className="mt-5 space-y-3">
            <a
              href={PHONE_TEL}
              data-scan-action="call"
              className="group flex h-16 items-center justify-center gap-3 rounded-2xl bg-accent-600 text-lg font-bold text-white shadow-lg shadow-black/20 transition motion-safe:active:scale-[0.98] hover:bg-accent-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <PhoneIcon className="h-6 w-6" />
              <span className="flex flex-col items-start leading-tight">
                Call now
                <span className="text-xs font-medium text-white">{PHONE_DISPLAY}</span>
              </span>
            </a>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              data-scan-action="whatsapp"
              className="flex h-16 items-center justify-center gap-3 rounded-2xl bg-whatsapp text-lg font-bold text-whatsapp-ink shadow-lg shadow-black/20 transition motion-safe:active:scale-[0.98] hover:bg-whatsapp-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <WhatsAppIcon className="h-6 w-6" />
              <span className="flex flex-col items-start leading-tight">
                WhatsApp us
                <span className="text-xs font-medium text-whatsapp-ink">Send a photo of the problem</span>
              </span>
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-md space-y-5 px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-5">
        {/* ── Secondary actions ── */}
        <div className="-mt-1 grid grid-cols-2 gap-3">
          {[
            {
              href: '/scan/contact.vcf',
              action: 'save_contact',
              label: 'Save contact',
              sub: 'Add us to your phone',
              d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M19 8v6M22 11h-6',
              download: true,
            },
            { href: '/quote', action: 'book', label: 'Book a visit', sub: 'Price guide & times', d: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2' },
            {
              href: GOOGLE_REVIEW_URL,
              action: 'leave_review',
              label: 'Leave a review',
              sub: 'Takes under a minute',
              d: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2',
              external: true,
            },
            { href: '/', action: 'website', label: 'Our website', sub: 'Services & advice', d: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10' },
          ].map((a) => (
            <a
              key={a.action}
              href={a.href}
              data-scan-action={a.action}
              {...(a.download ? { download: 'We Repair Mac Call Out.vcf' } : {})}
              {...(a.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="flex min-h-[92px] flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand/40 hover:shadow-md motion-safe:active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <Icon d={a.d} className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-[15px] font-bold text-slate-900">{a.label}</span>
                <span className="block text-xs text-slate-500">{a.sub}</span>
              </span>
            </a>
          ))}
        </div>

        {/* ── For people scanning the sticker on a device we fixed ── */}
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <h2 className="text-base font-bold text-slate-900">Fixed by us before?</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            Your repair is covered by our 90-day warranty. If something isn&apos;t right, or it&apos;s a new problem,
            message us a photo and we&apos;ll take it from there.
          </p>
          <a
            href={WHATSAPP_REPEAT}
            target="_blank"
            rel="noopener noreferrer"
            data-scan-action="whatsapp_repeat"
            className="mt-4 flex h-12 items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-brand ring-1 ring-amber-200 shadow-sm transition hover:ring-brand/40 motion-safe:active:scale-[0.98]"
          >
            <WhatsAppIcon className="h-5 w-5 text-[#1faa53]" /> Message us about a past repair
          </a>
        </section>

        {/* ── Why us ── */}
        <section aria-labelledby="promises" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 id="promises" className="sr-only">Our promises</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-5">
            {promises.map(({ icon: PIcon, title, text }) => (
              <li key={title} className="flex gap-3">
                <span className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                  <PIcon className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-sm font-bold text-slate-900">{title}</span>
                  <span className="block text-xs leading-snug text-slate-500">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* ── What we fix ── */}
        <section aria-labelledby="we-fix">
          <h2 id="we-fix" className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">
            What we fix
          </h2>
          <div className="flex flex-wrap gap-2">
            {fixes.map((f) => (
              <Link
                key={f.href}
                href={f.href}
                data-scan-action={`service:${f.href.slice(1)}`}
                className="inline-flex min-h-10 items-center rounded-full border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-brand hover:text-brand"
              >
                {f.label}
              </Link>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Outside London?{' '}
            <Link href="/mail-in-repair" data-scan-action="mail_in" className="font-semibold text-brand hover:underline">
              Post it to us
            </Link>
            . Software problems can often be{' '}
            <Link href="/remote-support" data-scan-action="remote" className="font-semibold text-brand hover:underline">
              fixed remotely
            </Link>
            .
          </p>
        </section>

        {/* ── Share ── */}
        <section className="rounded-2xl bg-gradient-to-br from-brand/5 to-accent/5 p-5 text-center ring-1 ring-slate-200">
          <h2 className="text-base font-bold text-slate-900">Know someone with a broken laptop?</h2>
          <p className="mb-4 mt-1 text-sm text-slate-600">Send them our details in two taps.</p>
          <ShareButton
            url="https://www.werepairmac.co.uk/scan?src=share"
            title="We Repair Mac Call Out"
            text="Mac, laptop, PC and console repair. They come to you, anywhere in London."
          />
        </section>

        {/* ── Footer ── */}
        <footer className="space-y-2 pt-2 text-center text-xs text-slate-500">
          <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <a href="mailto:info@werepairmac.co.uk" data-scan-action="email" className="inline-flex items-center gap-1 hover:text-brand">
              <MailIcon className="h-3.5 w-3.5" /> info@werepairmac.co.uk
            </a>
            <a href={PHONE_TEL} className="inline-flex items-center gap-1 hover:text-brand">
              <PhoneIcon className="h-3.5 w-3.5" /> {PHONE_DISPLAY}
            </a>
          </p>
          <p>Based in New Malden · covering all of London</p>
          <p>
            <Link href="/" className="hover:text-brand">werepairmac.co.uk</Link> ·{' '}
            <Link href="/privacy" className="hover:text-brand">Privacy</Link>
          </p>
        </footer>
      </div>
    </div>
  );
}
