import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from './cn';

/** White surface with border, soft navy shadow and hover lift. Pass href to make the whole card a link. */
export default function Card({ children, href, className }: { children: ReactNode; href?: string; className?: string }) {
  const cls = cn('card block', href && 'focus-visible:ring-2 focus-visible:ring-brand-600', className);
  return href ? (
    <Link href={href} className={cls}>
      {children}
    </Link>
  ) : (
    <div className={cls}>{children}</div>
  );
}
