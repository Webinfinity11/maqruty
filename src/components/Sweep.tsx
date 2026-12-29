'use client';
import { useRef } from 'react';
import { useTranslations } from 'next-intl';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { createLitter } from '@/lib/litter';
import { Icon } from './Icon';
import { Vehicle, wheelTurn } from './Vehicle';

const BRUSH = 0.86; // where the brush meets the road, along the vehicle
const EDGE = 0.55; // where the dust begins inside its curved mask

/** How to order. Scroll drives the sweeper past the three steps and takes the dust off them. */
export function Sweep({ phone }: { phone: { label: string; href: string } }) {
  const t = useTranslations();
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const el = root.current!;
      const find = (s: string) => el.querySelector<HTMLElement>(s)!;
      const vehicle = find('.sweep-vehicle'), dust = find('.sweep-dust'), under = find('.sweep-under'), road = find('.sweep-road');
      const canvas = find('.sweep-litter') as HTMLCanvasElement;
      const rims = vehicle.querySelectorAll('.rim');
      el.classList.add('is-live');

      let vw = 0, w = 0, mask = 0, x = 0;
      const play = { p: 0 };
      let litter: ReturnType<typeof createLitter> | undefined;
      const measure = () => {
        vw = el.clientWidth;
        w = vehicle.offsetWidth;
        mask = parseFloat(getComputedStyle(dust).getPropertyValue('--edge'));
        litter?.resize(road.offsetHeight);
      };
      const render = () => {
        // it ends parked at the right, with the brush just past the kerb
        const from = -w * 1.02, to = vw - w * BRUSH + mask * 0.6;
        x = from + (to - from) * play.p;
        const edge = x + w * BRUSH - mask * EDGE;
        vehicle.style.transform = `translate3d(${x}px,${Math.sin(x / 11) * 0.8}px,0)`;
        dust.style.transform = `translate3d(${edge}px,0,0)`;
        under.style.transform = `translate3d(${-edge}px,0,0)`;
        gsap.set(rims, { rotation: wheelTurn('sweeper', w, x - from) });
      };
      measure();
      render();

      const step = (_: number, ms: number) => {
        const floor = canvas.offsetHeight - (el.querySelector<HTMLElement>('.sweep-stage')!.offsetHeight - vehicle.offsetTop - vehicle.offsetHeight) - w * 0.03;
        litter?.step(Math.min(ms, 40) / 1000, { x: x + w * BRUSH, reach: w * 0.1, floor });
      };
      const tween = gsap.to(play, {
        p: 1, ease: 'none', onUpdate: render,
        scrollTrigger: { trigger: el, start: 'top 45%', end: 'bottom bottom', scrub: 0.5 },
      });
      const run = (on: boolean) => (on ? gsap.ticker.add(step) : gsap.ticker.remove(step));
      const view = ScrollTrigger.create({
        trigger: el, start: 'top bottom', end: 'bottom top',
        onToggle: (self) => run(self.isActive),
        onRefresh: () => { measure(); render(); },
      });

      let alive = true;
      const sprite = new Image();
      sprite.src = '/img/leaves.webp';
      sprite.decode().then(() => {
        if (!alive) return;
        litter = createLitter(canvas, sprite);
        measure();
        run(view.isActive);
      }, () => {}); // without the picture the road is simply bare

      return () => {
        alive = false;
        run(false);
        tween.scrollTrigger?.kill();
        el.classList.remove('is-live');
        [vehicle, dust, under].forEach((n) => n.style.removeProperty('transform'));
      };
    });
    ScrollTrigger.sort();
  }, { scope: root });

  const steps = [
    { title: t('steps.s1'), text: phone.label },
    { title: t('steps.s2'), text: t('steps.t2') },
    { title: t('steps.s3'), text: t('steps.t3') },
  ];

  return (
    <section ref={root} className="sweep">
      <div className="sweep-stage">
        <div className="wrap sweep-copy">
          <h2 className="sweep-title">{t('home.sweep')}</h2>
          <ol className="sweep-steps" aria-label={t('steps.title')}>
            {steps.map(({ title, text }, i) => (
              <li key={title}>
                <span className="sweep-num" aria-hidden="true">{i + 1}</span>
                <h3 className="sweep-step">{title}</h3>
                {i ? <p className="sweep-note">{text}</p> : <a className="btn sweep-call" href={phone.href}><Icon name="call" />{text}</a>}
              </li>
            ))}
          </ol>
        </div>
        <div className="sweep-road" />
        {/* Covers everything: the text only exists where the sweeper has been */}
        <div className="sweep-dust" aria-hidden="true">
          <div className="sweep-under"><div className="sweep-road" /></div>
        </div>
        <Vehicle kind="sweeper" alt="" className="sweep-vehicle" />
        <canvas className="sweep-litter" aria-hidden="true" />
      </div>
    </section>
  );
}
