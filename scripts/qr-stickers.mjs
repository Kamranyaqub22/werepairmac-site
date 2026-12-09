/**
 * Builds the print-ready QR stickers and card for the /scan page.
 *
 *   npm i --no-save qrcode jsqr   (one-off; not app dependencies)
 *   node scripts/qr-stickers.mjs
 *
 * Writes PDF (exact physical size, vector QR) and 600 dpi PNG files to
 * print/qr/, then decodes every PNG to prove the code scans to the right URL.
 * The ?src= tag lets GA4 tell sticker scans from card scans.
 */
import { createRequire } from 'module';
import { mkdirSync, readFileSync, writeFileSync } from 'fs';
import path from 'path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const req = createRequire(process.env.QR_DEPS ? `${process.env.QR_DEPS}/` : `${ROOT}/`);
const QRCode = req('qrcode');
const jsQR = req('jsqr');
const sharp = createRequire(`${ROOT}/`)('sharp');
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');

const OUT = path.join(ROOT, 'print/qr');
mkdirSync(OUT, { recursive: true });

const BASE = 'https://www.werepairmac.co.uk/scan';
const NAVY = '#0f2b5b';
const DARK = '#091d3e';
const ORANGE = '#e8540a';
const PHONE = '0737 834 9222';

const qrSvg = async (url) =>
  (await QRCode.toString(url, { type: 'svg', errorCorrectionLevel: 'Q', margin: 0, color: { dark: DARK, light: '#0000' } }))
    .replace('<svg ', '<svg class="qr" shape-rendering="crispEdges" ');

const css = `
  @page { margin: 0 }
  * { box-sizing: border-box; margin: 0; padding: 0 }
  html, body { font-family: Inter, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact }
  .qr { display: block; width: 100%; height: 100% }
`;

const designs = [
  {
    // Main device sticker: underside of a laptop, back of a PC or console.
    name: 'sticker-40x50mm',
    w: 40, h: 50, src: 'sticker',
    html: (qr) => `
      <div style="width:40mm;height:50mm;background:${NAVY};border-radius:3mm;padding:2.2mm;display:flex;flex-direction:column;align-items:center;color:#fff">
        <div style="font-size:2.1mm;font-weight:800;letter-spacing:.25mm;margin:.4mm 0 1.6mm">NEED HELP AGAIN?</div>
        <div style="background:#fff;border-radius:2mm;padding:2.2mm;width:31mm;height:31mm">${qr}</div>
        <div style="margin-top:1.7mm;font-size:2.2mm;font-weight:700">Scan to call or <span style="color:#5ee08f">WhatsApp</span></div>
        <div style="margin-top:.7mm;font-size:2.5mm;font-weight:800;color:#fff;background:${ORANGE};border-radius:1mm;padding:.35mm 1.6mm">${PHONE}</div>
        <div style="margin-top:auto;font-size:1.55mm;font-weight:600;letter-spacing:.12mm;opacity:.8">WE REPAIR MAC CALL OUT</div>
      </div>`,
  },
  {
    // Round sticker: lids, chargers, console tops.
    name: 'round-sticker-50mm',
    w: 50, h: 50, src: 'sticker',
    html: (qr) => `
      <div style="width:50mm;height:50mm;border-radius:50%;background:${NAVY};display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff">
        <div style="font-size:2.3mm;font-weight:800;letter-spacing:.25mm">NEED HELP?</div>
        <div style="background:#fff;border-radius:2mm;padding:1.8mm;width:26mm;height:26mm;margin:1.3mm 0">${qr}</div>
        <div style="font-size:2.1mm;font-weight:700">Scan to call or WhatsApp</div>
        <div style="font-size:2.4mm;font-weight:800;color:#ffb38a;margin-top:.4mm">${PHONE}</div>
      </div>`,
  },
  {
    // Small sticker for tight spots (phone-size devices, chargers).
    name: 'mini-sticker-25x30mm',
    w: 25, h: 30, src: 'sticker',
    html: (qr) => `
      <div style="width:25mm;height:30mm;background:#fff;border:.5mm solid ${NAVY};border-radius:2mm;padding:1.6mm;display:flex;flex-direction:column;align-items:center">
        <div style="width:20mm;height:20mm">${qr}</div>
        <div style="margin-top:1.3mm;font-size:1.9mm;font-weight:800;color:${NAVY}">SCAN FOR HELP</div>
        <div style="font-size:1.75mm;font-weight:700;color:${ORANGE}">${PHONE}</div>
      </div>`,
  },
  {
    // Business card back (standard UK 85 x 55 mm).
    name: 'card-back-85x55mm',
    w: 85, h: 55, src: 'card',
    html: (qr) => `
      <div style="width:85mm;height:55mm;background:linear-gradient(160deg,${DARK},${NAVY} 60%,#1a45a0);color:#fff;display:flex;align-items:center;gap:4.5mm;padding:0 5mm">
        <div style="background:#fff;border-radius:2.5mm;padding:2.5mm;width:34mm;height:34mm;flex:none">${qr}</div>
        <div>
          <div style="font-size:2mm;font-weight:700;letter-spacing:.2mm;opacity:.8;white-space:nowrap">WE REPAIR MAC CALL OUT</div>
          <div style="font-size:4.2mm;font-weight:800;line-height:1.2;margin-top:1.5mm">Scan to call,<br>WhatsApp or<br>save our number</div>
          <div style="font-size:3.3mm;font-weight:800;color:#fff;background:${ORANGE};display:inline-block;border-radius:1.2mm;padding:.6mm 2mm;margin-top:2.5mm">${PHONE}</div>
          <div style="font-size:2.2mm;margin-top:1.8mm;opacity:.85;white-space:nowrap">werepairmac.co.uk · Open 7 days</div>
        </div>
      </div>`,
  },
];

const browser = await chromium.launch();
const results = [];
for (const d of designs) {
  const url = `${BASE}?src=${d.src}`;
  const doc = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${d.html(await qrSvg(url))}</body></html>`;
  writeFileSync(path.join(OUT, `${d.name}.html`), doc); // kept for the A4 sheet below

  // PDF: exact physical size, everything stays vector.
  const page = await browser.newPage();
  await page.setContent(doc);
  await page.pdf({ path: path.join(OUT, `${d.name}.pdf`), width: `${d.w}mm`, height: `${d.h}mm`, printBackground: true, pageRanges: '1' });
  await page.close();

  // PNG: 600 dpi (96 css px per inch -> scale 6.25), transparent outside the shape.
  const ctx = await browser.newContext({ deviceScaleFactor: 600 / 96, viewport: { width: Math.ceil(d.w * 3.7795), height: Math.ceil(d.h * 3.7795) } });
  const p = await ctx.newPage();
  await p.setContent(doc);
  const png = path.join(OUT, `${d.name}.png`);
  await (await p.$('body > div')).screenshot({ path: png, omitBackground: true });
  await ctx.close();

  // Prove it scans: flatten onto white, downscale to a phone-camera-ish size, decode.
  const { data, info } = await sharp(png).flatten({ background: '#fff' }).resize({ width: 600 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const decoded = jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data;
  results.push({ file: d.name, encodes: url, decoded, ok: decoded === url });
}

// A4 sheet of the main sticker for home sticker paper (4 x 5, 5 mm gaps).
{
  const one = readFileSync(path.join(OUT, 'sticker-40x50mm.html'), 'utf8').match(/<body>([\s\S]*)<\/body>/)[1];
  const cells = Array.from({ length: 20 }, () => `<div style="outline:.1mm dashed #bbb;outline-offset:1mm">${one}</div>`).join('');
  const sheet = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
    <div style="width:210mm;height:297mm;display:grid;grid-template-columns:repeat(4,40mm);grid-auto-rows:50mm;gap:5mm 8mm;justify-content:center;align-content:center">${cells}</div></body></html>`;
  const page = await browser.newPage();
  await page.setContent(sheet);
  await page.pdf({ path: path.join(OUT, 'sticker-sheet-A4.pdf'), format: 'A4', printBackground: true, pageRanges: '1' });
  await page.close();
}
await browser.close();

console.table(results);
if (results.some((r) => !r.ok)) process.exit(1);
