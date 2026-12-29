'use client';
import { useRef } from 'react';
import { useTranslations } from 'next-intl';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';
import { Icon } from './Icon';

/** Closes every page with the phone number set across the full width. */
export function CallSection({ phone }: { phone: { label: string; href: string } }) {
  const t = useTranslations();
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from('.call-number i', {
        yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.045,
        scrollTrigger: { trigger: '.call-number', start: 'top 88%', once: true },
      });
    });
  }, { scope: root });

  return (
    <section ref={root} className="call dark" data-hides-callbar>
      <div className="wrap">
        <div className="call-head">
          <div>
            <h2>{t('call.title')}</h2>
            <p className="lead">{t('call.text')}</p>
          </div>
          <a className="btn btn--sun" href={phone.href}>
            <Icon name="call" />
            {t('cta.call')}
          </a>
        </div>
        <a className="call-number" href={phone.href} aria-label={phone.label}>
          {phone.label.split(' ').map((group, g) => (
            <span key={g} aria-hidden="true">{[...group].map((digit, i) => <i key={i}>{digit}</i>)}</span>
          ))}
        </a>
      </div>
    </section>
  );
}
