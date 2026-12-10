import { WHATSAPP_URL } from '@/lib/contact';

// Mail-in repair service: one source for the steps and rules, used by
// the /mail-in-repair page and the callout on console service pages.
//
// Mail-in exists for customers outside our call-out area, chiefly console HDMI
// port repairs, where a collection and return used to mean hours of driving.
// It is deliberately NOT promoted as an alternative to the London home visit:
// the on-site service stays the headline everywhere else on the site.

// No price is published for mail-in: the owner confirms the cost with each
// customer before anything is posted. Do not add a figure back to the page,
// its metadata or the console-page callout.

export const MAIL_IN_WHATSAPP =
  `${WHATSAPP_URL}?text=Hi%2C%20I%27d%20like%20to%20post%20my%20console%20in%20for%20an%20HDMI%20repair`;

export const mailInConsoles = [
  'PlayStation 5 (disc and digital, original and Slim)',
  'Xbox Series X and Series S',
  'Xbox One, One S and One X',
];

export const mailInOtherRepairs = [
  { title: 'MacBook logic board repair', desc: 'No power, no image, short circuits and board-level faults.' },
  { title: 'Liquid damage', desc: 'Corrosion cleaning and board repair after a spill.' },
  { title: 'Data recovery', desc: 'Getting files back from dead Macs, laptops and drives.' },
  { title: 'Console board faults', desc: 'No power, overheating and other faults beyond the HDMI port.' },
];

export const mailInSteps = [
  {
    title: 'Message us first',
    desc: 'Fill in the form, call or WhatsApp with your device and the fault. We confirm it is a repair we can do by post, and send you our address with a job reference.',
  },
  {
    title: 'Post it to us',
    desc: 'Pack it well and send it with a tracked, insured service. Write your job reference on a note inside the box. Send the device only: keep controllers, chargers, stands and cables.',
  },
  {
    title: 'We repair and test it',
    desc: 'We photograph the parcel when it arrives. HDMI ports are replaced and tested on a real display. For anything else, or damage beyond the port, we call you with a quote before doing any work.',
  },
  {
    title: 'Back to you, insured',
    desc: 'Once you have paid by bank transfer, we post it back by tracked and insured Royal Mail Special Delivery, with our 90-day warranty.',
  },
];

export const mailInPacking = [
  'Use a sturdy box with at least 5cm of padding on every side. The original console box inside an outer box is ideal.',
  'Wrap the device in bubble wrap, or failing that clean towels. It must not move when you shake the box.',
  'Send the device only: no controllers, stands or cables. Remove any disc from a console drive.',
  'Use a tracked and insured service. We recommend Royal Mail Special Delivery Guaranteed by 1pm, which includes compensation cover that comfortably covers a console. For a MacBook, choose extra cover to match its value.',
  'Keep your proof of postage and tracking number until the console is back with you.',
];
