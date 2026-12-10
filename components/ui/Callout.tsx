import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRightIcon } from '@/components/Icons';
import { cn } from './cn';

/**
 * Tinted brand box with an optional icon tile, a short heading, one sentence
 * and one action. Used for cross-sells (mail-in, remote support, care plans).
 * Only the box: the caller decides the surrounding section.
 */
export default function Callout({
  icon,
  title,
  body,
  href,
  action,
  actionVariant = 'outline',
  as: Heading = 'h3',
  className,
}: {
  icon?: ReactNode;
  title: ReactNode;
  body: ReactNode;
  href: string;
  action: ReactNode;
  actionVariant?: 'outline' | 'primary';
  as?: 'h2' | 'h3';
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-2xl bg-brand-50 border border-brand-100 p-6 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left',
        className,
      )}
    >
      {icon && (
        <span aria-hidden="true" className="w-12 h-12 rounded-xl bg-brand text-white flex items-center justify-center flex-shrink-0">
          {icon}
        </span>
      )}
      <div className="flex-1">
        <Heading className="font-bold text-gray-900 text-lg">{title}</Heading>
        <p className="text-base text-gray-600 mt-1">{body}</p>
      </div>
      <Link href={href} className={cn(actionVariant === 'primary' ? 'btn-primary' : 'btn-outline', 'py-3 px-6 whitespace-nowrap')}>
        {action} <ArrowRightIcon className="w-4 h-4" />
      </Link>
    </div>
  );
}
