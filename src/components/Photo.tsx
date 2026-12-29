'use client';
import { useRef, type ReactNode } from 'react';
import { gsap, MOTION_OK, useGSAP } from '@/lib/gsap';

/** Straight-edged photo. It uncovers on arrival and drifts slightly inside its frame while scrolling. */
export function Photo({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const frame = root.current!;
      gsap.from(frame, {
        clipPath: 'inset(0 0 100% 0)', duration: 1.2, delay: innerWidth < 900 ? 0 : delay, ease: 'power3.inOut',
        scrollTrigger: { trigger: frame, start: 'top 82%', once: true },
      });
      gsap.fromTo(frame.firstElementChild, { yPercent: -5 }, {
        yPercent: 5, ease: 'none',
        scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  }, { scope: root });
  return <div ref={root} className="photo"><div>{children}</div></div>;
}
