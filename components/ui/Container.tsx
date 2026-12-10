import type { ReactNode } from 'react';
import { cn } from './cn';

/** The site's content width and side padding (max-w-7xl, 16px / 24px gutters). */
export default function Container({ children, className, narrow = false }: { children: ReactNode; className?: string; narrow?: boolean }) {
  return <div className={cn('mx-auto px-4 sm:px-6', narrow ? 'max-w-3xl' : 'max-w-content', className)}>{children}</div>;
}
