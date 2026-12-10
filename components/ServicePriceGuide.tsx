import Link from 'next/link';
import { getServicePricing } from '@/lib/servicePricing';
import { LABOUR_RATE } from '@/lib/quotes';
import PriceList from '@/components/ui/PriceList';
import { serviceLower, type Service } from '@/lib/services';

/**
 * Server-rendered price guide for a service page.
 *
 * Deliberately a server component: the whole point is that these figures end up
 * in the HTML. If this ever needs interactivity, extract the interactive part
 * rather than adding 'use client' here.
 *
 * Renders nothing when we hold no honest figures for the service — see
 * lib/servicePricing.ts.
 */
export default function ServicePriceGuide({ service }: { service: Service }) {
  const pricing = getServicePricing(service.slug);
  if (!pricing) return null;

  const showDevice = new Set(pricing.faults.map((f) => f.deviceLabel)).size > 1;

  return (
    <section className="py-12 bg-white border-t border-gray-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* serviceLower, not toLowerCase: naive lowercasing gives "macbook" and "ps5". */}
        <h2 className="section-heading">What {serviceLower(service)} usually costs</h2>
        <p className="text-gray-600 mt-2 mb-6 leading-relaxed">{pricing.intro}</p>

        <PriceList
          items={pricing.faults.map((fault) => ({
            key: `${fault.deviceLabel}-${fault.id}`,
            label: fault.label,
            sublabel: showDevice ? fault.deviceLabel : undefined,
            note: fault.note,
            remoteFixable: fault.remoteFixable,
            min: fault.min,
            max: fault.max,
          }))}
        />

        <p className="text-base text-gray-600 mt-4 leading-relaxed">
          All-in figures covering labour at £{LABOUR_RATE}/hour (one-hour minimum) plus the parts
          a typical job needs. They are a guide, not a quote: the exact price is confirmed with
          you on site before anything is opened, and under our no fix, no fee guarantee you pay
          nothing if we cannot put it right.{' '}
          <Link href="/repair-costs-london" className="text-brand font-semibold hover:underline">
            See full repair costs
          </Link>{' '}
          or{' '}
          <Link href="/quote" className="text-brand font-semibold hover:underline">
            get a closer estimate for your fault
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
