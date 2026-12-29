import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Drop } from '@/components/Drop';
import { Steps } from '@/components/Steps';
import { getServices, getSettings } from '@/content';
import { pageLocale, pageMeta, type PageProps } from '@/lib/page';

export const generateMetadata = pageMeta('services');

export default async function Services(props: PageProps) {
  const locale = await pageLocale(props);
  const [t, services, settings] = await Promise.all([getTranslations('services'), getServices(locale), getSettings(locale)]);
  return (
    <>
      <div className="wrap page-head">
        <h1>{t('title')}</h1>
        <p className="lead">{t('text')}</p>
      </div>
      <ul className="wrap svc-grid">
        {services.map((s, i) => (
          <li key={s.id} id={s.id}>
            <Drop><Image src={`/img/${s.image}.webp`} alt="" fill sizes="(max-width: 699px) 92vw, 46vw" preload={i < 2} style={{ objectPosition: s.focus }} /></Drop>
            <h2>{s.title}</h2>
            <p>{s.text}</p>
          </li>
        ))}
      </ul>
      <Steps phone={settings.phone} />
    </>
  );
}
