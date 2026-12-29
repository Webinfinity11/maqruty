import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Audience } from '@/components/Audience';
import { Coverage } from '@/components/Coverage';
import { Hero } from '@/components/Hero';
import { Icon } from '@/components/Icon';
import { PartnerRing } from '@/components/PartnerRing';
import { ServiceList } from '@/components/ServiceList';
import { Sweep } from '@/components/Sweep';
import { Video } from '@/components/Video';
import { WorksRail } from '@/components/WorksRail';
import { getFeaturedPartners, getServices, getSettings, getWorks } from '@/content';
import { Link } from '@/i18n/navigation';
import { pageLocale, type PageProps } from '@/lib/page';

export default async function Home(props: PageProps) {
  const locale = await pageLocale(props);
  const [t, settings, services, works, partners] = await Promise.all([
    getTranslations(), getSettings(locale), getServices(locale), getWorks(locale), getFeaturedPartners(),
  ]);

  return (
    <>
      <Hero phone={settings.phone} />
      <section className="section dark svc-section">
        <div className="wrap works-head">
          <h2>{t('home.services')}</h2>
          <Link className="more" href="/services">{t('cta.allServices')}<Icon name="arrow_forward" /></Link>
        </div>
        <ServiceList services={services} />
      </section>
      <section className="aud-section">
        <h2 className="wrap">{t('home.audience')}</h2>
        <Audience />
      </section>
      <Sweep phone={settings.phone} />
      <Coverage works={works} phone={settings.phone} />
      <section className="section works-section">
        <div className="wrap works-head">
          <h2>{t('home.works')}</h2>
          <Link className="more" href="/works">{t('cta.allWorks')}<Icon name="arrow_forward" /></Link>
        </div>
        <WorksRail label={t('home.works')} prev={t('home.prev')} next={t('home.next')}>
          <li className="rail-video">
            <Video id={settings.videoId} title={t('home.videoTitle')} label={t('home.video')} poster="/img/team-festival.webp" />
            <h3>{works[0].place}</h3>
            <p>{works[0].text}</p>
          </li>
          {works.slice(1).map((w) => (
            <li key={w.id}>
              <div className="bin-photo"><Image src={`/img/${w.image}.webp`} alt={`${w.place}. ${w.text}`} fill sizes="(max-width: 899px) 78vw, 42vw" style={{ objectPosition: w.focus }} /></div>
              <h3>{w.place}</h3>
              <p>{w.text}</p>
            </li>
          ))}
        </WorksRail>
      </section>
      <section className="section partners-section">
        <div className="wrap works-head">
          <h2>{t('home.partners')}</h2>
          <Link className="more" href="/partners">{t('cta.allPartners')}<Icon name="arrow_forward" /></Link>
        </div>
        <PartnerRing partners={partners} label={t('home.partners')} />
      </section>
    </>
  );
}
