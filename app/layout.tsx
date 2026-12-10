import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import LocalBusinessSchema from '@/components/LocalBusinessSchema';
import WhatsAppButton from '@/components/WhatsAppButton';
import MobileCTABar from '@/components/MobileCTABar';
import CookieConsent from '@/components/CookieConsent';
import CallTracking from '@/components/CallTracking';
import HideOnPaths from '@/components/HideOnPaths';
import { hasCaseStudies } from '@/lib/caseStudies';
import { PHONE_DISPLAY } from '@/lib/contact';

// `variable` exposes the font as --font-inter, which resolves to
// "'Inter', 'Inter Fallback'". The fallback face carries size-adjusted metrics
// so text does not jump when the webfont swaps in (no layout shift).
const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });

export const metadata: Metadata = {
  title: {
    default: 'Mac & Laptop Repair London | We Come To You | We Repair Mac',
    template: '%s | We Repair Mac',
  },
  description:
    `London's mobile Mac, laptop & console repair service. Same-day home or office visits, no shop needed. No fix, no fee. Call ${PHONE_DISPLAY}.`,
  // NOTE: no `keywords`. Google has ignored meta keywords since 2009 and Bing
  // treats a stuffed list as a spam signal. It was previously emitted identically
  // on all 251 pages, which is pure downside.
  authors: [{ name: 'We Repair Mac Call Out' }],
  creator: 'We Repair Mac Call Out',
  publisher: 'We Repair Mac Call Out',
  metadataBase: new URL('https://www.werepairmac.co.uk'),
  alternates: {
    canonical: 'https://www.werepairmac.co.uk',
  },
  openGraph: {
    type: 'website',
    locale: 'en_GB',
    url: 'https://www.werepairmac.co.uk',
    siteName: 'We Repair Mac Call Out',
    title: 'Mac & Laptop Repair London | We Come To You | We Repair Mac',
    description:
      `Same-day Mac, laptop, PC and console repairs across Greater London. No fix, no fee. Call ${PHONE_DISPLAY}.`,
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'We Repair Mac - London Mac, Laptop & Console Repair',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mac & Laptop Repair London | We Come To You | We Repair Mac',
    description: 'Same-day Mac, laptop, PC and console repairs across Greater London. No fix, no fee.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  // Site-ownership verification. Bing Webmaster Tools reads the msvalidate.01
  // meta tag; set BING_SITE_VERIFICATION in the environment to emit it.
  ...(process.env.BING_SITE_VERIFICATION
    ? {
        verification: {
          other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION },
        },
      }
    : {}),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-GB" className={`${inter.variable} ${inter.className}`}>
      <head>
        <LocalBusinessSchema />
        <meta name="geo.region" content="GB-LND" />
        <meta name="geo.placename" content="London" />
        <meta name="geo.position" content="51.404;-0.257" />
        <meta name="ICBM" content="51.404, -0.257" />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-modal focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-brand focus:shadow-lg"
        >
          Skip to content
        </a>
        <HideOnPaths>
          <Header showRepairs={hasCaseStudies()} />
        </HideOnPaths>
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <HideOnPaths>
          <Footer />
          {/* Spacer so the fixed mobile bar never hides the footer's last row */}
          <div className="h-16 sm:hidden print:hidden" aria-hidden="true" />
          <WhatsAppButton />
          <MobileCTABar />
        </HideOnPaths>

        {/* Google Analytics 4 — loaded only after cookie consent */}
        <CookieConsent />
        {/* Reports phone taps to GA4; silent until consent loads gtag */}
        <CallTracking />
      </body>
    </html>
  );
}
