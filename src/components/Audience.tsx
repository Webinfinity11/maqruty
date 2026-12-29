import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Photo } from './Photo';

const GROUPS = [
  { key: 'residents', image: 'yard-cleaning', focus: '62% 50%' },
  { key: 'business', image: 'festival-sweeper', focus: '50% 12%' },
  { key: 'city', image: 'park-alley', focus: '50% 42%' },
] as const;

/** One large photo and two smaller ones. */
export function Audience() {
  const t = useTranslations('home');
  return (
    <div className="wrap aud">
      {GROUPS.map(({ key, image, focus }, i) => (
        <article key={key} className={`aud-group aud-group--${key}`}>
          <Photo delay={i * 0.14}>
            <Image src={`/img/${image}.webp`} alt="" fill sizes={`(max-width: 899px) 100vw, ${i ? 38 : 55}vw`} style={{ objectPosition: focus }} />
          </Photo>
          <h3>{t(key)}</h3>
          <p>{t(`${key}Text`)}</p>
        </article>
      ))}
    </div>
  );
}
