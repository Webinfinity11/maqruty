'use client';
import { useEffect, ViewTransition, type ReactNode } from 'react';
import { useLocale } from 'next-intl';
import { usePathname } from '@/i18n/navigation';
import { ScrollTrigger } from '@/lib/gsap';

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const locale = useLocale();

  // Scroll scenes are measured while the old page is still leaving, so measure again once it has gone
  useEffect(() => {
    const id = setTimeout(() => ScrollTrigger.refresh(), 750);
    return () => clearTimeout(id);
  }, [pathname, locale]);

  return (
    <ViewTransition key={pathname} enter="page-in" exit="page-out" default="none">
      <main id="content">{children}</main>
    </ViewTransition>
  );
}
