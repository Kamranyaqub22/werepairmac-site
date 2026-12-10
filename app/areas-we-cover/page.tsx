import type { Metadata } from 'next';
import Link from 'next/link';
import { getLocationsGroupedByBorough } from '@/lib/locations';
import { serviceLocationsForTown } from '@/lib/serviceLocations';
import BreadcrumbSchema from '@/components/BreadcrumbSchema';
import TrustBadges from '@/components/TrustBadges';
import { MapPinIcon, PhoneIcon, ArrowRightIcon } from '@/components/Icons';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/contact';

export const metadata: Metadata = {
  title: 'Areas We Cover | London & Surrey',
  description: 'We Repair Mac provides same-day home and office Mac, laptop and PC repair across every London borough plus the Surrey and M25 border. Find your area.',
  alternates: { canonical: 'https://www.werepairmac.co.uk/areas-we-cover' },
};

export default function AreasWeCoverPage() {
  const groups = getLocationsGroupedByBorough();

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: 'https://www.werepairmac.co.uk' },
          { name: 'Areas We Cover', url: 'https://www.werepairmac.co.uk/areas-we-cover' },
        ]}
      />

      {/* Hero */}
      <section className="bg-brand-dark text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <span className="inline-block bg-accent-600 text-white text-xs font-semibold tracking-widest uppercase px-3 py-1 rounded-full mb-4">
            Areas We Cover
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold mb-4 leading-tight">
            Mac &amp; laptop repair across every corner of London
          </h1>
          <p className="text-brand-100 text-lg mb-6 max-w-2xl mx-auto leading-relaxed">
            Same-day home and office visits across every London borough, plus the Surrey and M25 border. Find your area below.
          </p>
          <a href={PHONE_TEL} className="btn-accent py-3.5 px-8 text-base inline-flex items-center gap-2">
            <PhoneIcon className="w-4 h-4" /> Call {PHONE_DISPLAY}
          </a>
        </div>
      </section>

      <TrustBadges />

      {/* Area groups */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {groups.map((group) => (
              <div key={group.borough}>
                <h2 className="font-bold text-gray-900 text-lg mb-3 flex items-center gap-2">
                  <MapPinIcon className="w-4 h-4 text-accent-300 flex-shrink-0" />
                  {group.borough}
                </h2>
                <ul className="space-y-3">
                  {group.locations.map((l) => {
                    // Towns in the core catchment have dedicated per-service
                    // pages. Listing them here is the only link they get from a
                    // page with real authority — without it the 116 combos are
                    // reachable only from their own town hub and parent service.
                    const combos = serviceLocationsForTown(l.slug);
                    return (
                      <li key={l.slug}>
                        <Link
                          href={`/mac-repair-${l.slug}`}
                          className="text-sm text-gray-600 hover:text-brand transition-colors"
                        >
                          {l.name} <span className="text-gray-500">({l.postcode})</span>
                        </Link>
                        {combos.length > 0 && (
                          <span className="block text-xs text-gray-500 mt-0.5 leading-relaxed">
                            {combos.map((c, i) => (
                              <span key={c.slug}>
                                {i > 0 && <span aria-hidden="true"> · </span>}
                                <Link href={`/${c.slug}`} className="hover:text-brand transition-colors">
                                  {c.label}
                                </Link>
                              </span>
                            ))}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative bg-brand-dark text-white py-16 overflow-hidden">
        <div className="relative z-10 max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-3">Don&apos;t see your area listed?</h2>
          <p className="text-brand-100 mb-6">
            We travel across all of Greater London and the surrounding Surrey and M25 border areas — if you&apos;re nearby, we can almost certainly come to you.
          </p>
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
