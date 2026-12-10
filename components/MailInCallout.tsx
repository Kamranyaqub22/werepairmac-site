import { TruckIcon } from '@/components/Icons';
import Callout from '@/components/ui/Callout';

// Mail-in option for visitors outside the call-out area. Shown only on the
// service pages for workshop jobs (consoles, logic board, liquid damage, data
// recovery), below the London price guide, so it never competes with the
// home-visit offer at the top of the page.

/** Service slugs that show the Mac/specialist variant of the callout. */
export const MAIL_IN_SPECIALIST_SLUGS = [
  'macbook-logic-board-repair-london',
  'water-damage-repair-london',
  'data-recovery-london',
];

export default function MailInCallout({ variant }: { variant: 'console' | 'specialist' }) {
  const copy =
    variant === 'console'
      ? {
          heading: 'Outside our area? Post your console to us.',
          body: 'PS5 and Xbox HDMI port repairs by post from anywhere in the UK, with the cost confirmed before you post anything. Returned by insured Special Delivery with a 90-day warranty.',
        }
      : {
          heading: 'Outside our area? Post it to us.',
          body: 'We take this repair by post from anywhere in the UK. We inspect it when it arrives and quote before any work, then return it by insured Special Delivery.',
        };

  return (
    <section className="py-10 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <Callout
          as="h2"
          icon={<TruckIcon className="w-6 h-6" />}
          title={copy.heading}
          body={copy.body}
          href="/mail-in-repair"
          action="How mail-in works"
        />
      </div>
    </section>
  );
}
