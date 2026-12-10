'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { PhoneIcon, CheckIcon, ArrowRightIcon, WhatsAppIcon } from '@/components/Icons';
import { LABOUR_RATE } from '@/lib/quotes';
import { PHONE_DISPLAY, PHONE_TEL, WHATSAPP_URL } from '@/lib/contact';

const slides = [
  {
    src: '/images/revendo-7x0dGJqbfgk-unsplash.jpg',
    alt: 'Mac repair specialist at work - We Repair Mac London',
  },
  {
    src: '/images/nikolai-chernichenko-s6uS36SF91Y-unsplash.jpg',
    alt: 'MacBook repair - We Repair Mac London',
  },
  {
    src: '/images/revendo-DnLhg2eiozc-unsplash.jpg',
    alt: 'Apple device repair - We Repair Mac London',
  },
  {
    src: '/images/jay-wennington-3xf07twcxsY-unsplash.jpg',
    alt: 'Professional laptop repair London',
  },
  {
    src: '/images/nathan-anderson-KHSPGJ3zP0M-unsplash.jpg',
    alt: 'On-site Mac repair service London',
  },
];

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);
  // Auto-advance can be paused (WCAG 2.2.2) and never starts for people who
  // ask their device for reduced motion.
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused]);

  return (
    <section className="relative bg-brand overflow-hidden">
      {/* Slider background images */}
      <div className="absolute inset-0 z-0">
        {slides.map((slide, i) => (
          <div
            key={slide.src}
            className="absolute inset-0 transition-opacity duration-1000"
            style={{ opacity: i === current ? 1 : 0 }}
          >
            <Image
              src={slide.src}
              alt=""
              fill
              sizes="100vw"
              className="object-cover opacity-20"
              priority={i === 0}
            />
          </div>
        ))}
        {/* Dark gradient overlay for readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-brand/80 via-brand/60 to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: copy */}
          <div>
            <p className="text-accent-300 font-semibold text-sm uppercase tracking-wider mb-3">
              Home Visit Repair Service · All of Greater London
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight mb-5">
              Mac &amp; Laptop Repair<br className="hidden sm:block" /> that comes to <span className="text-accent-300">your door.</span>
            </h1>
            <p className="text-white/75 text-lg mb-3 leading-relaxed max-w-md">
              Skip the shop. Our engineer travels to your home or office, diagnoses and fixes your Mac or laptop <strong className="text-white">on-site in front of you</strong> - usually in under an hour.
            </p>
            <p className="text-brand-200 text-sm mb-8 max-w-md">
              Unlike repair shops that ask you to drop off and wait days, we come to you - same day, 7 days a week, no callout charge.
            </p>

            <div className="flex flex-wrap gap-3 mb-10">
              <a href={PHONE_TEL} className="btn-accent px-7 py-3.5 text-base">
                <PhoneIcon className="w-4 h-4" />
                Call {PHONE_DISPLAY}
              </a>
              <a
                href={`${WHATSAPP_URL}?text=Hi%2C%20I%20need%20help%20with%20a%20Mac%20or%20laptop%20repair`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-whatsapp hover:bg-whatsapp-hover text-whatsapp-ink font-semibold rounded-lg px-6 py-3.5 text-base transition-colors duration-200"
              >
                <WhatsAppIcon className="w-4 h-4 flex-shrink-0" />
                WhatsApp
              </a>
              <Link href="/quote" className="btn-ghost-white py-3.5 px-6 text-base">
                Get a Quote &amp; Book
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2.5 max-w-sm">
              {['No shop visit needed', 'Fixed at your home', 'Same-day available', 'No Fix, No Fee'].map((item) => (
                <div key={item} className="flex items-center gap-2 text-sm text-white/80">
                  <CheckIcon className="w-4 h-4 text-accent-300 flex-shrink-0" />
                  {item}
                </div>
              ))}
            </div>

            <p className="text-brand-200 text-xs mt-4 max-w-sm">
              Labour <strong className="text-white/70">£{LABOUR_RATE}/hr</strong> &middot; Parts quoted upfront &middot; Most repairs under 1 hr
            </p>
          </div>

          {/* Right: slider images */}
          <div className="hidden lg:block">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl h-[420px]">
              {slides.map((slide, i) => (
                <Image
                  key={slide.src}
                  src={slide.src}
                  alt={i === current ? slide.alt : ''}
                  aria-hidden={i === current ? undefined : true}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-opacity duration-1000"
                  style={{ opacity: i === current ? 1 : 0 }}
                  priority={i === 0}
                />
              ))}
              {/* Slide controls: 24px hit areas around small dots, plus pause */}
              <div className="absolute bottom-2 left-1/2 -trangray-x-1/2 flex items-center gap-1 z-10">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCurrent(i)}
                    aria-label={`Show photo ${i + 1} of ${slides.length}`}
                    aria-current={i === current ? 'true' : undefined}
                    className="flex h-6 min-w-6 items-center justify-center rounded-full"
                  >
                    <span
                      className={`block h-2 rounded-full transition-all duration-300 ${
                        i === current ? 'bg-white w-5' : 'bg-white/60 w-2'
                      }`}
                    />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                  className="ml-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/30 text-white"
                >
                  {paused ? (
                    <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 fill-current" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z" /></svg>
                  ) : (
                    <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 fill-current" aria-hidden="true"><path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" /></svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
