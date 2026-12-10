'use client';

import { useState, useEffect } from 'react';
import { WhatsAppIcon } from '@/components/Icons';
import { WHATSAPP_URL } from '@/lib/contact';

export default function WhatsAppButton() {
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    // Show prompt after 4 seconds to grab attention specifically for emergencies
    const timer = setTimeout(() => setShowPrompt(true), 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <aside aria-label="WhatsApp chat" className="print:hidden fixed bottom-24 sm:bottom-6 left-4 sm:left-6 z-floating flex flex-col items-start gap-3 transition-all duration-300">
      {/* Aggressive Interactive Chat Prompt */}
      {showPrompt && (
        <div className="relative bg-white rounded-2xl shadow-lg p-4 w-64 border border-gray-100 motion-safe:animate-[bounce_1s_ease-in-out]">
          <button
            type="button"
            onClick={() => setShowPrompt(false)}
            className="absolute -top-3 -left-3 w-11 h-11 flex items-center justify-center"
            aria-label="Close WhatsApp message"
          >
            <span aria-hidden="true" className="bg-white border border-gray-200 w-7 h-7 rounded-full text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors flex items-center justify-center font-bold shadow-sm">
              ×
            </span>
          </button>
          <a href={`${WHATSAPP_URL}?text=Hi%2C%20I%20have%20an%20urgent%20repair%20enquiry`} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 group">
            <div className="relative mt-1 flex-shrink-0">
              <span className="flex h-3 w-3 relative">
                <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
              </span>
            </div>
            <div>
              <p className="text-gray-900 font-bold text-sm mb-0.5 leading-tight group-hover:text-brand transition-colors">Laptop Emergency?</p>
              <p className="text-gray-600 text-xs leading-snug">Chat directly with a London engineer now for a quick 60-second quote.</p>
            </div>
          </a>
        </div>
      )}

      <a
        href={`${WHATSAPP_URL}?text=Hi%2C%20I%20need%20help%20with%20a%20Mac%20or%20laptop%20repair`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Engineer: chat with us on WhatsApp"
        className="flex items-center gap-2.5 bg-whatsapp hover:bg-whatsapp-hover text-whatsapp-ink font-semibold text-sm shadow-xl rounded-full px-5 py-3.5 transition-all duration-200 motion-safe:hover:scale-105 hover:shadow-xl"
      >
        <WhatsAppIcon className="w-5 h-5 flex-shrink-0" />
        <span className="hidden sm:inline">WhatsApp Engineer</span>
      </a>
    </aside>
  );
}
