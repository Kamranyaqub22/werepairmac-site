'use client';

import { usePathname } from 'next/navigation';

/**
 * Hides site chrome (header, footer, floating buttons) on pages that are meant
 * to stand alone. /scan is opened from a QR sticker on a phone, and the page
 * IS the call-to-action: a sticky header, a floating WhatsApp bubble and a
 * bottom call bar on top of it would just be three copies of its own buttons.
 */
export const STANDALONE_PATHS = ['/scan'];

export default function HideOnPaths({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? '';
  const hidden = STANDALONE_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  return hidden ? null : <>{children}</>;
}
