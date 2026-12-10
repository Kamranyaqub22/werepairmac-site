import type { ReactNode } from 'react';
import Link from 'next/link';
import { PhoneIcon, WhatsAppIcon } from '@/components/Icons';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/contact';

/**
 * Closing call-to-action band for the end of a page.
 *
 * Replaces the old sitewide footer band: each page now closes with its own
 * offer, so the wording can match the page (a care plan, a remote session…)
 * instead of always promising a home visit.
 */
export default function ClosingCTA({
  icon,
  title,
  body,
  whatsapp,
  secondary,
}: {
  icon?: ReactNode;
  title: string;
  body: ReactNode;
  /** Pre-filled WhatsApp link. Shown as the second button when given. */
  whatsapp?: string;
  /** Internal link shown as an extra button, e.g. { href: '/quote', label: 'Get a quote' }. */
  secondary?: { href: string; label: string };
}) {
  return (
    <section className="py-12 bg-brand text-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
        {icon && <div className="w-10 h-10 mx-auto mb-4 text-brand-100">{icon}</div>}
        <h2 className="text-2xl font-bold mb-3">{title}</h2>
        <p className="text-brand-100 leading-relaxed">{body}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href={PHONE_TEL} className="btn-white">
            <PhoneIcon className="w-4 h-4 text-brand" />
            Call {PHONE_DISPLAY}
          </a>
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-white">
              <WhatsAppIcon className="w-4 h-4 text-whatsapp-hover flex-shrink-0" />
              WhatsApp
            </a>
          )}
          {secondary && (
            <Link href={secondary.href} className="btn-ghost-white">
              {secondary.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
