import Link from 'next/link';
import { MAIL_IN_HDMI_PRICE } from '@/lib/mailIn';
import { TruckIcon, ArrowRightIcon } from '@/components/Icons';

// Mail-in option for visitors outside the call-out area. Shown only on the
// service pages for workshop jobs (consoles, logic board, liquid damage, data
// recovery), below the London price guide, so it never competes with the
// home-visit offer at the top of the page.

/** Service slugs that show the Mac/specialist variant of the callout. */
export const MAIL_IN_SPECIALIST_SLUGS = [
  'macbook-logic-board-repair-london',
  'water-damage-repair-london',
  'data-recovery-london',
];

export default function MailInCallout({ variant }: { variant: 'console' | 'specialist' }) {
  const copy =
    variant === 'console'
      ? {
          heading: 'Outside our area? Post your console to us.',
          body: `PS5 and Xbox HDMI port repairs by post from anywhere in the UK, £${MAIL_IN_HDMI_PRICE} fixed price. Returned by insured Special Delivery with a 90-day warranty.`,
        }
      : {
          heading: 'Outside our area? Post it to us.',
          body: 'We take this repair by post from anywhere in the UK. We inspect it when it arrives and quote before any work, then return it by insured Special Delivery.',
        };

  return (
    <section className="py-10 bg-white">
      <div className="max-w-4xl mx-auto px-4">
        <div className="rounded-2xl bg-brand/5 border border-brand/15 p-6 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="w-12 h-12 rounded-xl bg-brand text-white flex items-center justify-center flex-shrink-0">
            <TruckIcon className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-gray-900 text-lg">{copy.heading}</h2>
            <p className="text-sm text-gray-600 mt-1">{copy.body}</p>
          </div>
          <Link href="/mail-in-repair" className="btn-outline py-3 px-6 whitespace-nowrap">
            How mail-in works <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
