'use client';

import { useEffect, useState } from 'react';

/**
 * Reports which /scan buttons people use (GA4 `scan_action`), so it is
 * possible to tell whether stickers bring calls, WhatsApps or saved contacts.
 * One delegated listener over every [data-scan-action] element, so the page
 * itself stays a server component. Phone taps are already counted site-wide by
 * <CallTracking />; this adds the rest. Silent until cookies are accepted.
 */
export function ScanActionTracking() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const el = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-scan-action]') : null;
      if (!el || typeof window.gtag !== 'function') return;
      window.gtag('event', 'scan_action', {
        action: el.dataset.scanAction,
        // ?src=sticker / ?src=card — which printed code brought them here.
        scan_source: new URLSearchParams(window.location.search).get('src') ?? 'direct',
        transport_type: 'beacon',
      });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}

/**
 * "Share with a friend": the phone's own share sheet where it exists (every
 * modern iPhone and Android), copying the link everywhere else.
 */
export function ShareButton({ url, title, text }: { url: string; title: string; text: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ url, title, text });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* the person closed the share sheet — nothing to do */
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      data-scan-action="share"
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" />
        <path d="M16 6l-4-4-4 4" />
        <path d="M12 2v14" />
      </svg>
      <span aria-live="polite">{copied ? 'Link copied' : 'Share our details'}</span>
    </button>
  );
}
