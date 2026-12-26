'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { services, SERVICE_CATEGORIES } from '@/lib/services';
import { PhoneIcon, ChevronDownIcon, MenuIcon, XIcon } from '@/components/Icons';
import { EMAIL, EMAIL_HREF, PHONE_DISPLAY, PHONE_TEL } from '@/lib/contact';

const servicesByCategory = SERVICE_CATEGORIES.map((category) => ({
  category,
  items: services.filter((s) => s.category === category),
}));

interface HeaderProps {
  /**
   * Whether to surface the "Real Repairs" nav item. Passed in from the server
   * layout rather than read here: this is a client component, and importing
   * lib/caseStudies would drag lib/locations (~75KB of copy) into the client
   * bundle to answer a boolean. It also keeps the link out of the nav entirely
   * while /repairs has no entries and 404s.
   */
  showRepairs?: boolean;
}

export default function Header({ showRepairs = false }: HeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  return (
    <header className="print:hidden bg-white border-b border-gray-200 sticky top-0 z-header">
      {/* Top bar */}
      <div className="bg-brand text-white text-xs py-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-2">
          <span className="text-white/80">Based in New Malden · Serving all of Greater London</span>
          <div className="flex items-center gap-4">
            {/* nowrap: on a narrow phone this was breaking as "07378 / 349222". */}
            <a href={PHONE_TEL} className="flex items-center gap-1.5 font-semibold text-white hover:text-white/80 transition-colors text-sm whitespace-nowrap">
              <PhoneIcon className="w-3.5 h-3.5 flex-shrink-0" />
              {PHONE_DISPLAY}
            </a>
            <a href={EMAIL_HREF} className="hidden sm:block text-white/70 hover:text-white transition-colors">
              {EMAIL}
            </a>
          </div>
        </div>
      </div>

      {/* Main nav */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 flex-shrink-0">
            <Image
              src="/logo.jpg"
              alt=""
              width={44}
              height={44}
              className="rounded-lg object-cover flex-shrink-0"
              priority
            />
            <div className="leading-none">
              <div className="font-bold text-gray-900 text-base whitespace-nowrap">We Repair Mac</div>
              {/*
                Hidden exactly where the desktop links appear. The nav row is
                capped at max-w-7xl, so widening the window buys no extra space
                — at every desktop width the row has the same ~1232px to fill,
                and this strapline is the widest thing in the logo block. Keeping
                it was what pushed the links into wrapping and let the CTA
                buttons overlap "Contact". It still shows below xl, where the
                links collapse into the burger menu and there is room to spare.
                Also hidden under 375px, where it pushed the burger off the screen.
              */}
              <div className="text-xs text-gray-500 font-normal whitespace-nowrap max-[374px]:hidden xl:hidden">Mac · Laptop · PC · Console · Data Recovery</div>
            </div>
          </Link>

          {/* Desktop navigation */}
          <div className="hidden xl:flex items-center gap-6 text-sm font-medium text-gray-600 whitespace-nowrap">
            <Link href="/" aria-current={pathname === '/' ? 'page' : undefined} className="hover:text-brand transition-colors aria-[current=page]:text-brand">Home</Link>

            <div
              className="relative"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setServicesOpen(false);
              }}
            >
              <button
                type="button"
                className="flex items-center gap-1 hover:text-brand transition-colors"
                aria-haspopup="true"
                aria-expanded={servicesOpen}
                onClick={() => setServicesOpen(true)}
                onKeyDown={(e) => { if (e.key === 'Escape') setServicesOpen(false); }}
              >
                Services
                <ChevronDownIcon className="w-3.5 h-3.5 text-gray-500" />
              </button>

              {servicesOpen && (
                <div className="absolute top-full left-0 pt-3 w-[640px]">
                  <div className="bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="grid grid-cols-4 gap-1 p-4">
                      {servicesByCategory.map(({ category, items }) => (
                        <div key={category}>
                          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 mb-1.5">
                            {category}
                          </div>
                          {items.map((s) => (
                            <Link
                              key={s.slug}
                              href={`/${s.slug}`}
                              className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors group"
                            >
                              <span className="text-sm flex-shrink-0" aria-hidden="true">{s.icon}</span>
                              <span className="font-medium text-gray-700 text-sm leading-snug group-hover:text-brand transition-colors">
                                {s.shortTitle}
                              </span>
                            </Link>
                          ))}
                        </div>
                      ))}
                    </div>
                    <Link
                      href="/remote-support"
                      className="flex items-center gap-3 px-6 py-3 hover:bg-gray-50 transition-colors group border-t border-gray-100"
                    >
                      <div className="w-8 h-8 bg-brand-50 rounded-lg flex items-center justify-center flex-shrink-0 text-sm" aria-hidden="true">🖥️</div>
                      <div>
                        <div className="font-medium text-gray-800 text-sm group-hover:text-brand transition-colors">Remote Support</div>
                        <div className="text-xs text-gray-500">Fixed today from £49 — no visit needed</div>
                      </div>
                    </Link>
                    <Link
                      href="/common-computer-problems-london"
                      className="flex items-center gap-3 px-6 py-3 hover:bg-gray-50 transition-colors group border-t border-gray-100"
                    >
                      <div className="w-8 h-8 bg-brand-50 rounded-lg flex items-center justify-center flex-shrink-0 text-sm" aria-hidden="true">🔎</div>
                      <div>
                        <div className="font-medium text-gray-800 text-sm group-hover:text-brand transition-colors">Common Problems</div>
                        <div className="text-xs text-gray-500">What your fault is, and what to try first</div>
                      </div>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link href="/areas-we-cover" aria-current={pathname === '/areas-we-cover' ? 'page' : undefined} className="hover:text-brand transition-colors aria-[current=page]:text-brand">Areas We Cover</Link>
            <Link href="/care-plans" aria-current={pathname === '/care-plans' ? 'page' : undefined} className="hover:text-brand transition-colors aria-[current=page]:text-brand">Care Plans</Link>
            <Link href="/about" aria-current={pathname === '/about' ? 'page' : undefined} className="hover:text-brand transition-colors aria-[current=page]:text-brand">About</Link>
            {showRepairs && (
              <Link href="/repairs" aria-current={pathname === '/repairs' ? 'page' : undefined} className="hover:text-brand transition-colors aria-[current=page]:text-brand">Real Repairs</Link>
            )}
            <Link href="/blog" aria-current={pathname === '/blog' ? 'page' : undefined} className="hover:text-brand transition-colors aria-[current=page]:text-brand">Blog</Link>
            <Link href="/faqs" aria-current={pathname === '/faqs' ? 'page' : undefined} className="hover:text-brand transition-colors aria-[current=page]:text-brand">FAQs</Link>
            <Link href="/contact" aria-current={pathname === '/contact' ? 'page' : undefined} className="hover:text-brand transition-colors aria-[current=page]:text-brand">Contact</Link>
          </div>

          <div className="hidden xl:flex items-center gap-3 flex-shrink-0">
            <Link href="/quote" aria-current={pathname === '/quote' ? 'page' : undefined} className="btn-outline px-4 py-2.5">Get a Quote</Link>
            <a href={PHONE_TEL} className="btn-accent px-5 py-2.5">
              <PhoneIcon className="w-4 h-4" />
              Call Now
            </a>
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            className="xl:hidden -mr-1 p-3 text-gray-600 hover:text-gray-900"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <XIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div id="mobile-menu" className="xl:hidden border-t border-gray-100 bg-white">
          <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1 text-sm font-medium text-gray-700">
            <Link href="/" aria-current={pathname === '/' ? 'page' : undefined} onClick={() => setMenuOpen(false)} className="py-2.5 hover:text-brand transition-colors">Home</Link>

            <div className="py-1">
              {servicesByCategory.map(({ category, items }) => (
                <div key={category} className="mb-3">
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 pt-2">{category}</div>
                  {items.map((s) => (
                    <Link
                      key={s.slug}
                      href={`/${s.slug}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 py-2 pl-2 hover:text-brand transition-colors"
                    >
                      <span className="text-base" aria-hidden="true">{s.icon}</span>
                      {s.shortTitle}
                    </Link>
                  ))}
                </div>
              ))}
              <Link href="/remote-support" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 py-2 pl-2 hover:text-brand transition-colors border-t border-gray-100 pt-3">
                <span className="text-base">🖥️</span>
                Remote Support
              </Link>
              <Link href="/common-computer-problems-london" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 py-2 pl-2 hover:text-brand transition-colors">
                <span className="text-base">🔎</span>
                Common Problems
              </Link>
            </div>

            <div className="border-t border-gray-100 pt-2 mt-1 flex flex-col gap-1">
              <Link href="/quote" aria-current={pathname === '/quote' ? 'page' : undefined} onClick={() => setMenuOpen(false)} className="py-2.5 font-semibold text-brand hover:text-brand-dark">Get a Quote</Link>
              <Link href="/areas-we-cover" aria-current={pathname === '/areas-we-cover' ? 'page' : undefined} onClick={() => setMenuOpen(false)} className="py-2.5 hover:text-brand">Areas We Cover</Link>
              <Link href="/care-plans" aria-current={pathname === '/care-plans' ? 'page' : undefined} onClick={() => setMenuOpen(false)} className="py-2.5 font-semibold text-brand hover:text-brand-dark">Care Plans</Link>
              <Link href="/about" aria-current={pathname === '/about' ? 'page' : undefined} onClick={() => setMenuOpen(false)} className="py-2.5 hover:text-brand">About</Link>
              {showRepairs && (
                <Link href="/repairs" aria-current={pathname === '/repairs' ? 'page' : undefined} onClick={() => setMenuOpen(false)} className="py-2.5 hover:text-brand">Real Repairs</Link>
              )}
              <Link href="/blog" aria-current={pathname === '/blog' ? 'page' : undefined} onClick={() => setMenuOpen(false)} className="py-2.5 hover:text-brand">Blog</Link>
              <Link href="/faqs" aria-current={pathname === '/faqs' ? 'page' : undefined} onClick={() => setMenuOpen(false)} className="py-2.5 hover:text-brand">FAQs</Link>
              <Link href="/contact" aria-current={pathname === '/contact' ? 'page' : undefined} onClick={() => setMenuOpen(false)} className="py-2.5 hover:text-brand">Contact</Link>
            </div>

            <a href={PHONE_TEL} className="btn-accent mt-3 justify-center py-3">
              <PhoneIcon className="w-4 h-4" />
              {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
