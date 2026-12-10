import Link from 'next/link';
import { HONEYPOT_FIELD, CONTACT_METHODS } from '@/lib/enquiry';
import { Select } from '@/components/ui';

/**
 * A field real visitors never see or reach. Form-filling bots tend to complete
 * every input they find, so anything typed here marks the submission as spam
 * (see lib/enquiry.ts). Hidden off-screen rather than display:none, which some
 * bots know to skip, and kept out of the tab order and the accessibility tree.
 */
export function HoneypotField() {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
      <label>
        Leave this empty
        <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

/** "Best way to reach you" select, shared by the contact and quote forms. */
export function ContactMethodField() {
  return (
    <Select label="Best way to reach you" name="contactMethod" defaultValue="">
      <option value="">No preference</option>
      {CONTACT_METHODS.map((m) => (
        <option key={m} value={m}>
          {m}
        </option>
      ))}
    </Select>
  );
}

export function PrivacyNote() {
  return (
    <p className="text-xs text-gray-500 text-center">
      We only use your details to reply about your repair.{' '}
      <Link href="/privacy" className="underline hover:text-gray-600">
        Privacy policy
      </Link>
    </p>
  );
}
