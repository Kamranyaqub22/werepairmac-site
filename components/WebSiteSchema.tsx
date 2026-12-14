/**
 * WebSite structured data — home page only.
 *
 * This is the main signal Google uses to choose the "site name" shown above
 * each search result. Without it Google falls back to the bare domain
 * ("werepairmac.co.uk"). The name must match the Google Business Profile, the
 * home page <title>, og:site_name and the LocalBusiness name.
 * https://developers.google.com/search/docs/appearance/site-names
 */
export default function WebSiteSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://www.werepairmac.co.uk/#website',
    name: 'We Repair Mac Call Out',
    alternateName: ['We Repair Mac', 'WeRepairMac'],
    url: 'https://www.werepairmac.co.uk/',
    publisher: { '@id': 'https://www.werepairmac.co.uk/#business' },
    inLanguage: 'en-GB',
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
