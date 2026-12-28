'use client';

import { useState } from 'react';
import Image from 'next/image';
import { PlayIcon } from '@/components/Icons';

/**
 * YouTube video that only loads when the visitor presses play. The player sets
 * cookies and is heavy, so until then the page shows our own copy of the
 * thumbnail and makes no request to YouTube (same approach as LocationMap).
 */
export default function RepairVideo({
  youtubeId,
  title,
  poster,
}: {
  youtubeId: string;
  title: string;
  /** Path under /public, 16:9. */
  poster: string;
}) {
  const [play, setPlay] = useState(false);

  return (
    <div>
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-brand-dark shadow-lg">
        {play ? (
          <iframe
            title={title}
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
            className="absolute inset-0 h-full w-full border-0"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlay(true)}
            aria-label={`Play video: ${title}`}
            className="group absolute inset-0 h-full w-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-accent-300"
          >
            <Image src={poster} alt="" fill className="object-cover" sizes="(max-width: 896px) 100vw, 896px" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-600 text-white shadow-lg transition-transform group-hover:scale-110 md:h-20 md:w-20">
                <PlayIcon className="h-8 w-8 md:h-10 md:w-10" />
              </span>
            </span>
          </button>
        )}
      </div>
      <p className="mt-3 text-center text-sm text-gray-600">
        Playing loads YouTube, which may set cookies.{' '}
        <a
          href={`https://www.youtube.com/watch?v=${youtubeId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand underline"
        >
          Watch on YouTube
        </a>
      </p>
    </div>
  );
}
