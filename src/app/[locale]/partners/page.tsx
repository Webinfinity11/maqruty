import { getTranslations } from 'next-intl/server';
import { PartnerGrid } from '@/components/PartnerGrid';
import { getPartners } from '@/content';
import { pageLocale, pageMeta, type PageProps } from '@/lib/page';

export const generateMetadata = pageMeta('partners');

export default async function Partners(props: PageProps) {
  await pageLocale(props);
  const [t, partners] = await Promise.all([getTranslations('partners'), getPartners()]);
  return (
    <>
      <div className="wrap page-head">
        <h1>{t('title')}</h1>
        <p className="lead">{t('text')}</p>
      </div>
      <div className="wrap partner-section">
        <PartnerGrid partners={partners} unnamed={t('unnamed')} more={t('more')} />
      </div>
    </>
  );
}
