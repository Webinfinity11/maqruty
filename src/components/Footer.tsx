import { getTranslations } from 'next-intl/server';
import type { ServiceView, SettingsView } from '@/content';
import { Link } from '@/i18n/navigation';
import { Logo } from './Logo';

export async function Footer({ settings: s, services }: { settings: SettingsView; services: ServiceView[] }) {
  const t = await getTranslations();
  return (
    <footer className="footer dark" data-hides-callbar>
      <div className="wrap">
        <div className="footer-cols">
          <Link className="footer-logo" href="/" aria-label={`${t('brand')}, ${t('nav.home')}`}><Logo /></Link>
          <nav className="footer-services" aria-labelledby="footer-services">
            <h2 id="footer-services">{t('nav.services')}</h2>
            <ul>
              {services.map(({ id, title }) => <li key={id}><Link href={`/services#${id}`}>{title}</Link></li>)}
            </ul>
          </nav>
          <nav aria-labelledby="footer-company">
            <h2 id="footer-company">{t('footer.company')}</h2>
            <ul>
              {(['works', 'about', 'partners'] as const).map((key) => (
                <li key={key}><Link href={`/${key}`}>{t(`nav.${key}`)}</Link></li>
              ))}
            </ul>
          </nav>
          <div>
            <h2><Link href="/contact">{t('nav.contact')}</Link></h2>
            <address>
              <a className="footer-phone" href={s.phone.href}>{s.phone.label}</a>
              <a className="footer-phone" href={s.phoneAlt.href}>{s.phoneAlt.label}</a>
              <a href={`mailto:${s.email}`}>{s.email}</a>
              <a href={s.mapUrl} target="_blank" rel="noreferrer">{s.address}</a>
            </address>
          </div>
        </div>
        <small>© {new Date().getFullYear()} {s.legalName}. {t('footer.rights')}</small>
      </div>
    </footer>
  );
}
