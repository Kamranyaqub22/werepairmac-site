import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { PHONE_E164 } from '@/lib/contact';

// "Save contact" on /scan. A vCard (.vcf) is the one format both iPhone and
// Android open straight into the Contacts app, so the customer gets a proper
// saved contact — name, number, email, website, address and our logo — rather
// than a number scribbled somewhere. Built once at deploy time.
export const dynamic = 'force-static';

const PHONE = PHONE_E164;
const SITE = 'https://www.werepairmac.co.uk';

/** vCard 3.0 needs commas, semicolons and backslashes escaped in text values. */
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\;').replace(/\n/g, '\\n');

/** RFC 2426 line folding: 75 octets, continuation lines start with a space. */
function fold(line: string): string {
  if (line.length <= 75) return line;
  const parts = [line.slice(0, 75)];
  for (let i = 75; i < line.length; i += 74) parts.push(' ' + line.slice(i, i + 74));
  return parts.join('\r\n');
}

async function logoPhoto(): Promise<string | null> {
  try {
    const raw = await readFile(path.join(process.cwd(), 'public', 'logo.png'));
    const jpeg = await sharp(raw)
      .resize(256, 256, { fit: 'contain', background: '#ffffff' })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 82 })
      .toBuffer();
    return jpeg.toString('base64');
  } catch {
    return null; // a contact without a photo is still a contact
  }
}

export async function GET() {
  const photo = await logoPhoto();
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:;${esc('We Repair Mac Call Out')};;;`,
    `FN:${esc('We Repair Mac Call Out')}`,
    `ORG:${esc('We Repair Mac Call Out')}`,
    `TITLE:${esc('Mac, laptop, PC & console repair')}`,
    `TEL;TYPE=CELL,VOICE,PREF:${PHONE}`,
    'EMAIL;TYPE=INTERNET,WORK:info@werepairmac.co.uk',
    `URL:${SITE}`,
    `ADR;TYPE=WORK:;;${esc('18 Vincent House, Burlington Road')};${esc('New Malden')};London;KT3 4NX;United Kingdom`,
    `NOTE:${esc('Mobile repair across London: we come to you. Call or WhatsApp on the same number, 7 days a week. No fix, no fee. 90-day warranty.')}`,
    ...(photo ? [`PHOTO;ENCODING=b;TYPE=JPEG:${photo}`] : []),
    'END:VCARD',
  ];

  return new Response(lines.map(fold).join('\r\n') + '\r\n', {
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': 'attachment; filename="We Repair Mac Call Out.vcf"',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
