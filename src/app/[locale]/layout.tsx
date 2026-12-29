import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { CallBar } from '@/components/CallBar';
import { CallSection } from '@/components/CallSection';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Intro, IntroScript } from '@/components/Intro';
import { PageTransition } from '@/components/PageTransition';
import { getServices, getSettings } from '@/content';
import { routing } from '@/i18n/routing';
import '@/styles/base.css';
import '@/styles/chrome.css';
import '@/styles/sections.css';

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

export const viewport: Viewport = { themeColor: '#0c4a34', viewportFit: 'cover' };
export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale });
  return {
    title: { default: t('meta.title'), template: `%s | ${t('brand')}` },
    description: t('meta.description'),
  };
}

export default async function Layout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [t, settings, services] = await Promise.all([getTranslations(), getSettings(locale), getServices(locale)]);

  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <IntroScript />
        <noscript><style>{'.intro{display:none}'}</style></noscript>
        <NextIntlClientProvider>
          <Intro />
          <a className="skip" href="#content">{t('nav.skip')}</a>
          <Header phone={settings.phone} />
          <PageTransition>
            {children}
            <CallSection phone={settings.phone} />
          </PageTransition>
          <Footer settings={settings} services={services} />
          <CallBar href={settings.phone.href} label={t('cta.call')} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
