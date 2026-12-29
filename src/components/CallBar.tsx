'use client';
import { useEffect, useState } from 'react';
import { usePathname } from '@/i18n/navigation';
import { Icon } from './Icon';

/** Phone-only call button. Steps aside while the call section itself is on screen. */
export function CallBar({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const targets = document.querySelectorAll('[data-hides-callbar]');
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      setHidden(visible.size > 0);
    });
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return (
    <a className="btn callbar" href={href} data-hidden={hidden}>
      <Icon name="call" />
      {label}
    </a>
  );
}
