'use client';
import Image from 'next/image';
import { useState } from 'react';
import { Icon } from './Icon';

/** YouTube is only contacted after the visitor presses play. */
export function Video({ id, title, label, poster, first }: { id: string; title: string; label: string; poster: string; first?: boolean }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="video bin-photo">
      {playing ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={`${label}: ${title}`}>
          <Image src={poster} alt="" fill sizes="(max-width: 899px) 90vw, 60vw" preload={first} />
          <span className="video-play"><Icon name="play_arrow" /></span>
        </button>
      )}
    </div>
  );
}
