/**
 * Print-ready QR stickers and card for the /scan page.
 *
 *   npm i --no-save qrcode jsqr @zxing/library   (one-off; not app dependencies)
 *   node scripts/qr-stickers.mjs                  # build print/qr/*
 *   node scripts/qr-damage-test.mjs               # prove they survive wear
 *
 * Built to survive life on the underside of a laptop:
 *  - Short upper-case link (HTTPS://WWW.WEREPAIRMAC.CO.UK/S). Upper-case fits
 *    QR "alphanumeric" mode, so the code is 29x29 instead of 41x41: every
 *    square is ~40% bigger, which is what survives scratches and tiny prints.
 *    /S and /C are 307 redirects in next.config.mjs to /scan?src=sticker|card.
 *  - Error correction H: up to ~30% of the code can be lost and still scan.
 *  - Logo only in the big codes (main ticket code, card), kept to ~6% of the
 *    modules. The spare, seal and mini codes stay plain so they keep the
 *    whole 30% for damage.
 *  - The main sticker carries two codes (see the twin ticket below).
 *  - Solid, joined-up modules and a 3-module quiet zone; dark navy on white
 *    only (the orange is never part of the code).
 */
import { createRequire } from 'module';
import { mkdirSync, writeFileSync } from 'fs';
import path from 'path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const req = createRequire(process.env.QR_DEPS ? `${process.env.QR_DEPS}/` : `${ROOT}/`);
const QRCode = req('qrcode');
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');

export const OUT = path.join(ROOT, 'print/qr');
export const LINKS = {
  sticker: 'HTTPS://WWW.WEREPAIRMAC.CO.UK/S',
  card: 'HTTPS://WWW.WEREPAIRMAC.CO.UK/C',
};

const NAVY = '#0f2b5b';
const DARK = '#091d3e';
const INK = '#0a1f44'; // QR colour: near-black navy, maximum contrast
const ORANGE = '#e8540a';
const PEACH = '#ffb38a';
const PHONE = '07378 349222'; // same as lib/contact.ts PHONE_DISPLAY (Google's format)
const QUIET = 3; // modules of white around the code

/**
 * QR as SVG, "joined-up" style: rounded modules that merge with their
 * neighbours (solid ink, nothing thin to wear away) and rounded finder eyes.
 * Returns markup drawn at (x, y) with total side `size` mm, quiet zone included.
 */
export function qrGroup(text, x, y, size, { background = true, logo = false } = {}) {
  const qr = QRCode.create(text, { errorCorrectionLevel: 'H' });
  const n = qr.modules.size;
  const dark = (r, c) => r >= 0 && c >= 0 && r < n && c < n && qr.modules.get(r, c);
  // Optional centre logo: clears a 7x7-module square (~24% of the width, ~6%
  // of the modules). Only data lives there, which level H rebuilds; the corner
  // squares, timing lines and alignment square are never covered.
  const L = logo && process.env.QR_LOGO !== '0' ? 7 : 0;
  const lo = (n - L) / 2;
  const inLogo = (r, c) => L && r >= lo && r < lo + L && c >= lo && c < lo + L;
  const inFinder = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7) || inLogo(r, c);
  // One single path, so touching modules show no hairline seams. Each module
  // is a full square whose outer corners are rounded only where it has no
  // neighbour, so runs of modules flow into smooth solid shapes
  // with no gaps for wear to get into.
  const R = 0.42;
  const parts = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!dark(r, c) || inFinder(r, c)) continue;
      const on = (rr, cc) => dark(rr, cc) && !inFinder(rr, cc);
      const up = on(r - 1, c), dn = on(r + 1, c), lf = on(r, c - 1), rt = on(r, c + 1);
      const tl = !up && !lf ? R : 0, tr = !up && !rt ? R : 0, br = !dn && !rt ? R : 0, bl = !dn && !lf ? R : 0;
      parts.push(
        `M${c + tl} ${r}H${c + 1 - tr}${tr ? `a${tr} ${tr} 0 0 1 ${tr} ${tr}` : ''}V${r + 1 - br}${br ? `a${br} ${br} 0 0 1 -${br} ${br}` : ''}H${c + bl}${bl ? `a${bl} ${bl} 0 0 1 -${bl} -${bl}` : ''}V${r + tl}${tl ? `a${tl} ${tl} 0 0 1 ${tl} -${tl}` : ''}z`,
      );
    }
  }
  const eye = (r, c) => `
    <path fill-rule="evenodd" d="M${c + 1.6} ${r}h3.8a1.6 1.6 0 0 1 1.6 1.6v3.8a1.6 1.6 0 0 1-1.6 1.6h-3.8a1.6 1.6 0 0 1-1.6-1.6v-3.8a1.6 1.6 0 0 1 1.6-1.6z
      M${c + 1.7} ${r + 1}h3.6a.7 .7 0 0 1 .7 .7v3.6a.7 .7 0 0 1-.7 .7h-3.6a.7 .7 0 0 1-.7-.7v-3.6a.7 .7 0 0 1 .7-.7z"/>
    <rect x="${c + 2}" y="${r + 2}" width="3" height="3" rx="0.8"/>`;
  const total = n + QUIET * 2;
  const s = size / total;
  return {
    version: qr.version,
    modules: n,
    moduleMm: s,
    svg: `<g transform="translate(${x} ${y}) scale(${s})">
      ${background ? `<rect width="${total}" height="${total}" fill="#fff"/>` : ''}
      <g transform="translate(${QUIET} ${QUIET})" fill="${INK}"><path d="${parts.join('')}"/>${eye(0, 0)}${eye(0, n - 7)}${eye(n - 7, 0)}</g>
      ${L ? `<g transform="translate(${QUIET + lo + 0.35} ${QUIET + lo + 0.35}) scale(${(L - 0.7) / 100})">${LOGO_MARK}</g>` : ''}
    </g>`,
  };
}

/**
 * Icon-only logo mark: screen, tablet and phone. Layout from an OpenArt
 * (GPT Image 2.5) concept, redrawn here as clean vector shapes so it stays
 * crisp at ~6 mm. 100 x 100 units.
 */
export const LOGO_MARK = `
  <rect width="100" height="100" rx="19" fill="${NAVY}"/>
  <g fill="none" stroke="#fff" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="21" y="15" width="68" height="43" rx="3.5"/>
    <path d="M57 58v15M51.5 74.5h11"/>
    <rect x="9" y="34" width="38" height="49" rx="5" fill="${NAVY}"/>
    <rect x="66.5" y="41.5" width="25" height="42" rx="4.5" fill="${NAVY}"/>
  </g>
  <rect x="71.5" y="46.5" width="15" height="25.5" rx="1.6" fill="${ORANGE}"/>
  <rect x="75" y="76" width="8" height="3.2" rx="1.6" fill="#fff"/>
  <circle cx="28" cy="76.5" r="2.4" fill="#fff"/>`;

/** Small decorative cluster of rounded "pixels" echoing the QR style. */
const pixels = (x, y, s, opacity, fill = '#fff') => {
  const cells = [[0, 2], [1, 1], [1, 3], [2, 0], [2, 2], [3, 1], [3, 3], [4, 2], [0, 4], [2, 4]];
  return `<g opacity="${opacity}" fill="${fill}">${cells
    .map(([r, c]) => `<rect x="${x + c * s}" y="${y + r * s}" width="${s * 0.84}" height="${s * 0.84}" rx="${s * 0.25}"/>`)
    .join('')}</g>`;
};

const T = (x, y, size, text, attrs = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" ${attrs}>${text}</text>`;

/* ───────────────────────── designs (all units mm) ───────────────────────── */

export const designs = [
  {
    // "Twin-code repair ticket": the main device sticker. Two codes with the
    // same link: a scanner needs a code's three corner squares (and the small
    // square near the bottom right) intact, and no amount of error correction
    // replaces those. Damage that hits them on one code almost never hits the
    // other, so this is the version that keeps working on a worn laptop.
    // Includes a write-on repair date.
    name: 'twin-ticket-70x46mm',
    w: 70, h: 46, link: LINKS.sticker,
    build() {
      const main = qrGroup(this.link, 4, 4.2, 32, { logo: true });
      const spare = qrGroup(this.link, 40.4, 15.6, 16.2, { background: false });
      return {
        qrBoxes: [[4, 4.2, 32, 32], [40.4, 15.6, 16.2, 16.2]],
        svg: `
        <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${DARK}"/><stop offset="1" stop-color="${NAVY}"/></linearGradient></defs>
        <rect width="70" height="46" rx="3" fill="url(#bg)"/>
        ${pixels(59.5, 1.8, 1.35, 0.12)}
        <rect x="3" y="3.2" width="34" height="34" rx="2.6" fill="#fff"/>
        ${main.svg}
        ${T(40, 6, 1.55, 'SERVICED BY', `fill="${PEACH}" font-weight="700" letter-spacing="0.3"`)}
        ${T(40, 10, 3.35, 'We Repair Mac', 'fill="#fff" font-weight="800" letter-spacing="-0.05"')}
        ${T(40, 13.3, 1.75, 'Scan to call or WhatsApp', 'fill="#fff" opacity="0.9" font-weight="600"')}
        <rect x="40" y="15.2" width="17" height="17" rx="1.8" fill="#fff"/>
        ${spare.svg}
        ${T(58.7, 19.2, 1.85, 'SPARE', `fill="${PEACH}" font-weight="800" letter-spacing="0.15"`)}
        ${T(58.7, 21.5, 1.85, 'CODE', `fill="${PEACH}" font-weight="800" letter-spacing="0.15"`)}
        ${T(58.7, 24.6, 1.2, 'If one gets', 'fill="#fff" opacity="0.75"')}
        ${T(58.7, 26.2, 1.2, 'worn, scan', 'fill="#fff" opacity="0.75"')}
        ${T(58.7, 27.8, 1.2, 'the other.', 'fill="#fff" opacity="0.75"')}
        <rect x="40" y="33.3" width="27" height="4.3" rx="2.15" fill="${ORANGE}"/>
        ${T(53.5, 36.45, 2.6, PHONE, 'fill="#fff" font-weight="800" text-anchor="middle" letter-spacing="0.05"')}
        <path d="M0 39.6h70v3.4a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3z" fill="#fff"/>
        <line x1="1.6" y1="39.6" x2="68.4" y2="39.6" stroke="${NAVY}" stroke-width="0.25" stroke-dasharray="0.9 0.7"/>
        ${T(3.5, 43.6, 1.5, 'REPAIRED', `fill="${NAVY}" font-weight="800" letter-spacing="0.25"`)}
        <path d="M13.4 43.8h6M21.6 43.8h6M29.8 43.8h7.5" stroke="${NAVY}" stroke-width="0.18" opacity="0.55"/>
        ${T(20.25, 43.6, 1.6, '/', `fill="${NAVY}" opacity="0.55"`)}${T(28.45, 43.6, 1.6, '/', `fill="${NAVY}" opacity="0.55"`)}
        ${T(66.5, 43.6, 1.3, '90-DAY WARRANTY · NO FIX, NO FEE', `fill="${NAVY}" opacity="0.7" font-weight="600" letter-spacing="0.15" text-anchor="end"`)}`,
      };
    },
  },
  {
    // "Seal": round badge with text running around the rim.
    name: 'seal-48mm',
    w: 48, h: 48, round: true, link: LINKS.sticker,
    build() {
      const side = 0.75 * 35; // 0.75 mm modules
      const o = 24 - side / 2;
      const q = qrGroup(this.link, o, o, side, { background: false }); // the white disc is the quiet zone
      return {
        qrBoxes: [[o, o, side, side]],
        svg: `
        <defs>
          <radialGradient id="sg" cx="0.5" cy="0.35" r="0.7"><stop offset="0" stop-color="${NAVY}"/><stop offset="1" stop-color="${DARK}"/></radialGradient>
          <path id="top" d="M4.4 24a19.6 19.6 0 0 1 39.2 0"/>
          <path id="bot" d="M2.55 24a21.45 21.45 0 0 0 42.9 0"/>
        </defs>
        <circle cx="24" cy="24" r="24" fill="url(#sg)"/>
        <circle cx="24" cy="24" r="22.9" fill="none" stroke="#fff" stroke-opacity="0.18" stroke-width="0.2"/>
        <text font-size="2.35" fill="#fff" font-weight="800" letter-spacing="0.42"><textPath href="#top" startOffset="50%" text-anchor="middle">WE REPAIR MAC · CALL OUT</textPath></text>
        <text font-size="2.5" fill="${PEACH}" font-weight="800" letter-spacing="0.3"><textPath href="#bot" startOffset="50%" text-anchor="middle">SCAN · CALL ${PHONE}</textPath></text>
        <circle cx="4.9" cy="24" r="0.45" fill="${ORANGE}"/><circle cx="43.1" cy="24" r="0.45" fill="${ORANGE}"/>
        <circle cx="24" cy="24" r="17.9" fill="#fff"/>
        <circle cx="24" cy="24" r="17.9" fill="none" stroke="${ORANGE}" stroke-width="0.5"/>
        ${q.svg}`,
      };
    },
  },
  {
    // Mini: chargers, phones, tight spots. As much code as the space allows.
    name: 'mini-25x30mm',
    w: 25, h: 30, link: LINKS.sticker,
    build() {
      const q = qrGroup(this.link, 1.25, 1.25, 22.5);
      return {
        qrBoxes: [[1.25, 1.25, 22.5, 22.5]],
        svg: `
        <rect width="25" height="30" rx="2.2" fill="${NAVY}"/>
        <rect x="0.7" y="0.7" width="23.6" height="23.6" rx="1.7" fill="#fff"/>
        ${q.svg}
        ${T(12.5, 27.1, 1.85, 'SCAN FOR HELP', 'fill="#fff" font-weight="800" text-anchor="middle" letter-spacing="0.25"')}
        ${T(12.5, 29.15, 1.55, PHONE, `fill="${PEACH}" font-weight="700" text-anchor="middle"`)}`,
      };
    },
  },
  {
    // Business card back (UK 85 x 55 mm).
    name: 'card-back-85x55mm',
    w: 85, h: 55, link: LINKS.card,
    build() {
      const q = qrGroup(this.link, 6.5, 10.5, 34, { logo: true });
      return {
        qrBoxes: [[6.5, 10.5, 34, 34]],
        svg: `
        <defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${DARK}"/><stop offset="0.65" stop-color="${NAVY}"/><stop offset="1" stop-color="#1a45a0"/></linearGradient></defs>
        <rect width="85" height="55" fill="url(#cg)"/>
        ${pixels(71, 2.2, 2, 0.1)}
        <rect x="5.5" y="9.5" width="36" height="36" rx="3" fill="#fff"/>
        ${q.svg}
        ${T(47, 15.5, 1.9, 'WE REPAIR MAC CALL OUT', `fill="${PEACH}" font-weight="700" letter-spacing="0.35"`)}
        ${T(47, 21.6, 4.3, 'Scan to call,', 'fill="#fff" font-weight="800"')}
        ${T(47, 26.8, 4.3, 'WhatsApp or', 'fill="#fff" font-weight="800"')}
        ${T(47, 32, 4.3, 'save our number', 'fill="#fff" font-weight="800"')}
        <rect x="47" y="35" width="27" height="5.6" rx="2.8" fill="${ORANGE}"/>
        ${T(60.5, 39.05, 3.2, PHONE, 'fill="#fff" font-weight="800" text-anchor="middle"')}
        ${T(47, 45, 2.1, 'werepairmac.co.uk · Open 7 days', 'fill="#fff" opacity="0.75"')}`,
      };
    },
  },
];

export const svgDoc = (d) => {
  const { svg } = d.build();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${d.w}mm" height="${d.h}mm" viewBox="0 0 ${d.w} ${d.h}" font-family="Inter, sans-serif" shape-rendering="geometricPrecision">${svg}</svg>`;
};
const htmlDoc = (body, w, h) =>
  `<!doctype html><html><head><meta charset="utf-8"><style>@page{margin:0;size:${w}mm ${h}mm}*{margin:0;padding:0}html,body{-webkit-print-color-adjust:exact;print-color-adjust:exact}svg{display:block}</style></head><body>${body}</body></html>`;

/** A4 sheet for home sticker paper: grid of one design with light cut guides. */
function sheet(d, cols, rows, gapX, gapY, round = false) {
  const one = svgDoc(d);
  const cell = `<div style="position:relative">${one}<div style="position:absolute;inset:-0.8mm;border:0.15mm dashed #c4c9d4;border-radius:${round ? '50%' : '3.6mm'}"></div></div>`;
  return htmlDoc(
    `<div style="width:210mm;height:297mm;display:grid;grid-template-columns:repeat(${cols},${d.w}mm);grid-auto-rows:${d.h}mm;gap:${gapY}mm ${gapX}mm;justify-content:center;align-content:center">${Array(cols * rows).fill(cell).join('')}</div>`,
    210, 297,
  );
}

/** Renders `d` to a PNG buffer at `pxPerMm`. Used here and by the damage test. */
export async function renderPng(browser, d, pxPerMm, opts = {}) {
  const ctx = await browser.newContext({ deviceScaleFactor: pxPerMm / 3.7795, viewport: { width: Math.ceil(d.w * 3.7795) + 2, height: Math.ceil(d.h * 3.7795) + 2 } });
  const p = await ctx.newPage();
  await p.setContent(htmlDoc(svgDoc(d), d.w, d.h));
  const buf = await (await p.$('svg')).screenshot({ omitBackground: opts.transparent ?? true, path: opts.path });
  await ctx.close();
  return buf;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  for (const d of designs) {
    const page = await browser.newPage();
    await page.setContent(htmlDoc(svgDoc(d), d.w, d.h));
    await page.pdf({ path: path.join(OUT, `${d.name}.pdf`), width: `${d.w}mm`, height: `${d.h}mm`, printBackground: true, pageRanges: '1' });
    await page.close();
    writeFileSync(path.join(OUT, `${d.name}.svg`), svgDoc(d));
    await renderPng(browser, d, 600 / 25.4, { path: path.join(OUT, `${d.name}.png`) }); // 600 dpi
    const sizes = d.build().qrBoxes.map((b) => `${qrGroup(d.link, 0, 0, b[2]).moduleMm.toFixed(2)} mm`);
    console.log(`${d.name}: ${sizes.length} code(s), squares ${sizes.join(' + ')} -> ${d.link}`);
  }
  for (const [file, html] of [
    ['sheet-A4-twin-tickets.pdf', sheet(designs[0], 2, 5, 12, 6)],
    ['sheet-A4-seals.pdf', sheet(designs[1], 3, 5, 10, 5, true)],
    ['sheet-A4-mini.pdf', sheet(designs[2], 6, 7, 6, 6)],
  ]) {
    const page = await browser.newPage();
    await page.setContent(html);
    await page.pdf({ path: path.join(OUT, file), width: '210mm', height: '297mm', printBackground: true, pageRanges: '1' });
    await page.close();
  }
  await browser.close();
}
