'use client';

import { useState } from 'react';
import { SalePrice, ToggleSwitch } from '@/components/ui';
import {
  ASK, DEFAULT_RANGE, RANGE_NAME, SCREEN_MODELS, SCREEN_TYPES,
  discounted, type FullPrice, type MacRange,
} from '@/lib/screenPrices';

const RANGES: MacRange[] = ['air', 'pro'];

function Cell({ full }: { full: FullPrice }) {
  return (
    <td className="px-2 sm:px-5 py-3 align-top text-base">
      {full === ASK ? (
        <span className="whitespace-nowrap text-gray-700">Ask us</span>
      ) : (
        <SalePrice full={full} now={discounted(full)} stackOnMobile />
      )}
    </td>
  );
}

/**
 * Both tables are always in the HTML, so every model number and price is
 * indexable. The switch only adds or removes `hidden`.
 */
export default function ScreenPriceTables() {
  const [shown, setShown] = useState<MacRange>(DEFAULT_RANGE);

  return (
    <>
      <ToggleSwitch
        label="Price table to show"
        options={RANGES.map((id) => ({ id, label: RANGE_NAME[id] }))}
        value={shown}
        onChange={setShown}
      />
      {RANGES.map((range) => (
        <div key={range} hidden={shown !== range} className="mt-6">
          <h3 id={`${range}-screen-prices`} className="text-xl font-bold text-gray-900 mb-3">
            {RANGE_NAME[range]} screen prices
          </h3>
          <div className="rounded-card border border-gray-200 overflow-hidden bg-white">
            <table aria-labelledby={`${range}-screen-prices`} className="w-full text-left">
              <thead className="bg-brand-50 text-sm text-gray-900">
                <tr>
                  <th scope="col" className="px-3 sm:px-5 py-3 font-semibold">Model</th>
                  {SCREEN_TYPES.map((t) => (
                    <th key={t.id} scope="col" className="px-2 sm:px-5 py-3 font-semibold">{t.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SCREEN_MODELS[range].map((m) => (
                  <tr key={m.aNumber} className="border-t border-gray-100 even:bg-gray-50">
                    <th scope="row" className="px-3 sm:px-5 py-3 align-top font-semibold text-gray-900">
                      {m.model}
                      <span className="block text-sm font-normal text-gray-600">{m.aNumber}</span>
                    </th>
                    {SCREEN_TYPES.map((t) => <Cell key={t.id} full={m[t.id]} />)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </>
  );
}
