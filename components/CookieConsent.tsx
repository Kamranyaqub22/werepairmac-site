'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { STANDALONE_PATHS } from './HideOnPaths';

const STORAGE_KEY = 'wrm-cookie-consent';
const GA_ID = 'G-53GRHDW428';
// Microsoft Clarity project id — set NEXT_PUBLIC_CLARITY_ID in .env.local.
// Left empty, Clarity simply never loads.
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID;

type Consent = 'accepted' | 'declined';

/**
 * GDPR-friendly consent gate for our analytics tools.
 *
 * Google Analytics 4 and Microsoft Clarity are opt-in: their scripts are only
 * injected AFTER the visitor clicks "Accept". Until a choice is stored in
 * localStorage the banner shows and no analytics cookies are set. Declining is
 * remembered and never loads either tool.
 */
export default function CookieConsent() {
  const [consent, setConsent] = useState<Consent | null>(null);
  const [ready, setReady] = useState(false);
  const pathname = usePathname() ?? '';
  // Standalone pages (/scan) get a slim one-line banner so it never hides
  // the main call / WhatsApp buttons. Consent is still opt-in.
  const compact = STANDALONE_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'accepted' || stored === 'declined') {
        setConsent(stored);
      }
    } catch {
      /* localStorage unavailable (private mode) — treat as no choice yet */
    }
    setReady(true);
  }, []);

  const choose = (value: Consent) => {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* ignore write failures */
    }
    setConsent(value);
  };

  return (
    <>
      {/* GA4 loads only once the visitor has accepted */}
      {consent === 'accepted' && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
          <Script
            id="ga4-init"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_ID}');
              `,
            }}
          />

          {/* Microsoft Clarity — heatmaps & session replay, consent-gated */}
          {CLARITY_ID && (
            <Script
              id="clarity-init"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  (function(c,l,a,r,i,t,y){
                    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
                  })(window, document, "clarity", "script", "${CLARITY_ID}");
                `,
              }}
            />
          )}
        </>
      )}

      {/* Consent banner — only shown before a choice is made. A slim full-width
          bar: on phones it sits just above the sticky Call/Quote bar (which is
          only on pages with site chrome); it layers above floating buttons. */}
      {ready && consent === null && (
        <div
          role="region"
          aria-label="Cookie consent"
          className={`print:hidden fixed inset-x-0 z-consent bg-gray-950/95 backdrop-blur border-t border-gray-800 ${
            compact ? 'bottom-0 pb-[env(safe-area-inset-bottom)]' : 'bottom-[4.25rem] sm:bottom-0 sm:pb-[env(safe-area-inset-bottom)]'
          }`}
        >
          <div className={`mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-3 ${compact ? 'max-w-md' : 'max-w-page'}`}>
            <p className="text-xs sm:text-sm leading-snug flex-1 text-gray-300">
              {compact ? (
                <>
                  Analytics cookies?{' '}
                  <Link href="/cookies" className="text-white underline">
                    Details
                  </Link>
                </>
              ) : (
                <>
                  We use cookies to run this site and, with your permission, analytics (Google Analytics and Microsoft
                  Clarity).{' '}
                  <Link href="/cookies" className="text-white font-semibold underline hover:no-underline">
                    Cookie policy
                  </Link>
                </>
              )}
            </p>
            <button
              type="button"
              onClick={() => choose('declined')}
              className="h-11 px-3 sm:px-4 flex-shrink-0 rounded-lg text-sm font-semibold border border-gray-700 text-gray-200 hover:bg-gray-800 transition-colors"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={() => choose('accepted')}
              className="h-11 px-4 sm:px-5 flex-shrink-0 rounded-lg text-sm font-semibold bg-brand-light text-white hover:bg-brand transition-colors"
            >
              Accept
            </button>
          </div>
        </div>
      )}
    </>
  );
}
