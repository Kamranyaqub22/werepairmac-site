import Link from 'next/link';

interface BreadcrumbItem {
  name: string;
  url: string;
}

const SITE = 'https://www.werepairmac.co.uk';

/** Turns an absolute site URL into a root-relative href for <Link>. */
function toHref(url: string): string {
  const path = url.startsWith(SITE) ? url.slice(SITE.length) : url;
  return path === '' ? '/' : path;
}

/**
 * Renders the BreadcrumbList JSON-LD and a matching visible breadcrumb trail,
 * so what search engines read and what visitors see always agree.
 * Pass `visible={false}` to output the structured data only.
 */
export default function BreadcrumbSchema({
  items,
  visible = true,
}: {
  items: BreadcrumbItem[];
  visible?: boolean;
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      {visible && items.length > 1 && (
        <nav aria-label="Breadcrumb" className="bg-white border-b border-gray-100">
          <ol className="max-w-page mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-600">
            {items.map((item, index) => {
              const last = index === items.length - 1;
              return (
                <li key={item.url} className="flex items-center gap-2 min-w-0">
                  {last ? (
                    <span aria-current="page" className="text-gray-900 font-medium truncate max-w-[16rem] sm:max-w-md">
                      {item.name}
                    </span>
                  ) : (
                    <>
                      <Link href={toHref(item.url)} className="hover:text-brand hover:underline">
                        {item.name}
                      </Link>
                      <span aria-hidden="true" className="text-gray-500">/</span>
                    </>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}
    </>
  );
}
