import type { Locale } from '@/i18n/routing';

/** A string the admin will edit in all three languages. */
export type Localized = Record<Locale, string>;

export type Service = { id: string; image: string; title: Localized; text: Localized; focus?: string };
export type Work = { id: string; image: string; place: Localized; text: Localized; focus?: string };
/** `mark: false`: there is only a photo, no clean logo, so the name is set in type. */
export type Partner = { slug: string; name: string; tile: string; cover: boolean; mark?: false };
export type Settings = {
  phone: { label: string; href: string };
  phoneAlt: { label: string; href: string };
  email: string;
  mapUrl: string;
  videoId: string;
  address: Localized;
  legalName: Localized;
  facts: { years: number; employees: number; jobs: number };
};
