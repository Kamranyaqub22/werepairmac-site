import Link from 'next/link';
import { MAIL_IN_HDMI_PRICE } from '@/lib/mailIn';
import { TruckIcon, ArrowRightIcon } from '@/components/Icons';

// Shown on console service pages only. Aimed at visitors outside the call-out
// area, so it sits below the London price guide rather than competing with
// the home-visit offer at the top of the page.
export default function MailInCallout() {
  return (
    <section className="py-10 bg-white">
      <div className="max-w-4xl mx-auto px-4">
        <div className="rounded-2xl bg-brand/5 border border-brand/15 p-6 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="w-12 h-12 rounded-xl bg-brand text-white flex items-center justify-center flex-shrink-0">
            <TruckIcon className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-gray-900 text-lg">Outside our area? Post your console to us.</h2>
            <p className="text-sm text-gray-600 mt-1">
              PS5 and Xbox HDMI port repairs by post from anywhere in the UK, £{MAIL_IN_HDMI_PRICE} fixed price.
              Returned by insured Special Delivery with a 90-day warranty.
            </p>
          </div>
          <Link href="/mail-in-repair" className="btn-outline py-3 px-6 whitespace-nowrap">
            How mail-in works <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
