import type { ReactNode } from 'react';
import { cn } from './cn';

export type BadgeTone = 'brand' | 'accent' | 'success' | 'warning' | 'danger' | 'neutral';

const TONE: Record<BadgeTone, string> = {
  brand: 'bg-brand-50 text-brand',
  accent: 'bg-accent-50 text-accent-700',
  success: 'bg-success-light text-success-dark',
  warning: 'bg-warning-light text-warning-dark',
  danger: 'bg-danger-light text-danger-dark',
  neutral: 'bg-gray-100 text-gray-700',
};

/** Small pill label. All tones pass WCAG AA contrast. */
export default function Badge({ children, tone = 'brand', className }: { children: ReactNode; tone?: BadgeTone; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-pill px-3 py-1 text-xs font-semibold uppercase tracking-wide', TONE[tone], className)}>
      {children}
    </span>
  );
}
