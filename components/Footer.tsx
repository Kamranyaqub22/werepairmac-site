import Link from 'next/link';
import Image from 'next/image';
import { services } from '@/lib/services';
import { locations } from '@/lib/locations';
import { hasCaseStudies } from '@/lib/caseStudies';
import { PhoneIcon, MailIcon, MapPinIcon, FacebookIcon } from '@/components/Icons';
import { FACEBOOK_URL } from '@/lib/social';

export default function Footer() {
  const featuredLocations = locations.slice(0, 18);

  return (
    <footer className="print:hidden bg-gray-950 text-gray-400">
      {/* CTA band */}
      <div className="bg-brand py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">Need a repair?</h2>
            <p className="text-blue-200 text-sm">Same-day home &amp; office visits across Greater London. No fix, no fee.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="tel:07378349222" className="btn-white">
              <PhoneIcon className="w-4 h-4 text-brand" />
              07378 349222
            </a>
            <a
              href="https://wa.me/447378349222?text=Hi%2C%20I%20need%20help%20with%20a%20repair"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-white"
            >
              {/* WhatsApp icon */}
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current text-[#25d366] flex-shrink-0" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
              WhatsApp
            </a>
            <a href="mailto:info@werepairmac.co.uk" className="btn-ghost-white">
              <MailIcon className="w-4 h-4" />
              Email for a Quote
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand */}
        <div>
          <Link href="/" className="flex items-center gap-2.5 mb-5">
            <Image
              src="/logo.jpg"
              alt="We Repair Mac"
              width={40}
              height={40}
              className="rounded-lg object-cover flex-shrink-0"
            />
            <span className="font-bold text-white text-[15px]">We Repair Mac</span>
          </Link>
          <p className="text-sm leading-relaxed mb-5 text-gray-500">
            Professional Mac, laptop, PC, PlayStation, Xbox and Nintendo Switch repair across Greater London. Home and office visits, 7 days a week.
          </p>
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <MapPinIcon className="w-4 h-4 text-gray-600 mt-0.5 flex-shrink-0" />
              <span className="text-gray-500">18 Vincent House, Burlington Road<br />New Malden, KT3 4NX</span>
            </div>
            <div className="flex items-center gap-2">
              <PhoneIcon className="w-4 h-4 text-gray-600 flex-shrink-0" />
              <a href="tel:07378349222" className="hover:text-white transition-colors">07378 349222</a>
            </div>
            <div className="flex items-center gap-2">
              <MailIcon className="w-4 h-4 text-gray-600 flex-shrink-0" />
              <a href="mailto:info@werepairmac.co.uk" className="hover:text-white transition-colors">info@werepairmac.co.uk</a>
            </div>
          </div>

          {/* Verified profiles only — see lib/social.ts. */}
          <div className="flex items-center gap-3 mt-5">
            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="me noopener noreferrer"
              aria-label="We Repair Mac on Facebook"
              className="w-9 h-9 rounded-full border border-gray-800 flex items-center justify-center text-gray-500 hover:text-white hover:border-gray-600 transition-colors"
            >
              <FacebookIcon className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Services */}
        <div>
          <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Services</h3>
          <ul className="space-y-2.5 text-sm">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/${s.slug}`} className="hover:text-white transition-colors">
                  {s.shortTitle}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/remote-support" className="hover:text-white transition-colors">Remote Support</Link>
            </li>
            <li>
              <Link href="/mail-in-repair" className="hover:text-white transition-colors">Mail-In Repair (UK)</Link>
            </li>
            <li>
              <Link href="/mac-repair-home-visit-london" className="hover:text-white transition-colors">Home Visit Repair</Link>
            </li>
            <li>
              <Link href="/repair-costs-london" className="hover:text-white transition-colors">Repair Costs</Link>
            </li>
            <li>
              <Link href="/common-computer-problems-london" className="hover:text-white transition-colors">Common Problems</Link>
            </li>
          </ul>
        </div>

        {/* Locations */}
        <div>
          <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Areas We Cover</h3>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {featuredLocations.map((l) => (
              <li key={l.slug}>
                <Link href={`/mac-repair-${l.slug}`} className="hover:text-white transition-colors">
                  {l.name}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/areas-we-cover" className="inline-block mt-4 text-sm font-semibold text-white hover:underline">
            View all areas we cover →
          </Link>
        </div>

        {/* Links + trust */}
        <div>
          <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Company</h3>
          <ul className="space-y-2.5 text-sm mb-8">
            <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
            <li><Link href="/quote" className="hover:text-white transition-colors">Get a Quote</Link></li>
            <li><Link href="/care-plans" className="hover:text-white transition-colors">Care Plans</Link></li>
            <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link href="/why-choose-us" className="hover:text-white transition-colors">Why Choose Us</Link></li>
            {hasCaseStudies() && (
              <li><Link href="/repairs" className="hover:text-white transition-colors">Real Repairs</Link></li>
            )}
            <li><Link href="/blog" className="hover:text-white transition-colors">Blog</Link></li>
            <li><Link href="/faqs" className="hover:text-white transition-colors">FAQs</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
          </ul>

          <h3 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Our Guarantee</h3>
          <ul className="space-y-1.5 text-xs text-gray-500">
            <li className="flex items-center gap-1.5"><span className="text-green-500">✓</span> No Fix, No Fee</li>
            <li className="flex items-center gap-1.5"><span className="text-green-500">✓</span> No Callout Charge</li>
            <li className="flex items-center gap-1.5"><span className="text-green-500">✓</span> Same-Day Available</li>
            <li className="flex items-center gap-1.5"><span className="text-green-500">✓</span> 90-Day Warranty</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-900 px-4 sm:px-6 py-5 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600">
        <span>© {new Date().getFullYear()} We Repair Mac · New Malden, London</span>
        <div className="flex items-center gap-4">
          <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
          <Link href="/cookies" className="hover:text-white transition-colors">Cookie Policy</Link>
        </div>
      </div>
    </footer>
  );
}
