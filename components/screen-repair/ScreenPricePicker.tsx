'use client';

import { useState } from 'react';
import { Button, OptionCard, SalePrice, ToggleSwitch } from '@/components/ui';
import { ArrowRightIcon, PhoneIcon, WhatsAppIcon } from '@/components/Icons';
import { PHONE_DISPLAY, PHONE_TEL, whatsappLink } from '@/lib/contact';
import {
  ASK, DEFAULT_MODEL, DEFAULT_RANGE, RANGE_NAME, SCREEN_MODELS, SCREEN_TYPES,
  discounted, screenRequestHref, screenWhatsAppMessage, type FullPrice, type MacRange, type ScreenType,
} from '@/lib/screenPrices';

function Price({ full, className }: { full: FullPrice; className?: string }) {
  return full === ASK ? (
    <span className={`font-bold text-gray-900 ${className ?? ''}`}>Ask us</span>
  ) : (
    <SalePrice full={full} now={discounted(full)} className={className} />
  );
}

/** Pick a MacBook and a screen type, see the guide price, send it on WhatsApp. */
export default function ScreenPricePicker() {
  const [range, setRange] = useState<MacRange>(DEFAULT_RANGE);
  // One remembered choice per range, so switching Air/Pro and back keeps it.
  const [chosen, setChosen] = useState(DEFAULT_MODEL);
  const [type, setType] = useState<ScreenType>('premium');

  const models = SCREEN_MODELS[range];
  const item = models.find((m) => m.aNumber === chosen[range]) ?? models[0];
  const typeName = SCREEN_TYPES.find((t) => t.id === type)!.name;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10 items-start">
      <div className="min-w-0 space-y-8">
        <fieldset className="min-w-0">
          <legend>
            <h2 className="section-heading">Which MacBook do you have?</h2>
          </legend>
          <ToggleSwitch
            className="mt-4"
            label="MacBook range"
            options={[{ id: 'air', label: RANGE_NAME.air }, { id: 'pro', label: RANGE_NAME.pro }]}
            value={range}
            onChange={setRange}
          />
          <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-2 sm:gap-3">
            {models.map((m) => (
              <OptionCard
                key={m.aNumber}
                name="macbook-model"
                value={m.aNumber}
                checked={m.aNumber === item.aNumber}
                onSelect={() => setChosen({ ...chosen, [range]: m.aNumber })}
                className="px-3 py-2.5 sm:px-4 sm:py-3"
              >
                <span className="block text-sm sm:text-base font-semibold text-gray-900 leading-snug">{m.model}</span>
                <span className="block text-sm text-gray-600 mt-0.5">{m.aNumber}</span>
              </OptionCard>
            ))}
          </div>
        </fieldset>

        <fieldset className="min-w-0">
          <legend>
            <h2 className="section-heading">Which type of screen would you like?</h2>
          </legend>
          <div className="mt-4 grid sm:grid-cols-2 gap-2 sm:gap-3">
            {SCREEN_TYPES.map((t) => (
              <OptionCard
                key={t.id}
                name="screen-type"
                value={t.id}
                checked={t.id === type}
                onSelect={() => setType(t.id)}
                className="px-4 py-3"
              >
                <span className="block text-base font-semibold text-gray-900">{t.name}</span>
                <span className="block text-sm text-gray-600 mt-0.5">{t.blurb}</span>
                <span className="block mt-2">
                  <Price full={item[t.id]} className="text-xl" />
                </span>
              </OptionCard>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="rounded-panel border border-brand-100 bg-white shadow-sm p-6 lg:sticky lg:top-32">
        <div aria-live="polite" aria-atomic="true">
          <h3 className="text-base font-semibold text-gray-900">Your guide price, fitted</h3>
          <p className="mt-2">
            <Price full={item[type]} className="text-4xl" />
          </p>
          <p className="mt-3 font-semibold text-gray-900">
            {RANGE_NAME[range]} {item.model} <span className="font-normal text-gray-600">({item.aNumber})</span>
          </p>
          <p className="text-gray-700">{typeName} screen</p>
        </div>
        <p className="mt-4 text-sm text-gray-600 leading-relaxed">
          Includes the screen and fitting at your home or office. We test your MacBook first and confirm the exact
          price before ordering a part or opening anything.
        </p>
        <div className="mt-5 grid gap-3">
          <Button variant="whatsapp" href={whatsappLink(screenWhatsAppMessage(range, item, type))} className="justify-center">
            <WhatsAppIcon className="w-5 h-5 flex-shrink-0" /> Send this on WhatsApp
          </Button>
          <Button variant="primary" href={screenRequestHref(item, type)} className="justify-center">
            Request a visit online <ArrowRightIcon className="w-4 h-4" />
          </Button>
          <Button variant="outline" href={PHONE_TEL} data-call-source="screen-price-picker" className="justify-center">
            <PhoneIcon className="w-4 h-4" /> Call {PHONE_DISPLAY}
          </Button>
        </div>
      </div>
    </div>
  );
}
