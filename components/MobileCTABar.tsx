import Link from 'next/link';
import { PhoneIcon, ArrowRightIcon } from '@/components/Icons';
import { PHONE_TEL } from '@/lib/contact';

// Sticky bottom action bar shown on phones only (the header "Get a Quote" button
// is hidden below lg). Keeps the two highest-value actions — call and book —
// one tap away from every page, so the booking form is never buried.
export default function MobileCTABar() {
  return (
    <aside aria-label="Quick contact" className="print:hidden fixed bottom-0 left-0 right-0 z-floating sm:hidden grid grid-cols-2 gap-2 p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] bg-white/95 backdrop-blur border-t border-gray-200 shadow-lg">
      <a
        href={PHONE_TEL}
        data-call-source="mobile-sticky-bar"
        className="btn-accent justify-center py-3 text-sm"
      >
        <PhoneIcon className="w-4 h-4" /> Call Now
      </a>
      <Link href="/quote" className="btn-primary justify-center py-3 text-sm">
        Get a Quote <ArrowRightIcon className="w-4 h-4" />
      </Link>
    </aside>
  );
}
