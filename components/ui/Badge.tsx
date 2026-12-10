import type { ReactNode } from 'react';
import { cn } from './cn';

export type BadgeTone = 'brand' | 'accent' | 'success' | 'warning' | 'danger' | 'neutral' | 'solid-accent';

// Every tone passes WCAG AA for 12px text.
const TONE: Record<BadgeTone, string> = {
  brand: 'bg-brand-50 text-brand',
  accent: 'bg-accent-50 text-accent-700',
  success: 'bg-success-light text-success',
  warning: 'bg-warning-light text-warning',
  danger: 'bg-danger-light text-danger',
  neutral: 'bg-gray-100 text-gray-700',
  'solid-accent': 'bg-accent-600 text-white',
};

/** Small pill label for categories, steps and statuses. Replaces ad hoc `.tag` overrides. */
export default function Badge({ children, tone = 'brand', className }: { children: ReactNode; tone?: BadgeTone; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide', TONE[tone], className)}>
      {children}
    </span>
  );
}
