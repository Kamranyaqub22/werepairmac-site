import { getAllCaseStudies, type CaseStudy } from '@/lib/caseStudies';
import { PHONE_DISPLAY } from '@/lib/contact';
import { findPostMentioning, postPhotos } from '@/lib/facebook';
import { loadRealPhoto } from '@/lib/socialImage';
import { appendToLog, branchLog } from '@/lib/socialLog';

/**
 * Posts new repairs to Facebook without anyone pressing a button.
 *
 * Repairs reach the site two ways — /admin/repairs and a commit — so this looks
 * at what is live rather than hooking either one. It runs from the deployed
 * bundle, which means the page the post links to always exists.
 *
 * The caption is the repair's own summary, not a freshly written one: nobody
 * reads these before they go out, so they may only say what was already approved
 * for the website.
 */

/** Repairs before this were left to the owner; they are never auto-posted. */
const AUTOPOST_SINCE = '2026-12-28';

/** Same cap as /admin/social. */
const MAX_PHOTOS = 6;

export const repairUrl = (slug: string) => `https://www.werepairmac.co.uk/repairs/${slug}`;
const topicId = (slug: string) => `repair:${slug}`;

export function autopostMessage(study: CaseStudy): string {
  return [
    study.excerpt,
    `Got a similar problem? Call or WhatsApp ${PHONE_DISPLAY}. We come to you. No fix, no fee. 90-day warranty.`,
    `Photos and full write-up: ${repairUrl(study.slug)}`,
  ].join('\n\n');
}

export type AutopostResult =
  | { status: 'nothing-due' }
  | { status: 'already-on-facebook'; slug: string; postId: string }
  | { status: 'posted'; slug: string; postId: string; permalink: string };

/** Posts the oldest repair still waiting. One per run, so a backlog is spread out. */
export async function autopostNextRepair(): Promise<AutopostResult> {
  // The branch tip, not the bundle: a post made since the last build counts.
  const posted = new Set((await branchLog()).map((e) => e.topicId));

  const study = getAllCaseStudies()
    .filter(
      (c) => c.publishedAt >= AUTOPOST_SINCE && c.facebook !== false && !posted.has(topicId(c.slug))
    )
    .at(-1);
  if (!study) return { status: 'nothing-due' };

  const record = (postId: string) =>
    appendToLog({
      topicId: topicId(study.slug),
      postedAt: new Date().toISOString(),
      postId,
      imageSource: 'real',
      preview: study.excerpt.slice(0, 120),
    });

  // The log is written after the post, so a failed write would otherwise repeat
  // the post every day. The Page itself is the final word on what is out. If it
  // cannot be read this throws, and nothing is posted.
  const existing = await findPostMentioning(repairUrl(study.slug));
  if (existing) {
    await record(existing);
    return { status: 'already-on-facebook', slug: study.slug, postId: existing };
  }

  const images = await Promise.all(study.photos.slice(0, MAX_PHOTOS).map((p) => loadRealPhoto(p.src)));
  const { postId, permalink } = await postPhotos(images, autopostMessage(study));
  await record(postId);
  return { status: 'posted', slug: study.slug, postId, permalink };
}
