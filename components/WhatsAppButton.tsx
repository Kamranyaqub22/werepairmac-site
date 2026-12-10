'use client';

import { useState, useEffect } from 'react';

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
          <a href="https://wa.me/447378349222?text=Hi%2C%20I%20have%20an%20urgent%20repair%20enquiry" target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 group">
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
        href="https://wa.me/447378349222?text=Hi%2C%20I%20need%20help%20with%20a%20Mac%20or%20laptop%20repair"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Engineer: chat with us on WhatsApp"
        className="flex items-center gap-2.5 bg-whatsapp hover:bg-whatsapp-hover text-whatsapp-ink font-semibold text-sm shadow-xl rounded-full px-5 py-3.5 transition-all duration-200 motion-safe:hover:scale-105 hover:shadow-xl"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5 fill-current flex-shrink-0"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
        </svg>
        <span className="hidden sm:inline">WhatsApp Engineer</span>
      </a>
    </aside>
  );
}
