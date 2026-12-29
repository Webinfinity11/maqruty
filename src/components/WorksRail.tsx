'use client';
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';
import { Icon } from './Icon';

/** A row of works that moves sideways: arrows, mouse drag, a track that can be pulled, and normal touch scroll. */
export function WorksRail({ label, prev, next, children }: { label: string; prev: string; next: string; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLUListElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const drag = useRef({ on: false, moved: false, x: 0, left: 0, speed: 0, time: 0 });
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = () => {
    const el = rail.current!;
    const size = el.clientWidth / el.scrollWidth;
    const max = el.scrollWidth - el.clientWidth;
    const at = max > 0 ? Math.min(1, Math.max(0, el.scrollLeft / max)) : 0;
    thumb.current!.style.width = `${size * 100}%`;
    thumb.current!.style.transform = `translateX(${at * (1 / size - 1) * 100}%)`;
    const start = el.scrollLeft < 8;
    const end = el.scrollLeft > max - 8;
    setEdge((s) => (s.start === start && s.end === end ? s : { start, end }));
  };

  useEffect(() => {
    const ro = new ResizeObserver(measure);
    ro.observe(rail.current!);
    return () => ro.disconnect();
  }, []);

  // The row arrives from the side, the same way it can be moved
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from(rail.current, { x: () => innerWidth * 0.3, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: root.current, start: 'top 78%', once: true } });
    });
  }, { scope: root });

  const glide = (left: number) => rail.current!.scrollTo({ left, behavior: matchMedia(MOTION_OK).matches ? 'smooth' : 'auto' });
  /** Scroll positions at which each work starts at the page margin. */
  const stops = () => {
    const items = [...rail.current!.children] as HTMLElement[];
    return items.map((li) => li.offsetLeft - items[0].offsetLeft);
  };
  const step = (dir: 1 | -1) => {
    const now = rail.current!.scrollLeft;
    const to = dir > 0 ? stops().find((s) => s > now + 8) : stops().findLast((s) => s < now - 8);
    if (to !== undefined) glide(to);
  };

  const down = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button) return;
    drag.current = { on: true, moved: false, x: e.clientX, left: rail.current!.scrollLeft, speed: 0, time: e.timeStamp };
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d.on) return;
    const by = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(by) < 6) return;
      d.moved = true;
      rail.current!.setPointerCapture(e.pointerId);
      rail.current!.dataset.drag = '';
    }
    d.speed = e.movementX / Math.max(1, e.timeStamp - d.time);
    d.time = e.timeStamp;
    rail.current!.scrollLeft = d.left - by;
  };
  const up = (e: PointerEvent) => {
    const d = drag.current;
    if (!d.on) return;
    d.on = false;
    if (!d.moved) return;
    delete rail.current!.dataset.drag;
    // Carry on in the direction of the throw and settle on the nearest work
    const thrown = e.timeStamp - d.time < 80 ? d.speed * 320 : 0;
    const aim = rail.current!.scrollLeft - thrown;
    glide(stops().reduce((a, b) => (Math.abs(b - aim) < Math.abs(a - aim) ? b : a)));
  };

  const pull = (e: PointerEvent<HTMLDivElement>) => {
    if (e.type === 'pointerdown') e.currentTarget.setPointerCapture(e.pointerId);
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = e.currentTarget.getBoundingClientRect();
    const el = rail.current!;
    el.scrollLeft = ((e.clientX - box.left) / box.width) * el.scrollWidth - el.clientWidth / 2;
  };

  return (
    <div ref={root} className="works">
      <ul
        ref={rail} className="rail" tabIndex={0} aria-label={label} onScroll={measure}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          // letting go of a drag over the video must not start it
          if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; }
        }}
      >
        {children}
      </ul>
      <div className="wrap rail-nav">
        <div className="rail-track" aria-hidden="true" onPointerDown={pull} onPointerMove={pull}><span ref={thumb} /></div>
        <button type="button" className="rail-prev" aria-label={prev} aria-disabled={edge.start} onClick={() => step(-1)}><Icon name="arrow_forward" /></button>
        <button type="button" className="rail-next" aria-label={next} aria-disabled={edge.end} onClick={() => step(1)}><Icon name="arrow_forward" /></button>
      </div>
    </div>
  );
}
