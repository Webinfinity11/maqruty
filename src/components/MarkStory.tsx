'use client';
import { useRef } from 'react';
import { useTranslations } from 'next-intl';
import { BIN_PATH, LEAF_PATH } from '@/brand-paths';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';

export function MarkStory() {
  const t = useTranslations('about');
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap
        .timeline({ scrollTrigger: { trigger: '.mark-art', start: 'top 80%', end: 'center 45%', scrub: 0.5 } })
        .fromTo('.mark-draw', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', duration: 0.6 }, 0)
        .from('.mark-leaf', { y: -120, opacity: 0, rotation: -20, svgOrigin: '80 60', ease: 'power1.out', duration: 0.5 }, 0.5);
    });
  }, { scope: root });
  return (
    <section ref={root} className="section dark">
      <div className="wrap mark">
        <svg className="mark-art" viewBox="0 0 194.6 192" aria-hidden="true">
          <mask id="story-mask" maskUnits="userSpaceOnUse" x="-10" y="0" width="230" height="210">
            <path className="mark-draw" pathLength={1} strokeDasharray="1" fill="none" stroke="#fff" strokeWidth="36" d="M15.7 38V137.2C15.7 159 33 177.1 54.7 177.1H104.9C126.6 177.1 143.9 159 143.9 137.2V56.9H198" />
          </mask>
          <path fill="#fff" mask="url(#story-mask)" d={BIN_PATH} />
          <path className="mark-leaf" fill="#27ae58" fillRule="evenodd" d={LEAF_PATH} />
        </svg>
        <div>
          <h2>{t('markTitle')}</h2>
          <p className="lead">{t('mark1')}</p>
          <p className="lead">{t('mark2')}</p>
        </div>
      </div>
    </section>
  );
}
