import type { ReactNode } from 'react';
import Container from './Container';
import { cn } from './cn';

export type SectionTone = 'white' | 'muted' | 'brand';

const TONE: Record<SectionTone, string> = {
  white: 'bg-white',
  muted: 'bg-gray-50',
  brand: 'bg-hero-gradient text-white',
};

/**
 * A full-width page band. Alternate `white` and `muted` down the page; use
 * `brand` for heroes and the closing call-to-action band. Standard padding is py-14.
 */
export default function Section({
  children,
  tone = 'white',
  className,
  containerClassName,
  narrow,
  id,
  divider = false,
  as: Tag = 'section',
  ...aria
}: {
  children: ReactNode;
  tone?: SectionTone;
  className?: string;
  containerClassName?: string;
  narrow?: boolean;
  id?: string;
  divider?: boolean;
  as?: 'section' | 'div' | 'aside';
  'aria-labelledby'?: string;
}) {
  return (
    <Tag id={id} className={cn(TONE[tone], 'py-14', divider && 'border-t border-gray-100', className)} {...aria}>
      <Container narrow={narrow} className={containerClassName}>
        {children}
      </Container>
    </Tag>
  );
}
