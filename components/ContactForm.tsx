'use client';

import { useEffect, useRef, useState } from 'react';
import { HoneypotField, ContactMethodField, PrivacyNote } from '@/components/EnquiryFields';
import { HONEYPOT_FIELD } from '@/lib/enquiry';
import { Input, Textarea } from '@/components/ui';
import { CheckIcon } from '@/components/Icons';
import { PHONE_DISPLAY, PHONE_TEL } from '@/lib/contact';

type Status = 'idle' | 'sending' | 'success' | 'error';

interface ContactFormProps {
  /** Tag prefixed to the device field so the inbox subject shows where the enquiry came from (e.g. "Mail-in"). */
  source?: string;
  devicePlaceholder?: string;
  areaPlaceholder?: string;
  messagePlaceholder?: string;
  submitLabel?: string;
}

export default function ContactForm({
  source,
  devicePlaceholder = 'e.g. MacBook Pro 2021 - cracked screen',
  areaPlaceholder = 'e.g. Kingston, KT1',
  messagePlaceholder = 'Any other information about the fault...',
  submitLabel = 'Send Request →',
}: ContactFormProps = {}) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  // When the form appeared — a submission seconds later is a script, not a person.
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  // Move focus to the confirmation so screen-reader users hear the result.
  const successRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (status === 'success') successRef.current?.focus();
  }, [status]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('sending');
    setError('');

    const form = e.currentTarget;
    const data = {
      name: (form.elements.namedItem('name') as HTMLInputElement).value,
      phone: (form.elements.namedItem('phone') as HTMLInputElement).value,
      email: (form.elements.namedItem('email') as HTMLInputElement).value,
      device: (source ? `[${source}] ` : '') + (form.elements.namedItem('device') as HTMLInputElement).value,
      area: (form.elements.namedItem('area') as HTMLInputElement).value,
      message: (form.elements.namedItem('body') as HTMLTextAreaElement).value,
      contactMethod: (form.elements.namedItem('contactMethod') as HTMLSelectElement).value,
      [HONEYPOT_FIELD]: (form.elements.namedItem(HONEYPOT_FIELD) as HTMLInputElement).value,
      startedAt: startedAt.current,
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setStatus('success');
        form.reset();
      } else {
        const json = await res.json();
        setError(json.error || 'Something went wrong. Please call us instead.');
        setStatus('error');
      }
    } catch {
      setError(`Network error. Please call us on ${PHONE_DISPLAY}.`);
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div className="bg-success-light border border-success-border rounded-xl p-8 text-center">
        <span aria-hidden="true" className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-success text-white">
          <CheckIcon className="w-6 h-6" />
        </span>
        <h3 ref={successRef} tabIndex={-1} className="text-lg font-bold text-success mb-2 outline-none">
          Request sent
        </h3>
        <p className="text-gray-700 text-sm">
          We&apos;ll get back to you within 30 minutes. If it&apos;s urgent, call{' '}
          <a href={PHONE_TEL} className="font-semibold text-brand underline">{PHONE_DISPLAY}</a>.
        </p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="mt-4 text-sm font-medium text-success underline hover:no-underline"
        >
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 relative">
      <HoneypotField />
      <div className="grid sm:grid-cols-2 gap-4">
        <Input label="Full name" type="text" name="name" required autoComplete="name" placeholder="John Smith" />
        <Input label="Phone number" type="tel" name="phone" required autoComplete="tel" inputMode="tel" placeholder="07700 900000" />
      </div>
      <Input label="Email address" type="email" name="email" autoComplete="email" placeholder="you@example.com" />
      <Input label="Device and fault" type="text" name="device" required placeholder={devicePlaceholder} />
      <Input label="Your area or postcode" type="text" name="area" required autoComplete="postal-code" placeholder={areaPlaceholder} />
      <ContactMethodField />
      <Textarea label="Additional details" name="body" rows={4} placeholder={messagePlaceholder} />

      {status === 'error' && (
        <div role="alert" className="bg-danger-light border border-danger-border rounded-lg px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'sending'}
        className="btn-primary w-full justify-center py-3 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {status === 'sending' ? 'Sending…' : submitLabel}
      </button>
      <PrivacyNote />
      <p className="text-xs text-gray-500 text-center">
        Or call directly:{' '}
        <a href={PHONE_TEL} className="text-brand font-semibold">
          {PHONE_DISPLAY}
        </a>
      </p>
    </form>
  );
}
