'use client';

import { useState } from 'react';
import { MapPinIcon } from '@/components/Icons';

interface LocationMapProps {
  name: string;
  postcode?: string;
}

/**
 * Google Maps embed that only loads when the visitor asks for it. The iframe
 * sets Google cookies, so it stays out of the page until a click (privacy,
 * and it keeps a heavy third-party frame off the initial load).
 */
export default function LocationMap({ name, postcode }: LocationMapProps) {
  const [show, setShow] = useState(false);
  const query = encodeURIComponent(`${name} ${postcode || ''} UK`.trim());

  return (
    <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-sm h-80 bg-gray-50">
      {show ? (
        <iframe
          title={`Map of ${name}`}
          src={`https://www.google.com/maps?q=${query}&output=embed`}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
          <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand">
            <MapPinIcon className="w-6 h-6" />
          </span>
          <p className="font-semibold text-gray-900">
            {name}
            {postcode ? ` (${postcode})` : ''}
          </p>
          <button type="button" onClick={() => setShow(true)} className="btn-outline">
            Show map
          </button>
          <p className="text-xs text-gray-600">
            Loads Google Maps, which may set cookies.{' '}
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${query}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand underline"
            >
              Open in Google Maps
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
