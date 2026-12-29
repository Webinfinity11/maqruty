import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Drop } from '@/components/Drop';
import { MarkStory } from '@/components/MarkStory';
import { getSettings } from '@/content';
import { pageLocale, pageMeta, type PageProps } from '@/lib/page';

export const generateMetadata = pageMeta('about');

export default async function About(props: PageProps) {
  const locale = await pageLocale(props);
  const [t, { facts }] = await Promise.all([getTranslations('about'), getSettings(locale)]);
  return (
    <>
      <div className="wrap page-head">
        <h1>{t('title')}</h1>
        <p className="lead">{t('text')}</p>
      </div>
      <div className="wrap"><Drop className="about-photo"><Image src="/img/team-trucks.webp" alt={t('team')} fill sizes="94vw" preload quality={85} /></Drop></div>
      <dl className="wrap facts">
        <div><dt>{t('years')}</dt><dd>{facts.years}+</dd></div>
        <div><dt>{t('employees')}</dt><dd>{facts.employees}+</dd></div>
        <div><dt>{t('jobs')}</dt><dd>{facts.jobs}+</dd></div>
      </dl>
      <MarkStory />
      <section className="section wrap values">
        <h2>{t('valuesTitle')}</h2>
        <ul>
          {(['v1', 'v2', 'v3'] as const).map((v) => (
            <li key={v}><h3>{t(v)}</h3><p>{t(`${v}t`)}</p></li>
          ))}
        </ul>
      </section>
      <section className="wrap people">
        <h2>{t('people')}</h2>
        <div className="people-grid">
          {([['team-green', 'p1'], ['team-drivers', 'p3'], ['office-team', 'p2']] as const).map(([image, caption]) => (
            <figure key={image}>
              <Drop><Image src={`/img/${image}.webp`} alt="" fill sizes="(max-width: 899px) 92vw, 60vw" /></Drop>
              <figcaption>{t(caption)}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}
