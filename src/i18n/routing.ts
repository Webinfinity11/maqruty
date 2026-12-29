import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['hy', 'ru', 'en'],
  defaultLocale: 'hy',
  localePrefix: 'as-needed', // Armenian lives at "/", the others at "/ru" and "/en"
  localeDetection: false,
});
export type Locale = (typeof routing.locales)[number];
