'use client';
import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { Icon } from './Icon';
import { Logo } from './Logo';

const LINKS = ['services', 'works', 'about', 'partners', 'contact'] as const;
const LANGS = [
  { code: 'hy', short: 'Հայ', name: 'Հայերեն' },
  { code: 'ru', short: 'Рус', name: 'Русский' },
  { code: 'en', short: 'Eng', name: 'English' },
] as const;

export function Header({ phone }: { phone: { label: string; href: string } }) {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname, locale]);
  useEffect(() => {
    if (!open) return;
    const wide = matchMedia('(min-width: 1100px)');
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close();
        burger.current?.focus();
      }
    };
    document.body.style.overflow = 'hidden';
    document.querySelector('main')?.setAttribute('inert', '');
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', close);
    return () => {
      document.body.style.overflow = '';
      document.querySelector('main')?.removeAttribute('inert');
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', close);
    };
  }, [open]);

  const links = LINKS.map((key) => (
    <Link key={key} href={`/${key}`} aria-current={pathname === `/${key}` ? 'page' : undefined} onClick={() => setOpen(false)}>
      {t(`nav.${key}`)}
    </Link>
  ));
  const langs = (
    <div className="lang" role="group" aria-label={t('nav.language')}>
      {LANGS.map(({ code, short, name }) => (
        <Link key={code} href={pathname} locale={code} lang={code} aria-label={name} aria-current={code === locale ? 'true' : undefined} scroll={false}>
          {short}
        </Link>
      ))}
    </div>
  );

  return (
    <>
      <header className={open ? 'header dark' : 'header'}>
        <div className="wrap">
          <Link href="/" className="header-logo" aria-label={`${t('brand')}, ${t('nav.home')}`}>
            <Logo />
          </Link>
          <nav className="nav" aria-label={t('nav.main')}>{links}</nav>
          {langs}
          <a className="btn" href={phone.href}>{phone.label}</a>
          <button ref={burger} type="button" className="burger" aria-expanded={open} aria-controls="menu" aria-label={t(open ? 'nav.close' : 'nav.open')} onClick={() => setOpen(!open)}>
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </header>
      <div id="menu" className="menu" data-open={open} inert={!open}>
        <nav aria-label={t('nav.main')}>{links}</nav>
        {langs}
      </div>
    </>
  );
}
