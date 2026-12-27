import { GOOGLE_BUSINESS_LISTING_URL } from '@/lib/googleBusiness';
import { SOCIAL_PROFILE_URLS } from '@/lib/social';
import { EMAIL, PHONE_E164 } from '@/lib/contact';
import { services } from '@/lib/services';

/**
 * The business entity, on every page.
 *
 * The rating is not here: Google wants review markup only where the reviews are
 * visible, so GoogleReviews emits it beside the reviews, on the same @id.
 */
export default function LocalBusinessSchema() {
  const schema = {
    '@context': 'https://schema.org',
    // schema.org has no computer-repair type ("ComputerRepairService", used here
    // before, does not exist), so the services below say what we do.
    '@type': 'LocalBusiness',
    '@id': 'https://www.werepairmac.co.uk/#business',
    name: 'We Repair Mac Call Out',
    // Common ways customers and other sites refer to the business — helps AI
    // search engines resolve this as one entity and not confuse it with the
    // similarly named repair firms (werepairmac.com, wehiremac, irepairmacs).
    // The primary name matches the Google Business Profile and Facebook page
    // exactly; the shorter forms match the domain and how customers say it.
    alternateName: ['We Repair Mac', 'We Repair Mac London', 'WeRepairMac', 'We Repair Mac UK'],
    slogan: 'We come to you. No fix, no fee.',
    foundingDate: '2015',
    url: 'https://www.werepairmac.co.uk',
    telephone: PHONE_E164,
    email: EMAIL,
    knowsAbout: [
      'MacBook repair',
      'MacBook Pro and MacBook Air repair',
      'iMac and Mac Mini repair',
      'Laptop and PC repair',
      'Windows support and virus removal',
      'Data recovery',
      'Liquid and water damage repair',
      'Logic board repair',
      'Gaming PC repair',
      'PlayStation and games console repair',
    ],
    description:
      'Professional Mac, laptop, PC and PlayStation repair across Greater London. Same-day home and office visits. No fix, no fee guaranteed.',
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Repair Services',
      itemListElement: services.map((s) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: s.title,
          url: `https://www.werepairmac.co.uk/${s.slug}`,
        },
      })),
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: '18, Vincent House, Burlington Road',
      addressLocality: 'New Malden',
      addressRegion: 'London',
      postalCode: 'KT3 4NX',
      addressCountry: 'GB',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 51.404,
      longitude: -0.257,
    },
    areaServed: {
      '@type': 'GeoCircle',
      geoMidpoint: {
        '@type': 'GeoCoordinates',
        latitude: 51.5074,
        longitude: -0.1278,
      },
      geoRadius: '40000',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '00:00',
        closes: '23:59',
      },
    ],
    priceRange: '££',
    paymentAccepted: 'Cash, Debit Card, Credit Card, Contactless, Apple Pay, Google Pay, Bank Transfer',
    currenciesAccepted: 'GBP',
    founder: {
      '@type': 'Person',
      '@id': 'https://www.werepairmac.co.uk/about#kamran',
      name: 'Kamran',
      jobTitle: 'Founder',
      url: 'https://www.werepairmac.co.uk/about',
      image: 'https://www.werepairmac.co.uk/images/kamran-founder.jpg',
    },
    image: 'https://www.werepairmac.co.uk/logo.png',
    // Verified profiles only — see lib/social.ts for why.
    sameAs: [...SOCIAL_PROFILE_URLS, GOOGLE_BUSINESS_LISTING_URL],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
