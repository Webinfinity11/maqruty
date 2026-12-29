'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { ServiceView } from '@/content';
import { Link } from '@/i18n/navigation';
import { holdRow } from '@/lib/hold';

/**
 * One large photo and the list of services. Each service stays for a few seconds (the line under it fills up),
 * waits while the pointer is over the section, and stops for good once the visitor picks one.
 */
export function ServiceList({ services }: { services: ServiceView[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [{ active, previous }, setShown] = useState({ active: 0, previous: -1 });
  const [inView, setInView] = useState(false);
  const [picked, setPicked] = useState(false);
  const [folded, setFolded] = useState(false);
  const show = (i: number) => setShown((s) => (s.active === i ? s : { active: i, previous: s.active }));

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.45 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  const pick = (i: number, row: HTMLElement) => {
    setPicked(true);
    setFolded(i === active && !folded);
    show(i);
    if (matchMedia('(max-width: 899px)').matches) holdRow(row);
  };

  return (
    <div ref={root} className="svc" data-run={inView && !picked} data-down={active > previous}>
      <Link className="svc-stage" href={`/services#${services[active].id}`} aria-label={services[active].title}>
        {services.map((s, i) => (
          <span key={s.id} className="svc-photo" data-state={i === active ? 'active' : i === previous ? 'previous' : 'idle'}>
            <Image src={`/img/${s.image}.webp`} alt="" fill sizes="(max-width: 899px) 1px, 58vw" style={{ objectPosition: s.focus }} />
          </span>
        ))}
      </Link>
      <ul className="svc-list">
        {services.map((s, i) => (
          <li key={s.id} data-active={i === active && !folded}>
            <h3>
              <button
                type="button" aria-expanded={i === active && !folded} aria-controls={`svc-${s.id}`}
                onClick={(e) => pick(i, e.currentTarget)}
              >
                {s.title}
                <i className="svc-sign" aria-hidden="true" />
              </button>
            </h3>
            <div id={`svc-${s.id}`} className="svc-more" inert={i !== active || folded}>
              <div>
                <span className="svc-inline"><Image src={`/img/${s.image}.webp`} alt="" fill sizes="(max-width: 899px) 100vw, 1px" style={{ objectPosition: s.focus }} /></span>
                <p>{s.text}</p>
              </div>
            </div>
            <i className="svc-time" aria-hidden="true" onAnimationEnd={() => show((i + 1) % services.length)} />
          </li>
        ))}
      </ul>
    </div>
  );
}
