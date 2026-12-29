'use client';
import Image from 'next/image';
import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import type { Partner } from '@/content/types';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';

const CRUISE = 5; // degrees per second when nobody touches it
const BROWSE = 2; // slower while the pointer is over it, so a logo can be looked at
const SIGHT = 72; // logos further round than this are beside or behind the viewer
const DEG = 180 / Math.PI;

/** Partners on the inside of a slowly turning drum. It can be thrown by mouse or finger, and page scroll pushes it. */
export function PartnerRing({ partners, label }: { partners: Partner[]; label: string }) {
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLUListElement>(null);
  const spin = useRef({ angle: 0, speed: 0, held: false, over: false, rest: false, x: 0, time: 0, radius: 1 });
  const gap = 360 / partners.length;

  const draw = () => {
    [...ring.current!.children].forEach((li, i) => {
      const at = gsap.utils.wrap(-180, 180, i * gap - spin.current.angle);
      const seen = Math.abs(at) <= SIGHT;
      (li as HTMLElement).style.visibility = seen ? 'visible' : 'hidden';
      if (seen) (li as HTMLElement).style.setProperty('--at', `${at.toFixed(3)}deg`);
    });
  };

  useGSAP(() => {
    const s = spin.current;
    const measure = () => { s.radius = ((ring.current!.offsetWidth * 1.07) / 2) / Math.tan(Math.PI / partners.length); };
    measure();
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const turn = (_: number, ms: number) => {
        if (s.held) return;
        const dt = Math.min(ms, 50) / 1000;
        const aim = s.rest ? 0 : s.over ? BROWSE : CRUISE;
        s.speed += (aim - s.speed) * (1 - Math.exp(-dt * 1.9));
        if (Math.abs(s.speed) < 0.02) return;
        s.angle += s.speed * dt;
        draw();
      };
      ScrollTrigger.create({
        trigger: root.current, start: 'top bottom', end: 'bottom top',
        onToggle: (self) => (self.isActive ? gsap.ticker.add(turn) : gsap.ticker.remove(turn)),
        onUpdate: (self) => {
          const push = gsap.utils.clamp(-38, 38, self.getVelocity() / 45);
          if (!s.held && Math.abs(push) > Math.abs(s.speed)) s.speed += (push - s.speed) * 0.12;
        },
      });
      // it is already turning fast when it comes into view, then settles
      ScrollTrigger.create({ trigger: root.current, start: 'top 80%', once: true, onEnter: () => { s.speed = 75; } });
      return () => gsap.ticker.remove(turn);
    });
    const ro = new ResizeObserver(measure);
    ro.observe(root.current!);
    return () => ro.disconnect();
  }, { scope: root });

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    Object.assign(spin.current, { held: true, speed: 0, x: e.clientX, time: e.timeStamp });
  };
  const move = (e: PointerEvent) => {
    const s = spin.current;
    if (!s.held) return;
    const by = (-(e.clientX - s.x) / s.radius) * DEG;
    const dt = Math.max(1, e.timeStamp - s.time) / 1000;
    s.speed = gsap.utils.clamp(-220, 220, s.speed * 0.6 + (by / dt) * 0.4);
    s.angle += by;
    s.x = e.clientX;
    s.time = e.timeStamp;
    draw();
  };
  const up = (e: PointerEvent) => {
    const s = spin.current;
    if (!s.held) return;
    s.held = false;
    if (e.timeStamp - s.time > 90) s.speed = 0; // stopped before letting go
  };
  const key = (e: KeyboardEvent) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const s = spin.current;
    s.speed = 0;
    s.angle = (Math.round(s.angle / gap) + dir) * gap;
    draw();
  };

  return (
    <div ref={root} className="drum" style={{ '--n': partners.length } as CSSProperties}>
      <div
        className="drum-view" role="group" aria-label={label} tabIndex={0} onKeyDown={key}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onPointerEnter={(e) => { spin.current.over = e.pointerType === 'mouse'; }} onPointerLeave={() => { spin.current.over = false; }}
        onFocus={(e) => { spin.current.rest = e.currentTarget.matches(':focus-visible'); }} onBlur={() => { spin.current.rest = false; }}
      >
        <ul ref={ring}>
          {partners.map((p, i) => {
            const at = i * gap > 180 ? i * gap - 360 : i * gap;
            return (
              <li key={p.slug} style={{ '--at': `${at}deg`, background: p.tile, visibility: Math.abs(at) > SIGHT ? 'hidden' : 'visible' } as CSSProperties}>
                <Image src={`/img/partners/${p.slug}.webp`} alt={p.name} fill sizes="400px" loading="eager" fetchPriority="low" draggable={false} />
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
