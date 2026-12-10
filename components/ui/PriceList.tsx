import { formatRange } from '@/lib/quotes';

export interface PriceListItem {
  key: string;
  label: string;
  /** Shown after the label in grey, e.g. the device when a list mixes devices. */
  sublabel?: string;
  note?: string;
  remoteFixable?: boolean;
  min: number;
  max: number;
}

/**
 * Striped list of repair prices: label and notes on the left, the price range
 * on the right. Server component, so the figures are in the HTML and indexable.
 * Used by ServicePriceGuide and /repair-costs-london — use it for any new price table.
 */
export default function PriceList({ items }: { items: PriceListItem[] }) {
  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden bg-white">
      {items.map((item, i) => (
        <div
          key={item.key}
          className={`flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 sm:px-5 py-4 ${
            i % 2 ? 'bg-gray-50/60' : 'bg-white'
          }`}
        >
          <div className="min-w-0">
            <span className="font-semibold text-gray-900">{item.label}</span>
            {item.sublabel && <span className="text-gray-500 text-sm"> · {item.sublabel}</span>}
            {item.note && <p className="text-sm text-gray-500 mt-0.5 leading-snug">{item.note}</p>}
            {item.remoteFixable && (
              <p className="text-sm text-gray-500 mt-0.5 leading-snug">
                Often fixable remotely the same day, with no visit needed.
              </p>
            )}
          </div>
          <div className="font-bold text-brand whitespace-nowrap">{formatRange(item)}</div>
        </div>
      ))}
    </div>
  );
}
