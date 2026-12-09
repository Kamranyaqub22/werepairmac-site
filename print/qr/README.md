# QR stickers and card

Every code opens https://www.werepairmac.co.uk/scan (call, WhatsApp, save contact).
Stickers use `?src=sticker`, the card uses `?src=card`, so GA4 shows which one people scanned.

| File | Size | Use |
|---|---|---|
| sticker-40x50mm | 40 × 50 mm, 3 mm rounded corners | Main sticker: underside of laptops, back of PCs and consoles |
| round-sticker-50mm | 50 mm circle | Lids, console tops |
| mini-sticker-25x30mm | 25 × 30 mm | Small spots, chargers |
| card-back-85x55mm | UK business card | Back of business cards |
| sticker-sheet-A4.pdf | A4, 20 stickers | Home printing on A4 sticker paper (cut on the dashed lines) |

Send the **PDF** to a printer (exact size, sharp vector QR). The PNGs are 600 dpi for online print shops that want images.
Regenerate with `node scripts/qr-stickers.mjs` (see the comment at the top). The script also decodes every code to check it scans.
