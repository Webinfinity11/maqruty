// The only door to site content. Pages never import data.ts directly, so when the
// admin panel arrives only these functions change (fetch from the API / database).
import type { Locale } from '@/i18n/routing';
import * as data from './data';
import partners from './partners.json';
import type { Localized, Partner } from './types';

const pick = (value: Localized, locale: Locale) => value[locale];

export async function getSettings(locale: Locale) {
  const s = data.settings;
  return { ...s, address: pick(s.address, locale), legalName: pick(s.legalName, locale) };
}

export async function getServices(locale: Locale) {
  return data.services.map((s) => ({ ...s, title: pick(s.title, locale), text: pick(s.text, locale) }));
}

export async function getWorks(locale: Locale) {
  return data.works.map((w) => ({ ...w, place: pick(w.place, locale), text: pick(w.text, locale) }));
}

export async function getPartners(): Promise<Partner[]> {
  return partners as Partner[];
}

/** The ones on the home page, in order. */
export async function getFeaturedPartners(): Promise<Partner[]> {
  const all = await getPartners();
  return data.featuredPartners.flatMap((slug) => all.find((p) => p.slug === slug) ?? []);
}

export type ServiceView = Awaited<ReturnType<typeof getServices>>[number];
export type WorkView = Awaited<ReturnType<typeof getWorks>>[number];
export type SettingsView = Awaited<ReturnType<typeof getSettings>>;
