import type { ReactNode } from 'react';
import Container, { type ContainerSize } from './Container';
import { cn } from './cn';

export type SectionTone = 'white' | 'muted' | 'brand' | 'brand-dark' | 'gradient';
export type SectionSize = 'compact' | 'default' | 'spacious';

const TONE: Record<SectionTone, string> = {
  white: 'bg-white',
  muted: 'bg-gray-50',
  brand: 'bg-brand text-white',
  'brand-dark': 'bg-brand-dark text-white',
  gradient: 'bg-hero-gradient text-white',
};

const SIZE: Record<SectionSize, string> = {
  compact: 'py-10 md:py-12', // strips, CTA bands
  default: 'py-14 md:py-20', // content sections
  spacious: 'py-20 md:py-28', // home hero
};

/** A full-width page band: background tone, vertical rhythm and a Container. */
export default function Section({
  children,
  tone = 'white',
  size = 'default',
  container = 'page',
  className,
  containerClassName,
  id,
  as: Tag = 'section',
  'aria-labelledby': labelledBy,
}: {
  children: ReactNode;
  tone?: SectionTone;
  size?: SectionSize;
  container?: ContainerSize;
  className?: string;
  containerClassName?: string;
  id?: string;
  as?: 'section' | 'div' | 'aside';
  'aria-labelledby'?: string;
}) {
  return (
    <Tag id={id} aria-labelledby={labelledBy} className={cn(TONE[tone], SIZE[size], className)}>
      <Container size={container} className={containerClassName}>
        {children}
      </Container>
    </Tag>
  );
}
