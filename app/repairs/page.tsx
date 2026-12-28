import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
  getAllCaseStudies,
  hasCaseStudies,
  caseStudyTown,
  formatCaseStudyDate,
  VISIT_TYPE_LABEL,
} from '@/lib/caseStudies';
import BreadcrumbSchema from '@/components/BreadcrumbSchema';
import { ArrowRightIcon, PhoneIcon } from '@/components/Icons';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/contact';

export const metadata: Metadata = {
  title: 'Real Mac, Laptop & Console Repairs',
  description:
    'Real repair jobs from across London and Surrey: MacBook, iMac, PC and PS5. The fault, what we found, the parts fitted and the result, with photos.',
  alternates: { canonical: 'https://www.werepairmac.co.uk/repairs' },
};

export const revalidate = 86400;

export default function RepairsIndexPage() {
  // Nothing to show until real jobs are written up; better a 404 than an empty
  // index page competing with the rest of the site.
  if (!hasCaseStudies()) notFound();

  const caseStudies = getAllCaseStudies();

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': 'https://www.werepairmac.co.uk/repairs',
    name: 'Real Mac, laptop and console repairs',
    url: 'https://www.werepairmac.co.uk/repairs',
    about: { '@id': 'https://www.werepairmac.co.uk/#business' },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: caseStudies.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.title,
        url: `https://www.werepairmac.co.uk/repairs/${c.slug}`,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: 'https://www.werepairmac.co.uk' },
          { name: 'Real Repairs', url: 'https://www.werepairmac.co.uk/repairs' },
        ]}
      />

      <section className="bg-brand-dark text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <span className="tag bg-white/10 text-white">Real Repairs</span>
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mt-4 mb-4">
            Real Mac, laptop and console repairs we have done
          </h1>
          <p className="text-brand-100 max-w-3xl text-lg leading-relaxed">
            Every repair below is a real customer job, written up from the engineer&apos;s notes
            with our own photos: the fault, what we found, what we fitted, and how long it took.
            Most were fixed at the customer&apos;s home; where it came to our workshop, we say so.
          </p>
        </div>
      </section>

      <section className="py-14 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {caseStudies.map((caseStudy) => {
              const town = caseStudyTown(caseStudy);
              const cover = caseStudy.photos[0];

              return (
                <article key={caseStudy.slug} className="card p-0 overflow-hidden relative group focus-within:ring-2 focus-within:ring-brand-light">
                  <div className="relative h-52">
                    <Image
                      src={cover.src}
                      alt={cover.alt}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mb-3">
                      {town && (
                        <span className="font-semibold text-brand">{town}</span>
                      )}
                      <span>{formatCaseStudyDate(caseStudy.publishedAt)}</span>
                    </div>
                    <h2 className="font-bold text-xl text-gray-900 leading-snug mb-3">
                      <Link
                        href={`/repairs/${caseStudy.slug}`}
                        className="group-hover:text-brand transition-colors after:absolute after:inset-0 focus-visible:outline-none"
                      >
                        {caseStudy.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-gray-500 leading-relaxed mb-4">
                      {caseStudy.excerpt}
                    </p>
                    <div className="flex flex-wrap gap-2 text-xs text-gray-500 mb-4">
                      <span className="tag">{caseStudy.device}</span>
                      {caseStudy.visitType && (
                        <span className="tag">{VISIT_TYPE_LABEL[caseStudy.visitType]}</span>
                      )}
                    </div>
                    <span aria-hidden="true" className="inline-flex items-center gap-2 text-sm font-semibold text-brand group-hover:gap-3 transition-all">
                      Read the repair
                      <ArrowRightIcon className="w-4 h-4" />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-14 bg-white border-t border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="section-heading mb-3">Got the same problem?</h2>
          <p className="text-gray-500 leading-relaxed mb-6">
            We come to your home or office, quote before we start, and there is nothing to pay
            if we cannot fix it.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={PHONE_TEL} className="btn-accent">
              <PhoneIcon className="w-4 h-4" />
              Call {PHONE_DISPLAY}
            </a>
            <Link href="/quote" className="btn-outline">
              Get a quote
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
