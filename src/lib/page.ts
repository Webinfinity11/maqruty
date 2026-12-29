import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { Locale } from '@/i18n/routing';

export type PageProps = { params: Promise<{ locale: Locale }> };

export async function pageLocale({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return locale;
}

export const pageMeta = (page: 'services' | 'works' | 'about' | 'partners' | 'contact') =>
  async ({ params }: PageProps): Promise<Metadata> => {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: page });
    return { title: t('title'), description: t('text') };
  };
