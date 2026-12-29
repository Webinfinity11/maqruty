'use client';
import Image from 'next/image';
import { useRef, type PointerEvent } from 'react';
import type { Partner } from '@/content/types';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';

const HOLD = 1500; // ms a cell stays open when it opens by itself

const open = (cell: HTMLElement, x: number, y: number) => {
  cell.style.setProperty('--x', `${x}%`);
  cell.style.setProperty('--y', `${y}%`);
  cell.dataset.on = '';
};
/** Opens or closes a cell at the point where the pointer crossed its edge. */
const cross = (e: PointerEvent<HTMLLIElement>) => {
  const cell = e.currentTarget;
  const box = cell.getBoundingClientRect();
  cell.parentElement!.querySelectorAll<HTMLElement>('[data-on]').forEach((c) => delete c.dataset.on);
  open(cell, ((e.clientX - box.left) / box.width) * 100, ((e.clientY - box.top) / box.height) * 100);
  if (e.type === 'pointerleave') delete cell.dataset.on;
};

/** Even grid of one-colour logos. Under the pointer, and one by one on their own, they show their real colours. */
export function PartnerGrid({ partners, unnamed, more }: { partners: Partner[]; unnamed: string; more: string }) {
  const root = useRef<HTMLUListElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const grid = root.current!;
      const marks = [...grid.querySelectorAll<HTMLElement>('.partner-ink')];
      gsap.set(marks, { opacity: 0, y: 28 });
      ScrollTrigger.batch(marks, {
        start: 'top 96%', once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: { amount: 0.4 } }),
      });

      // One cell at a time opens by itself while the grid is on screen and nobody is pointing at it
      const cells = [...grid.querySelectorAll<HTMLElement>('.partner')];
      let last: HTMLElement | undefined;
      const next = () => {
        if (last) delete last.dataset.on;
        last = undefined;
        if (grid.matches(':hover')) return;
        const seen = cells.filter((c) => { const b = c.getBoundingClientRect(); return b.top > 80 && b.bottom < innerHeight; });
        if (!seen.length) return;
        last = gsap.utils.random(seen);
        open(last, gsap.utils.random(0, 100), gsap.utils.random(0, 100));
      };
      let timer = 0;
      const io = new IntersectionObserver(([e]) => {
        clearInterval(timer);
        if (e.isIntersecting) timer = window.setInterval(next, HOLD);
      });
      io.observe(grid);
      return () => { io.disconnect(); clearInterval(timer); if (last) delete last.dataset.on; };
    });
  }, { scope: root });

  return (
    <ul ref={root} className="partner-grid">
      {partners.map((p) => (
        <li key={p.slug} className="partner" onPointerEnter={cross} onPointerLeave={cross}>
          <div className="partner-ink">
            {p.mark === false
              ? <span className="partner-name">{p.name}</span>
              : <Image src={`/img/partners/ink/${p.slug}.webp`} alt={p.name || unnamed} fill sizes="(max-width: 599px) 50vw, (max-width: 1023px) 33vw, 17vw" />}
          </div>
          <div className="partner-colour" data-cover={p.cover} style={{ background: p.tile }}>
            <Image src={`/img/partners/${p.slug}.webp`} alt="" fill sizes="(max-width: 599px) 50vw, (max-width: 1023px) 33vw, 17vw" />
          </div>
        </li>
      ))}
      <li className="partner-more">{more}</li>
    </ul>
  );
}
