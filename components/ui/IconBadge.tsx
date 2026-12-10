import type { ReactNode } from 'react';
import { cn } from './cn';

/** Round or square holder for a decorative icon in feature lists and trust strips. */
export default function IconBadge({
  children,
  tone = 'brand',
  size = 'md',
  shape = 'circle',
  className,
}: {
  children: ReactNode;
  tone?: 'brand' | 'solid' | 'accent' | 'on-dark';
  size?: 'sm' | 'md' | 'lg';
  shape?: 'circle' | 'square';
  className?: string;
}) {
  const tones = { brand: 'bg-brand-50 text-brand', solid: 'bg-brand text-white', accent: 'bg-accent-50 text-accent-600', 'on-dark': 'bg-white/10 text-white' };
  const sizes = { sm: 'w-8 h-8', md: 'w-10 h-10', lg: 'w-12 h-12' };
  return (
    <span aria-hidden="true" className={cn('inline-flex flex-shrink-0 items-center justify-center', shape === 'circle' ? 'rounded-full' : 'rounded-xl', tones[tone], sizes[size], className)}>
      {children}
    </span>
  );
}
