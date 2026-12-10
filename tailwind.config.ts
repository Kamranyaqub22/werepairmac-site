import type { Config } from 'tailwindcss';

/**
 * Design tokens for werepairmac.co.uk: the single source of truth for colour,
 * radius, shadow, layers and widths. The full specification (roles, contrast
 * pairs, component rules) is in docs/design-system.md.
 *
 * Colour rules
 *  - Navy `brand` is the identity colour; orange `accent` marks the one main action.
 *  - White text on orange needs accent-600 or darker (4.81:1). accent-500 is for
 *    text 24px+, icons and decoration only.
 *  - Text on white/gray-50: gray-900 headings, gray-700 body, gray-600 secondary,
 *    gray-500 minimum. gray-400 and lighter are never used for text on light.
 *  - On navy: white, brand-100 for muted text, accent-300 for eyebrows.
 *  - On the gray-950 footer: gray-400 minimum.
 *  - Use the semantic names (success / warning / danger / info / whatsapp / star).
 *
 * brand.DEFAULT/dark/light and accent.DEFAULT/light keep their original values
 * so existing classes render exactly as before.
 */
const brand = {
  50: '#eef3fb',
  100: '#d9e4f5',
  200: '#b6cbeb',
  300: '#86a7dc',
  400: '#567fc9',
  500: '#3461b5',
  600: '#1a45a0',
  700: '#163a85',
  800: '#12316f',
  900: '#0f2b5b',
  950: '#091d3e',
};

const accent = {
  50: '#fff4ed',
  100: '#ffe6d4',
  200: '#ffc9a8',
  300: '#ffa171',
  400: '#ff6b2b',
  500: '#e8540a',
  600: '#c94606', // fills with white text (4.81:1), accent text on light
  700: '#a8390a', // hover / pressed
  800: '#882f0e',
  900: '#6f290f',
  950: '#3c1306',
};

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: { ...brand, DEFAULT: brand[900], dark: brand[950], light: brand[600] },
        accent: { ...accent, DEFAULT: accent[500], light: accent[400] },
        success: { DEFAULT: '#15803d', light: '#f0fdf4', border: '#bbf7d0' }, // green-700
        warning: { DEFAULT: '#92400e', light: '#fffbeb', border: '#fde68a' }, // amber-800
        danger: { DEFAULT: '#b91c1c', light: '#fef2f2', border: '#fecaca' }, // red-700
        info: { DEFAULT: brand[600], light: brand[50], border: brand[100] },
        whatsapp: { DEFAULT: '#25d366', hover: '#1ebe5d', ink: '#06371b' }, // ink on green 6.74:1
        star: '#fbbf24', // review stars only, never text
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        control: '0.5rem', // buttons, inputs
        card: '0.75rem',
        panel: '1rem',
      },
      boxShadow: {
        floating: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
      },
      zIndex: {
        raised: '10',
        header: '40',
        floating: '50',
        consent: '60',
        modal: '70',
      },
      maxWidth: {
        page: '80rem', // = max-w-7xl
        content: '64rem', // = max-w-5xl
        reading: '48rem', // = max-w-3xl
        form: '42rem', // = max-w-2xl
      },
      backgroundImage: {
        'hero-gradient': `linear-gradient(135deg, ${brand[900]} 0%, ${brand[600]} 100%)`,
      },
    },
  },
  plugins: [],
};

export default config;
