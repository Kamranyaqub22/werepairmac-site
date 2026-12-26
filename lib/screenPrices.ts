/**
 * MacBook screen prices — the ONLY place they are written down.
 *
 * The price picker, the price tables, the WhatsApp message and the structured
 * data on /macbook-screen-repair-london all read from this file.
 *
 * To change a price: edit the FULL price below (a number, no £ sign). The site
 * takes SCREEN_DISCOUNT off it everywhere. Use ASK to show "Ask us" instead.
 */

/** Pounds off every full price. */
export const SCREEN_DISCOUNT = 20;

export const ASK = 'ASK' as const;
export type FullPrice = number | typeof ASK;

export type ScreenType = 'premium' | 'original';
export type MacRange = 'air' | 'pro';

export interface ScreenModel {
  /** Model name without "MacBook Air/Pro", e.g. "13-inch M1, 2020". */
  model: string;
  /** Number(s) printed under the MacBook, e.g. "A2337". Must be unique: used as the key. */
  aNumber: string;
  premium: FullPrice;
  original: FullPrice;
}

const row = (model: string, aNumber: string, premium: FullPrice, original: FullPrice): ScreenModel => ({
  model, aNumber, premium, original,
});

export const SCREEN_MODELS: Record<MacRange, ScreenModel[]> = {
  //   model                       A-number                 Premium  Original Apple
  air: [
    row('13-inch M5, 2026',        'A3449',                 ASK,     619),
    row('13-inch M4, 2025',        'A3240',                 539,     619),
    row('13-inch M3, 2024',        'A3113',                 439,     619),
    row('13-inch M2, 2022',        'A2681',                 429,     619),
    row('13-inch M1, 2020',        'A2337',                 419,     519),
    row('13-inch Intel, 2020',     'A2179',                 389,     519),
    row('13-inch, 2018–2019',      'A1932',                 389,     519),
    row('13-inch, 2012–2017',      'A1466',                 ASK,     ASK),
    row('15-inch M5, 2026',        'A3448',                 ASK,     659),
    row('15-inch M4, 2025',        'A3241',                 ASK,     659),
    row('15-inch M3, 2024',        'A3114',                 469,     659),
    row('15-inch M2, 2023',        'A2941',                 469,     659),
  ],
  pro: [
    row('13-inch M1 or M2',        'A2338',                 429,     659),
    row('13-inch, 2020',           'A2251, A2289',          429,     ASK),
    row('13-inch, 2019',           'A2159',                 429,     ASK),
    row('13-inch, 2018–2019',      'A1989',                 429,     ASK),
    row('13-inch, 2016–2017',      'A1706, A1708',          ASK,     ASK),
    row('14-inch M5 range',        'A3434, A3426, A3427',   ASK,     ASK),
    row('14-inch M4 range',        'A3112, A3185, A3401',   719,     809),
    row('14-inch M3 range',        'A2918, A2992',          669,     809),
    row('14-inch M2, 2023',        'A2779',                 669,     809),
    row('14-inch M1, 2021',        'A2442',                 669,     809),
    row('15-inch, 2018–2019',      'A1990',                 ASK,     ASK),
    row('15-inch, 2016–2017',      'A1707',                 ASK,     ASK),
    row('16-inch M5 range',        'A3428, A3429',          ASK,     ASK),
    row('16-inch M4 range',        'A3186, A3403',          ASK,     899),
    row('16-inch M3 range',        'A2991',                 669,     899),
    row('16-inch M2, 2023',        'A2780',                 669,     899),
    row('16-inch M1, 2021',        'A2485',                 669,     899),
    row('16-inch Intel, 2019',     'A2141',                 639,     ASK),
  ],
};

/** What the picker shows when the page opens, and when each range is first chosen. */
export const DEFAULT_RANGE: MacRange = 'air';
export const DEFAULT_MODEL: Record<MacRange, string> = { air: 'A2337', pro: 'A2338' };

export const RANGE_NAME: Record<MacRange, string> = { air: 'MacBook Air', pro: 'MacBook Pro' };

export const SCREEN_TYPES: { id: ScreenType; name: string; blurb: string }[] = [
  { id: 'premium', name: 'Premium', blurb: 'High-grade replacement, best value' },
  { id: 'original', name: 'Original Apple', blurb: 'Genuine Apple display' },
];

export function discounted(full: number): number {
  return full - SCREEN_DISCOUNT;
}

/**
 * Dearest Premium screen after the discount. The top of the general "£180 to …"
 * MacBook screen range on the other pages, the quote tool and the blog.
 */
export const MAX_PREMIUM_SCREEN_PRICE = Math.max(
  ...Object.values(SCREEN_MODELS).flat().flatMap((m) => (m.premium === ASK ? [] : [discounted(m.premium)])),
);

const ALL_PRICES = Object.values(SCREEN_MODELS)
  .flat()
  .flatMap((m) => [m.premium, m.original])
  .flatMap((full) => (full === ASK ? [] : [discounted(full)]));

/** Cheapest and dearest screen of either type, after the discount. */
export const SCREEN_PRICE_RANGE = { min: Math.min(...ALL_PRICES), max: Math.max(...ALL_PRICES) };

/** The pre-filled WhatsApp message for a model and screen type. */
export function screenWhatsAppMessage(range: MacRange, item: ScreenModel, type: ScreenType): string {
  const typeName = SCREEN_TYPES.find((t) => t.id === type)!.name;
  const full = item[type];
  const price =
    full === ASK
      ? `I would like the £${SCREEN_DISCOUNT} off offer.`
      : `Guide price on your site: £${discounted(full)} with £${SCREEN_DISCOUNT} off.`;
  return `Hi, I would like a screen for my ${RANGE_NAME[range]} ${item.model} (${item.aNumber}). Screen type: ${typeName}. ${price}`;
}

/**
 * Link to the visit request form with the chosen screen filled in. Uses the
 * part after # so search engines see one /quote page, not one per model.
 */
export function screenRequestHref(item: ScreenModel, type: ScreenType): string {
  return `/quote#screen=${item.aNumber.split(',')[0]}&type=${type}`;
}

/** Reads screenRequestHref's # back into form text. Null for anything else. */
export function screenRequestFromHash(hash: string): { device: string; estimate: string } | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const aNumber = params.get('screen');
  const type = SCREEN_TYPES.find((t) => t.id === params.get('type'));
  if (!aNumber || !type) return null;
  for (const range of Object.keys(SCREEN_MODELS) as MacRange[]) {
    const item = SCREEN_MODELS[range].find((m) => m.aNumber.split(', ').includes(aNumber));
    if (!item) continue;
    const full = item[type.id];
    return {
      device: `${RANGE_NAME[range]} ${item.model} (${item.aNumber}), ${type.name} screen`,
      estimate:
        full === ASK
          ? `Ask us, with £${SCREEN_DISCOUNT} off`
          : `£${discounted(full)} fitted (£${full} with £${SCREEN_DISCOUNT} off)`,
    };
  }
  return null;
}
