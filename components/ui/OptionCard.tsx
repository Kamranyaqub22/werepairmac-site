'use client';

import type { ReactNode } from 'react';
import { cn } from './cn';

/**
 * One choice in a radio group, shown as a card. A real radio input sits inside,
 * so arrow keys, screen readers and focus all work. Wrap a set in a <fieldset>.
 */
export default function OptionCard({
  name,
  value,
  checked,
  onSelect,
  children,
  className,
}: {
  name: string;
  value: string;
  checked: boolean;
  onSelect: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label
      className={cn(
        'relative block cursor-pointer rounded-card border-2 bg-white transition-colors duration-150',
        'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-600',
        checked ? 'border-accent-600' : 'border-brand-200 hover:border-brand-400',
        className,
      )}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={onSelect} className="sr-only" />
      {children}
    </label>
  );
}
