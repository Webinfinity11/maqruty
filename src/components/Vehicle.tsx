import type { Ref } from 'react';

// Wheel hubs measured on the cutouts, in source pixels.
const VEHICLES = {
  truck: { w: 2880, h: 1400, rims: [{ x: 497, y: 1198, r: 108 }, { x: 1947, y: 1194, r: 64 }] },
  sweeper: { w: 2380, h: 1279, rims: [{ x: 330, y: 1004, r: 84 }, { x: 1237, y: 1079, r: 86 }] },
} as const;

type Props = { kind: keyof typeof VEHICLES; alt: string; className?: string; ref?: Ref<HTMLDivElement>; firstScreen?: boolean };

/** Branded vehicle cut out of the guideline photo. `.rim` layers can be rotated. */
export function Vehicle({ kind, alt, className = '', ref, firstScreen }: Props) {
  const { w, h, rims } = VEHICLES[kind];
  const src = `/img/${kind}.webp`;
  const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(3)}%`;
  return (
    <div ref={ref} className={`vehicle ${className}`} style={{ aspectRatio: `${w} / ${h}` }}>
      <img src={src} alt={alt} width={w} height={h} loading={firstScreen ? 'eager' : 'lazy'} fetchPriority={firstScreen ? 'high' : 'auto'} data-first-screen={firstScreen || undefined} />
      {rims.map(({ x, y, r }) => (
        // A small window onto the same photo, so only the wheel turns
        <span key={x} className="rim" style={{
          left: pct(x - r, w), top: pct(y - r, h), width: pct(2 * r, w), height: pct(2 * r, h),
          backgroundImage: `url(${src})`, backgroundSize: `${(w / (2 * r)) * 100}% auto`,
          backgroundPosition: `${((x - r) / (w - 2 * r)) * 100}% ${((y - r) / (h - 2 * r)) * 100}%`,
        }} />
      ))}
    </div>
  );
}

/** Degrees a wheel turns when the vehicle, `width` px wide, travels `distance` px. */
export const wheelTurn = (kind: keyof typeof VEHICLES, width: number, distance: number) => {
  const tyre = (kind === 'truck' ? 195 : 165) * (width / VEHICLES[kind].w);
  return (distance / (2 * Math.PI * tyre)) * 360;
};
