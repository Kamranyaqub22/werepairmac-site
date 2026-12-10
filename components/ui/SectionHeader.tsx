import type { ReactNode } from 'react';
import { cn } from './cn';

/** Eyebrow + h2 + intro paragraph, the standard opener for a page section. */
export default function SectionHeader({
  eyebrow,
  title,
  intro,
  align = 'left',
  id,
  onDark = false,
  as: Heading = 'h2',
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  align?: 'left' | 'center';
  id?: string;
  onDark?: boolean;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}) {
  return (
    <div className={cn('mb-8', align === 'center' && 'text-center mx-auto max-w-2xl', className)}>
      {eyebrow && <p className={cn('eyebrow mb-2', onDark && 'text-accent-300')}>{eyebrow}</p>}
      <Heading id={id} className={cn('section-heading', onDark && 'text-white')}>
        {title}
      </Heading>
      {intro && <p className={cn('lead mt-3', onDark && 'text-blue-100')}>{intro}</p>}
    </div>
  );
}
