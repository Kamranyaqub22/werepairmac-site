import type { ReactNode } from 'react';
import { cn } from './cn';

export type ContainerSize = 'page' | 'content' | 'reading' | 'form';

const SIZE: Record<ContainerSize, string> = {
  page: 'max-w-page', // 1280px: header, footer, grids
  content: 'max-w-content', // 1024px: two-column bands
  reading: 'max-w-reading', // 768px: blog, FAQs, legal
  form: 'max-w-form', // 672px: forms
};

/** Centred content column with the standard gutter (16px, 24px from 640px). */
export default function Container({ children, className, size = 'page' }: { children: ReactNode; className?: string; size?: ContainerSize }) {
  return <div className={cn('mx-auto px-4 sm:px-6', SIZE[size], className)}>{children}</div>;
}
