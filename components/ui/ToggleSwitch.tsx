'use client';

import { cn } from './cn';

/** Two or three side-by-side buttons that switch what is shown. The chosen one is filled navy. */
export default function ToggleSwitch<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  /** Names the group for screen readers. */
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} data-needs-js className={cn('flex flex-wrap gap-2 sm:gap-3', className)}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            'rounded-control border-2 border-brand px-4 sm:px-6 py-2.5 text-base font-semibold transition-colors duration-150',
            value === o.id ? 'bg-brand text-white' : 'bg-white text-brand hover:bg-brand-50',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
