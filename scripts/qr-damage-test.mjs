/**
 * Wear test for the QR stickers: renders each design, damages it in many
 * random ways (rubbed off, scratched, dirty, faded, blurred, torn corner, all
 * of the above) and checks it still decodes to the exact link, using two
 * independent decoders (jsQR and ZXing). Phone cameras use stronger decoders
 * than these, so real-world results should be at least as good.
 *
 *   QR_DEPS=<dir with qrcode, jsqr, @zxing/library> node scripts/qr-damage-test.mjs
 */
import { createRequire } from 'module';
import path from 'path';
import { writeFileSync } from 'fs';
import { designs, renderPng, LINKS, OUT } from './qr-stickers.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const req = createRequire(process.env.QR_DEPS ? `${process.env.QR_DEPS}/` : `${ROOT}/`);
const jsQR = req('jsqr');
const ZX = req('@zxing/library');
const QRCode = req('qrcode');
const sharp = createRequire(`${ROOT}/`)('sharp');
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');

const PX_PER_MM = 10; // ~254 dpi "photo" of the sticker
const TRIALS = Number(process.env.TRIALS || 30);

// Deterministic randomness so the report is reproducible.
let seed = 1234567;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const between = (a, b) => a + rand() * (b - a);

const zx = new ZX.MultiFormatReader();
zx.setHints(new Map([[ZX.DecodeHintType.POSSIBLE_FORMATS, [ZX.BarcodeFormat.QR_CODE]], [ZX.DecodeHintType.TRY_HARDER, true]]));

async function decode(buf) {
  const { data, info } = await sharp(buf).flatten({ background: '#ffffff' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const a = jsQR(new Uint8ClampedArray(data), info.width, info.height, { inversionAttempts: 'dontInvert' })?.data;
  let b;
  try {
    const lum = new Uint8ClampedArray(info.width * info.height);
    for (let i = 0; i < lum.length; i++) lum[i] = (data[i * 4] * 299 + data[i * 4 + 1] * 587 + data[i * 4 + 2] * 114) / 1000;
    const bmp = new ZX.BinaryBitmap(new ZX.HybridBinarizer(new ZX.RGBLuminanceSource(lum, info.width, info.height)));
    b = zx.decode(bmp).getText();
  } catch { b = undefined; }
  return { a, b };
}

/*
 * Physical damage, in mm, landing anywhere on the sticker (not just the code),
 * with the amount scaled to the sticker's size: a sticker twice as big picks
 * up twice as many marks. Same damage model for every design.
 */
const per = (d, perThousandMm2) => {
  const x = (perThousandMm2 * d.w * d.h) / 1000;
  return Math.floor(x) + (rand() < x - Math.floor(x) ? 1 : 0);
};
const pick = (d) => [rand() * d.w, rand() * d.h];
const scuff = (d, dMm, fill = 'fill="#fff"') => {
  const [cx, cy] = pick(d);
  const rx = (dMm / 2) * between(0.8, 1.2), ry = (dMm / 2) * between(0.5, 0.9);
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rand() * 180} ${cx} ${cy})" ${fill}/>`;
};
const scuffs = (d, density, dMm) => Array.from({ length: per(d, density) }, () => scuff(d, dMm)).join('');
const dirt = (d, density, dMm) => Array.from({ length: per(d, density) }, () => scuff(d, dMm, 'fill="#6b6256" opacity="0.5"')).join('');
const scratches = (d, density, widthMm) =>
  Array.from({ length: per(d, density) }, () => {
    const a = rand() * Math.PI, [cx, cy] = pick(d), L = between(10, 30);
    const dx = (Math.cos(a) * L) / 2, dy = (Math.sin(a) * L) / 2;
    return `<line x1="${cx - dx}" y1="${cy - dy}" x2="${cx + dx}" y2="${cy + dy}" stroke="#fff" stroke-width="${widthMm}" stroke-linecap="round"/>`;
  }).join('');
const wornEdge = (d, depth) => {
  // Wavy band rubbed in from one edge of the sticker, like the edge that slides on a desk.
  const { w, h } = d, side = Math.floor(rand() * 4), pts = [], N = 30;
  for (let i = 0; i <= N; i++) {
    const t = i / N, dd = depth * between(0.6, 1.3);
    pts.push(side === 0 ? [t * w, dd] : side === 1 ? [w - dd, t * h] : side === 2 ? [t * w, h - dd] : [dd, t * h]);
  }
  const outer = side === 0 ? [[w, -1], [0, -1]] : side === 1 ? [[w + 1, h], [w + 1, 0]] : side === 2 ? [[w, h + 1], [0, h + 1]] : [[-1, h], [-1, 0]];
  return `<polygon points="${[...pts, ...outer].map((p) => p.join(',')).join(' ')}" fill="#fff"/>`;
};
const peeledCorner = (d, r) => {
  // Round stickers peel at a random point of the rim, rectangles at a corner.
  if (d.round) { const a = rand() * 2 * Math.PI; return `<circle cx="${d.w / 2 + Math.cos(a) * d.w / 2}" cy="${d.h / 2 + Math.sin(a) * d.h / 2}" r="${r}" fill="#fff"/>`; }
  return `<circle cx="${rand() < 0.5 ? 0 : d.w}" cy="${rand() < 0.5 ? 0 : d.h}" r="${r}" fill="#fff"/>`;
};

const SCENARIOS = [
  { name: 'Clean', make: () => ({}) },
  { name: 'Light scuffs', make: (d) => ({ overlay: scuffs(d, 1, 4) }) },
  { name: 'Heavy scuffs', make: (d) => ({ overlay: scuffs(d, 2.5, 5) }) },
  { name: 'Fine scratches', make: (d) => ({ overlay: scratches(d, 4, 0.25) }) },
  { name: 'Deep scratches', make: (d) => ({ overlay: scratches(d, 1.2, 0.7) }) },
  { name: 'Worn edge', make: (d) => ({ overlay: wornEdge(d, 5) }) },
  { name: 'Peeled corner', make: (d) => ({ overlay: peeledCorner(d, 7) }) },
  { name: 'Dirty', make: (d) => ({ overlay: dirt(d, 3, 4) }) },
  { name: 'Faded', make: () => ({ fade: true }) },
  { name: 'Blurry photo', make: () => ({ blur: 2.2 }) },
  { name: 'Everyday wear*', make: (d) => ({ overlay: scuffs(d, 1, 4) + scratches(d, 2, 0.25) + dirt(d, 1, 3), fade: true, blur: 1.2 }) },
  { name: 'Heavy wear**', make: (d) => ({ overlay: scuffs(d, 2.5, 5) + scratches(d, 4, 0.25) + scratches(d, 1, 0.7), fade: true, blur: 1.2 }) },
];

async function damage(base, d, sc) {
  const s = sc.make(d);
  let img = sharp(base);
  if (s.overlay) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${d.w * PX_PER_MM}" height="${d.h * PX_PER_MM}" viewBox="0 0 ${d.w} ${d.h}">${s.overlay}</svg>`;
    img = sharp(await img.composite([{ input: Buffer.from(svg) }]).png().toBuffer());
  }
  if (s.fade) img = sharp(await img.flatten({ background: '#fff' }).linear(0.45, 140).png().toBuffer());
  if (s.blur) img = sharp(await img.blur(s.blur).png().toBuffer());
  return img.png().toBuffer();
}

/** Like pointing a phone at the whole sticker, or at one of its codes. */
async function scans(img, d, boxes) {
  const tries = [img];
  if (boxes.length > 1) {
    const meta = await sharp(img).metadata();
    for (const [x, y, w, h] of boxes) {
      const left = Math.max(0, Math.round((x - 1.5) * PX_PER_MM)), top = Math.max(0, Math.round((y - 1.5) * PX_PER_MM));
      tries.push(await sharp(img).extract({ left, top, width: Math.min(meta.width - left, Math.round((w + 3) * PX_PER_MM)), height: Math.min(meta.height - top, Math.round((h + 3) * PX_PER_MM)) }).png().toBuffer());
    }
  }
  for (const t of tries) {
    const { a, b } = await decode(t);
    if (a === d.link || b === d.link) return true;
  }
  return false;
}

// The previous sticker, rebuilt for comparison: 40 x 50 mm, long link,
// level Q, 26.6 mm code. Text left out (it never affects scanning).
const oldDesign = {
  name: 'OLD 40x50 sticker', w: 40, h: 50, link: 'https://www.werepairmac.co.uk/scan?src=sticker',
  build() {
    const m = QRCode.create(this.link, { errorCorrectionLevel: 'Q' }).modules, n = m.size, s = 26.6 / n;
    let r = '';
    for (let i = 0; i < n * n; i++) if (m.data[i]) r += `<rect x="${6.7 + (i % n) * s}" y="${6.8 + Math.floor(i / n) * s}" width="${s}" height="${s}" fill="#091d3e"/>`;
    return { qrBoxes: [[6.7, 6.8, 26.6, 26.6]], svg: `<rect width="40" height="50" rx="3" fill="#0f2b5b"/><rect x="4.5" y="4.6" width="31" height="31" rx="2" fill="#fff"/>${r}` };
  },
};

const browser = await chromium.launch();
const rows = [];
const samples = [];
for (const d of [...designs, oldDesign]) {
  const { qrBoxes } = d.build();
  const base = await renderPng(browser, d, PX_PER_MM, { transparent: false });
  const row = { design: d.name };
  for (const sc of SCENARIOS) {
    const trials = sc.name === 'Clean' || sc.name === 'Faded' || sc.name === 'Blurry' ? 1 : TRIALS;
    let ok = 0;
    for (let t = 0; t < trials; t++) {
      const img = await damage(base, d, sc);
      if (await scans(img, d, qrBoxes)) ok++;
      if (t === 0 && d === designs[0]) samples.push({ name: sc.name, img });
    }
    row[sc.name] = `${Math.round((ok / trials) * 100)}%`;
  }
  rows.push(row);
  console.error(`done: ${d.name}`);
}
await browser.close();

console.log(`\nShare of damaged copies that still scan (${TRIALS} random copies per test, two decoders):`);
console.table(rows);
console.log('Damage lands anywhere on the sticker; bigger stickers get proportionally more of it.');
console.log('* Everyday wear = light scuffs + some fine scratches + dirt + faded + slightly blurry photo.');
console.log('** Heavy wear = heavy scuffs + fine and deep scratches + faded + slightly blurry photo.');

// Contact sheet of what the damage looks like on the main sticker.
if (process.env.SAMPLES) {
  const tiles = await Promise.all(samples.map(async (s) => ({ input: await sharp(s.img).resize({ width: 300, height: 500, fit: 'inside' }).png().toBuffer(), name: s.name })));
  const w = 320, h = 540;
  const comp = [];
  tiles.forEach((t, i) => {
    comp.push({ input: t.input, left: (i % 6) * w + 10, top: Math.floor(i / 6) * h + 34 });
    comp.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="30"><text x="10" y="22" font-family="Inter" font-size="20" font-weight="700" fill="#0f2b5b">${t.name.replace('*', '')}</text></svg>`), left: (i % 6) * w, top: Math.floor(i / 6) * h });
  });
  await sharp({ create: { width: w * 6, height: h * Math.ceil(tiles.length / 6), channels: 3, background: '#eef0f4' } }).composite(comp).png().toFile(process.env.SAMPLES);
}
writeFileSync(path.join(OUT, 'damage-test.json'), JSON.stringify(rows, null, 2));
