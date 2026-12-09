# QR stickers and card

Every code opens the /scan page (call, WhatsApp, save contact).

- Stickers encode `HTTPS://WWW.WEREPAIRMAC.CO.UK/S`, the card `.../C`. Both are
  307 redirects (next.config.mjs) to `/scan?src=sticker` / `/scan?src=card`, so
  GA4 shows which was scanned. Keep those redirects forever: printed codes depend on them.
- Upper-case short link = QR alphanumeric mode = 29x29 code with big squares.
  Error correction H (~30% of the code can be lost).

| File | Size | Use |
|---|---|---|
| twin-ticket-70x46mm | 70 x 46 mm | Main sticker. Two codes: if one wears, scan the other. Logo in the big code. Write-on repair date. |
| seal-48mm | 48 mm circle | Lids, console tops |
| mini-25x30mm | 25 x 30 mm | Chargers and small spots only (single code, no spare) |
| card-back-85x55mm | UK business card | Back of business cards |
| sheet-A4-*.pdf | A4 | Home printing on A4 vinyl sticker paper |

Send the PDF to the printer (exact size, vector). PNGs are 600 dpi; SVGs are editable.

Regenerate: `node scripts/qr-stickers.mjs`. Wear test: `node scripts/qr-damage-test.mjs`
(simulated scuffs, scratches, worn edges, peeling, dirt, fading, blur; two decoders).
Deps for both: `npm i --no-save qrcode jsqr @zxing/library`.
