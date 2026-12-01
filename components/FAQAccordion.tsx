'use client';

import { useId, useState } from 'react';

interface FAQItem {
  q: string;
  a: string;
}

interface FAQAccordionProps {
  items: FAQItem[];
}

export default function FAQAccordion({ items }: FAQAccordionProps) {
  const [open, setOpen] = useState<number | null>(null);
  const baseId = useId();

  return (
    <div className="divide-y divide-gray-200 border border-gray-200 rounded-xl overflow-hidden">
      {items.map((item, i) => {
        const isOpen = open === i;
        const panelId = `${baseId}-faq-${i}`;
        return (
          <div key={i} className="bg-white">
            <button
              type="button"
              className="w-full flex items-center justify-between px-6 py-4 text-left font-semibold text-gray-900 hover:bg-gray-50 transition-colors"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpen(isOpen ? null : i)}
            >
              <span>{item.q}</span>
              <span className="ml-4 text-brand text-lg" aria-hidden="true">{isOpen ? '−' : '+'}</span>
            </button>
            {/* Always rendered so the answer is in the server HTML for Google and
                other crawlers (it used to be mounted only when opened, so the page
                source showed questions with no answers). `hidden` just collapses it. */}
            <div
              id={panelId}
              hidden={!isOpen}
              className="px-6 pb-5 text-gray-600 text-sm leading-relaxed"
            >
              {item.a}
            </div>
          </div>
        );
      })}
    </div>
  );
}
