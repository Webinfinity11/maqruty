'use client';
import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslations } from 'next-intl';
import type { WorkView } from '@/content';
import map from '@/content/map.json';
import { holdRow } from '@/lib/hold';
import { Icon } from './Icon';

type Place = keyof typeof map.places;
type Key = keyof typeof map.provinces;
const PROVINCES: { key: Key; city: Place; places: Place[]; zoom: number }[] = [
  { key: 'armavir', city: 'metsamor', places: ['metsamor', 'nalbandyan', 'noravan'], zoom: 2.5 },
  { key: 'vayots', city: 'yeghegnadzor', places: ['yeghegnadzor'], zoom: 2.3 },
];

/** Relief map of Armenia. Opening a province moves the map to it and lists the work done there. */
export function Coverage({ works, phone }: { works: WorkView[]; phone: { href: string } }) {
  const t = useTranslations('home');
  const root = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  const [open, setOpen] = useState<Key | null>(null);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true);
        io.disconnect();
      }
    }, { threshold: 0.3 });
    io.observe(root.current!.querySelector('.cov-stage')!);
    return () => io.disconnect();
  }, []);

  const toggle = (key: Key, button?: HTMLElement) => {
    setOpen(open === key ? null : key);
    if (button) holdRow(button);
  };
  const target = PROVINCES.find((p) => p.key === open);
  const camera = (() => {
    if (!target) return { '--s': 1 };
    const box = map.provinces[target.key];
    const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
    return { '--s': target.zoom, '--x': `${50 - x * target.zoom}%`, '--y': `${50 - y * target.zoom}%` };
  })() as CSSProperties;
  const box = (key: Key) => {
    const b = map.provinces[key];
    return { left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%` };
  };
  const pin = (place: Place, name: string, kind: string, shown = true) => (
    <span key={place} className={`cov-pin cov-pin--${kind}`} data-shown={shown} style={{ left: `${map.places[place][0]}%`, top: `${map.places[place][1]}%` }}>{name}</span>
  );
  const work = (id: Place) => works.find((w) => w.id === id);

  return (
    <section ref={root} className="cov dark" data-seen={seen}>
      <div className="cov-stage">
        <div className="cov-map" style={{ ...camera, aspectRatio: `${map.width} / ${map.height}` }} aria-hidden="true">
          <img src="/img/map/armenia.webp" alt="" width={map.width} height={map.height} loading="lazy" />
          {PROVINCES.map(({ key }) => (
            <button key={key} type="button" tabIndex={-1} className={`cov-land cov-land--${key}`} data-dim={!!open && open !== key} style={box(key)} onClick={() => toggle(key)}>
              <img src={`/img/map/${key}.webp`} alt="" loading="lazy" />
            </button>
          ))}
          {pin('yerevan', t('yerevan'), 'far cov-pin--yerevan', !!open)}
          {PROVINCES.flatMap(({ key, city, places }) => places.map((p) => pin(p, work(p)?.place ?? '', `${p === city ? 'city' : 'village'} cov-pin--${p}`, p === city ? !open || open === key : open === key)))}
        </div>
      </div>
      <div className="wrap cov-body">
        <div className="cov-copy">
          <h2>{t('coverage')}</h2>
          <ul className="cov-list">
            {PROVINCES.map(({ key, places }) => (
              <li key={key} data-open={open === key}>
                <h3>
                  <button type="button" aria-expanded={open === key} aria-controls={`cov-${key}`} onClick={(e) => toggle(key, e.currentTarget)}>
                    <span>{t(key)}<small>{t(`${key}Text`)}</small></span>
                    <i className="cov-sign" aria-hidden="true" />
                  </button>
                </h3>
                <div id={`cov-${key}`} className="cov-more" inert={open !== key}>
                  <ul>
                    {places.map((id) => {
                      const w = work(id);
                      return w && (
                        <li key={id}>
                          <span className="cov-photo"><Image src={`/img/${w.image}.webp`} alt="" fill sizes="96px" /></span>
                          <div><h4>{w.place}</h4><p>{w.text}</p></div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
          <p className="cov-business">{t('businesses')}</p>
          <div className="cov-ask">
            <p>{t('covAsk')}</p>
            <a className="btn cov-call" data-hides-callbar href={phone.href}><Icon name="call" /><span>{t('covCall')}</span></a>
          </div>
        </div>
      </div>
    </section>
  );
}
