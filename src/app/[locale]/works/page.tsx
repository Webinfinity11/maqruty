import type { CSSProperties } from 'react';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Photo } from '@/components/Photo';
import { Video } from '@/components/Video';
import { getSettings, getWorks } from '@/content';
import { pageLocale, pageMeta, type PageProps } from '@/lib/page';

export const generateMetadata = pageMeta('works');

const GALLERY = ['green-crew-alley', 'shacman-side', 'festival-sweeper', 'vacuum', 'park-alley', 'road-sweeper', 'night-truck', 'loading-crew'];

/** Crops that bring the people closer. */
const CROP: Record<string, CSSProperties> = {
  metsamor: { objectPosition: '12% 50%' },
  noravan: { objectPosition: '50% 32%', transform: 'scale(1.45)', transformOrigin: '56% 46%' },
  nalbandyan: { objectPosition: '50% 78%', transform: 'scale(1.15)', transformOrigin: '42% 62%' },
};

export default async function Works(props: PageProps) {
  const locale = await pageLocale(props);
  const [t, works, settings] = await Promise.all([getTranslations(), getWorks(locale), getSettings(locale)]);
  // the video above shows the first one
  const [lead, ...rest] = works;
  return (
    <>
      <div className="wrap page-head">
        <h1>{t('works.title')}</h1>
        <p className="lead">{t('works.text')}</p>
      </div>
      <div className="wrap"><Video id={settings.videoId} title={t('home.videoTitle')} label={t('home.video')} poster="/img/team-festival.webp" first /></div>
      <div className="wrap work-lead">
        <h2>{lead.place}</h2>
        <p>{lead.text}</p>
      </div>
      <ul className="wrap work-list">
        {rest.map((w, i) => (
          <li key={w.id}>
            <Photo delay={i * 0.14}><Image src={`/img/${w.image}.webp`} alt="" fill sizes={`(max-width: 899px) 100vw, ${i ? 80 : 60}vw`} style={CROP[w.id]} /></Photo>
            <h2>{w.place}</h2>
            <p>{w.text}</p>
          </li>
        ))}
      </ul>
      <section className="section dark">
        <div className="wrap">
          <h2>{t('works.gallery')}</h2>
          <div className="gallery">
            {GALLERY.map((name) => (
              <div key={name} className="bin-photo"><Image src={`/img/${name}.webp`} alt="" fill sizes="(max-width: 699px) 46vw, 24vw" /></div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
