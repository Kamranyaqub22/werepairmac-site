import type { Config } from 'tailwindcss';

/**
 * Design tokens for werepairmac.co.uk. The single source of truth for colour,
 * type, radius and shadow; see PROJECT.md §3 and the private /admin/style-guide.
 *
 * Rules of thumb
 *  - Navy `brand` is the identity colour; orange `accent` is for calls to action.
 *  - White text on orange must use accent-600 or darker (WCAG AA 4.5:1).
 *    `accent` (500, #e8540a) is fine for large text, icons and decoration.
 *  - Body copy on white: gray-700; secondary copy: gray-500 (4.8:1).
 *    gray-400 and lighter are decorative only (2.5:1), never for text people read.
 *  - Use semantic names (success / warning / danger / whatsapp) instead of raw
 *    palette colours, so meaning stays consistent.
 *
 * The legacy names brand.dark / brand.light / accent.light are kept as aliases
 * so existing classes keep working.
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
  600: '#c94606', // buttons with white text (4.8:1)
  700: '#a8390a', // hover / pressed
  800: '#882f0e',
  900: '#6f290f',
};

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: { ...brand, DEFAULT: brand[900], dark: brand[950], light: brand[600] },
        accent: { ...accent, DEFAULT: accent[500], light: accent[400] },
        // Semantic colours
        success: { DEFAULT: '#059669', light: '#d1fae5', dark: '#065f46' }, // emerald
        warning: { DEFAULT: '#d97706', light: '#fef3c7', dark: '#92400e' }, // amber
        danger: { DEFAULT: '#dc2626', light: '#fee2e2', dark: '#991b1b' }, // red
        whatsapp: { DEFAULT: '#25D366', dark: '#1faa53', ink: '#06371b' },
        star: '#fbbf24', // review stars (amber-400)
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // Semantic sizes on top of Tailwind's scale (sizes in rem, line-heights unitless)
        eyebrow: ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.08em', fontWeight: '600' }],
        display: ['2.75rem', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '800' }],
      },
      borderRadius: {
        btn: '0.375rem', // = rounded-md
        card: '0.75rem', // = rounded-xl
        pill: '9999px',
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(15 43 91 / 0.06), 0 1px 3px 0 rgb(15 43 91 / 0.08)',
        'card-hover': '0 4px 12px -2px rgb(15 43 91 / 0.12), 0 2px 6px -2px rgb(15 43 91 / 0.08)',
        cta: '0 6px 16px -4px rgb(201 70 6 / 0.45)',
      },
      maxWidth: {
        content: '80rem', // = max-w-7xl, the site's content width
        prose: '65ch',
      },
      backgroundImage: {
        'hero-gradient': `linear-gradient(135deg, ${brand[900]} 0%, ${brand[600]} 100%)`,
        'brand-gradient': `linear-gradient(180deg, ${brand[950]} 0%, ${brand[900]} 50%, ${brand[600]} 100%)`,
      },
    },
  },
  plugins: [],
};

export default config;
