import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from './cn';

/** White surface (radius 12px, gray-100 border). With href the whole card is one link. */
export default function Card({ children, href, className }: { children: ReactNode; href?: string; className?: string }) {
  const cls = cn('card block', className);
  return href ? (
    <Link href={href} className={cls}>
      {children}
    </Link>
  ) : (
    <div className={cls}>{children}</div>
  );
}
