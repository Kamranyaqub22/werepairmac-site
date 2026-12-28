import { NextRequest, NextResponse } from 'next/server';
import { autopostNextRepair } from '@/lib/repairAutopost';

export const runtime = 'nodejs';
export const maxDuration = 60;
// Without this Next may run a GET handler once at build time and cache it,
// which would post on every deploy.
export const dynamic = 'force-dynamic';

/** Daily, from vercel.json. Posts one waiting repair, or does nothing. */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const allowed = secret
    ? req.headers.get('authorization') === `Bearer ${secret}`
    : // No secret set: Vercel's scheduler only. The header can be faked, but all
      // a caller could do is bring forward a post that was already due.
      req.headers.get('user-agent')?.startsWith('vercel-cron/');
  if (!allowed) return NextResponse.json({ error: 'Not authorised.' }, { status: 401 });

  try {
    const result = await autopostNextRepair();
    console.log('[cron/facebook-repairs]', JSON.stringify(result));
    return NextResponse.json(result);
  } catch (err) {
    // A 500 marks the run as failed in Vercel's logs; tomorrow's run retries.
    const error = err instanceof Error ? err.message : 'Posting failed.';
    console.error('[cron/facebook-repairs]', error);
    return NextResponse.json({ error }, { status: 500 });
  }
}
