'use client';
import Image from 'next/image';
import { useRef } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';
import { whenPageOpens } from '@/lib/intro';
import { LEAF_PATH } from '@/brand-paths';
import { Icon } from './Icon';
import { Leaves, type LeavesHandle } from './Leaves';
import { Vehicle, wheelTurn } from './Vehicle';

export function Hero({ phone }: { phone: { href: string } }) {
  const t = useTranslations();
  const root = useRef<HTMLElement>(null);
  const drive = useRef<HTMLDivElement>(null);
  const leaves = useRef<LeavesHandle>(null);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const truck = drive.current!;
      const width = truck.offsetWidth;
      const distance = window.innerWidth - truck.offsetLeft + 40;

      let front = window.innerWidth;
      const blow = () => {
        const now = truck.getBoundingClientRect().left;
        leaves.current?.wind(now, (front - now) / (gsap.ticker.deltaRatio(60) / 60));
        front = now;
      };

      const arrive = gsap
        .timeline({ paused: true })
        // each panel comes down as the truck passes under it
        .from('.hero-panel', { yPercent: -104, duration: 1, stagger: { each: 0.13, from: 'end' }, ease: 'power4.out' }, 0.12)
        .from('.hero-line > span', { yPercent: 112, duration: 0.85, stagger: 0.09, ease: 'power4.out' }, 0.05)
        .from('.hero-more', { opacity: 0, y: 16, duration: 0.6, ease: 'power3.out' }, 0.4)
        .from(truck, { x: distance, duration: 1.7, ease: 'power3.out', onUpdate: blow }, 0.1)
        .from('.rim', { rotation: wheelTurn('truck', width, distance), duration: 1.7, ease: 'power3.out' }, 0.1)
        // the body leans into the stop, then settles
        .fromTo('.vehicle', { rotation: 0 }, { keyframes: [{ rotation: -0.7, duration: 0.35 }, { rotation: 0, duration: 0.5 }], ease: 'sine.inOut', transformOrigin: '20% 100%' }, 1.05);

      // it pulls away again as the reader leaves
      const away = () => -window.innerWidth * 0.09;
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.5, invalidateOnRefresh: true } })
        .to('.hero-drive', { x: away, ease: 'none' }, 0)
        .fromTo('.hero-panel img', { yPercent: 0 }, { yPercent: 9, ease: 'none' }, 0)
        // the panels are at different depths, so they leave at different speeds
        .to('.hero-hang', { y: (i) => [-90, -20, -150, -60][i], ease: 'none' }, 0);

      return whenPageOpens(() => arrive.play());
    });
  }, { scope: root });

  return (
    <section ref={root} className="hero">
      <div className="wrap hero-copy">
        <h1>
          <span className="hero-line"><span>{t('hero.line1')}</span></span>{' '}
          <span className="hero-line"><span>{t('hero.line2')}</span></span>
        </h1>
        <div className="hero-more">
          <p className="lead">{t('hero.text')}</p>
          <div className="hero-cta" data-hides-callbar>
            <a className="btn" href={phone.href}><Icon name="call" />{t('cta.call')}</a>
            <Link className="btn btn--outline" href="/services">{t('nav.services')}</Link>
          </div>
        </div>
      </div>
      <div className="hero-panels" aria-hidden="true">
        <div className="hero-hang"><div className="hero-panel"><Image src="/img/bin-washing.webp" alt="" fill sizes="(max-width: 899px) 45vw, 30vw" /></div></div>
        <div className="hero-hang"><div className="hero-panel"><Image src="/img/oak.webp" alt="" fill sizes="(max-width: 899px) 60vw, 36vw" preload quality={85} /></div></div>
        <div className="hero-hang"><div className="hero-panel hero-panel--leaf"><svg viewBox="41 8 77 142"><path fillRule="evenodd" d={LEAF_PATH} /></svg></div></div>
        <div className="hero-hang"><div className="hero-panel"><Image src="/img/green-crew-alley.webp" alt="" fill sizes="(max-width: 899px) 45vw, 32vw" /></div></div>
      </div>
      <div className="hero-road" />
      <div className="hero-drive">
        <div ref={drive}><span className="hero-shadow" /><Vehicle kind="truck" alt={t('hero.truck')} firstScreen /></div>
      </div>
      <Leaves ref={leaves} from=".hero-panels" />
    </section>
  );
}
