/**
 * The business's contact details — the ONLY place they are written down.
 *
 * Import these instead of typing the number, WhatsApp link or email address.
 * Changing a value here changes it across the whole site (pages, schema,
 * metadata, emails, llms.txt).
 *
 * PHONE_DISPLAY matches how Google shows the number on the Business Profile
 * ("07378 349222", Google's libphonenumber UK national format). Keep it that way
 * so the site, Google and directories (Yell, Trustpilot) read identically.
 */

/** As shown to people: "07378 349222". */
export const PHONE_DISPLAY = '07378 349222';

/** For href: <a href={PHONE_TEL}>. */
export const PHONE_TEL = 'tel:07378349222';

/** International format for structured data (schema.org telephone). */
export const PHONE_E164 = '+447378349222';

/** WhatsApp chat link with no message. Add `?text=…` or use whatsappLink(). */
export const WHATSAPP_URL = 'https://wa.me/447378349222';

/** WhatsApp chat link with a pre-filled message (plain text; encoded here). */
export function whatsappLink(message: string): string {
  return `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
}

export const EMAIL = 'info@werepairmac.co.uk';

/** For href: <a href={EMAIL_HREF}>. */
export const EMAIL_HREF = `mailto:${EMAIL}`;
