import { cn } from './cn';

/**
 * A discounted price: the full price crossed out, then the price to pay in bold.
 * Hidden labels tell screen reader users which is which. The size of the bold
 * price comes from `className`; the pair never wraps mid-price.
 */
export default function SalePrice({
  full,
  now,
  className,
  stackOnMobile = false,
}: {
  full: number;
  now: number;
  className?: string;
  /** Put the two prices on separate lines on phones, for narrow table cells. */
  stackOnMobile?: boolean;
}) {
  return (
    <span
      className={cn(
        'inline-flex gap-x-1.5',
        stackOnMobile ? 'flex-col sm:flex-row sm:items-baseline' : 'items-baseline',
        className,
      )}
    >
      {full !== now && (
        <span className="whitespace-nowrap text-gray-600 font-normal text-sm">
          <span className="sr-only">Original price </span>
          <s>£{full}</s>{' '}
        </span>
      )}
      <span className="whitespace-nowrap">
        <span className="sr-only">Discounted price </span>
        <strong className="font-bold text-gray-900">£{now}</strong>
      </span>
    </span>
  );
}
