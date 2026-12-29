'use client';
import { useRef, type ReactNode } from 'react';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';
import { whenPageOpens } from '@/lib/intro';

/** Photo that is lowered into view, keeping its rounded bottom edge all the way down. */
export function Drop({ children, className = '' }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const el = root.current!;
      const outer = gsap.timeline({ paused: true })
        .from(el, { yPercent: -101, duration: 1, ease: 'power4.out' }, 0)
        .from(el.firstElementChild, { yPercent: 60, duration: 1, ease: 'power4.out' }, 0);
      let stop = () => {};
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        stop = whenPageOpens(() => outer.play());
      }, { threshold: 0.12 });
      io.observe(el.parentElement!);
      return () => { io.disconnect(); stop(); };
    });
  }, { scope: root });
  return (
    <div className={`drop ${className}`}>
      <div ref={root} className="bin-photo">{children}</div>
    </div>
  );
}
