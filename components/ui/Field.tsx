import { useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cn } from './cn';

type Base = { label: ReactNode; help?: ReactNode; error?: ReactNode; required?: boolean; className?: string };

function Shell({ id, label, help, error, required, className, children }: Base & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {required && (
          <span className="text-danger" aria-hidden="true">
            {' '}*
          </span>
        )}
      </label>
      {children}
      {help && !error && (
        <p id={`${id}-help`} className="mt-1.5 text-xs text-gray-600">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function describedBy(id: string, help?: ReactNode, error?: ReactNode) {
  return error ? `${id}-error` : help ? `${id}-help` : undefined;
}

/**
 * Labelled form controls. Every control gets a real <label for>, help text and
 * an error message wired up with aria-describedby / aria-invalid.
 */
export function Input({ label, help, error, required, className, id: idProp, ...rest }: Base & Omit<ComponentPropsWithoutRef<'input'>, 'className'>) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <Shell id={id} label={label} help={help} error={error} required={required} className={className}>
      <input id={id} required={required} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, help, error)} className="field-control" {...rest} />
    </Shell>
  );
}

export function Select({ label, help, error, required, className, id: idProp, children, ...rest }: Base & Omit<ComponentPropsWithoutRef<'select'>, 'className'>) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <Shell id={id} label={label} help={help} error={error} required={required} className={className}>
      <select id={id} required={required} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, help, error)} className="field-control" {...rest}>
        {children}
      </select>
    </Shell>
  );
}

export function Textarea({ label, help, error, required, className, id: idProp, ...rest }: Base & Omit<ComponentPropsWithoutRef<'textarea'>, 'className'>) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <Shell id={id} label={label} help={help} error={error} required={required} className={className}>
      <textarea id={id} required={required} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, help, error)} className={cn('field-control', 'resize-y')} {...rest} />
    </Shell>
  );
}
