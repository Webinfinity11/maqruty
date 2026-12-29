import { getTranslations } from 'next-intl/server';
import { ContactForm } from '@/components/ContactForm';
import { Icon } from '@/components/Icon';
import { getSettings } from '@/content';
import { pageLocale, pageMeta, type PageProps } from '@/lib/page';

export const generateMetadata = pageMeta('contact');

export default async function Contact(props: PageProps) {
  const locale = await pageLocale(props);
  const [t, s] = await Promise.all([getTranslations('contact'), getSettings(locale)]);
  return (
    <div className="wrap contact">
      <div className="contact-info dark">
        <h1>{t('title')}</h1>
        <p className="lead">{t('text')}</p>
        <a className="contact-phone" href={s.phone.href}>{s.phone.label}</a>
        <dl>
          <div><dt>{t('phone')}</dt><dd><a href={s.phoneAlt.href}>{s.phoneAlt.label}</a></dd></div>
          <div><dt>{t('email')}</dt><dd><a href={`mailto:${s.email}`}>{s.email}</a></dd></div>
          <div><dt>{t('address')}</dt><dd>{s.address}<br /><a className="more" href={s.mapUrl} target="_blank" rel="noreferrer"><Icon name="location_on" />{t('map')}</a></dd></div>
        </dl>
      </div>
      <ContactForm email={s.email} />
    </div>
  );
}
