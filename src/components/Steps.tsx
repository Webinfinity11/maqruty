import { getTranslations } from 'next-intl/server';

export async function Steps({ phone }: { phone: { href: string } }) {
  const t = await getTranslations('steps');
  return (
    <section className="section wrap">
      <h2>{t('title')}</h2>
      <ol className="steps">
        <li><span aria-hidden="true">1</span><h3>{t('s1')}</h3><p><a href={phone.href}>{t('t1')}</a></p></li>
        <li><span aria-hidden="true">2</span><h3>{t('s2')}</h3><p>{t('t2')}</p></li>
        <li><span aria-hidden="true">3</span><h3>{t('s3')}</h3><p>{t('t3')}</p></li>
      </ol>
    </section>
  );
}
