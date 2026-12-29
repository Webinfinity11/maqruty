'use client';
import { useImperativeHandle, useRef, type Ref } from 'react';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '@/lib/gsap';

// Leaves lying on the road: across (%), depth (0 kerb, 1 nearest), turn (deg)
const LEAVES = [
  [5, 0.62, 70], [12, 0.18, -40], [19, 0.88, 112], [27, 0.4, 18], [34, 0.7, -78], [40, 0.12, 150], [47, 0.55, 42],
  [53, 0.92, -110], [59, 0.3, 84], [66, 0.76, -22], [72, 0.2, 130], [78, 0.6, 58], [85, 0.95, -64], [92, 0.35, 14],
] as const;
const FALL = 95; // px per second, how fast a leaf comes down
const NEW_LEAF = 2.4; // seconds between falling leaves

export type LeavesHandle = { wind: (front: number, speed: number) => void };

/**
 * Leaves on the hero road. The truck's wind and the pointer push them about;
 * now and then one falls from `from` (a selector inside the hero).
 */
export function Leaves({ ref, from }: { ref: Ref<LeavesHandle>; from: string }) {
  const root = useRef<HTMLDivElement>(null);
  const blow = useRef<LeavesHandle['wind']>(() => {});
  useImperativeHandle(ref, () => ({ wind: (front, speed) => blow.current(front, speed) }), []);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const box = root.current!;
      const hero = box.parentElement!;
      const source = hero.querySelector<HTMLElement>(from)!;
      const els = [...box.children] as HTMLElement[];
      let W = 0, road = 0, roadTop = 0, drop = { x: 0, y: 0, w: 0 };
      const measure = () => {
        W = hero.clientWidth;
        road = box.offsetHeight;
        roadTop = box.offsetTop;
        drop = { x: source.offsetLeft, y: source.offsetTop, w: source.offsetWidth };
      };
      measure();

      // y is measured from the road's top edge, so a falling leaf has a negative y
      const leaves = LEAVES.map(([x, depth, turn], i) => ({
        el: els[i], left: x, top: depth, depth, turn, i,
        x: (x / 100) * W, y: 0, vx: 0, vy: 0, spin: 0, phase: i * 1.7, air: 0, shown: 1, rest: -i, caught: false,
      }));
      type Leaf = (typeof leaves)[number];
      const ground = (l: Leaf) => (l.depth * 0.54 - 0.22) * road;
      leaves.forEach((l) => (l.y = ground(l)));

      const push = (l: Leaf, vx: number, vy: number) => {
        l.vx += vx;
        l.vy += vy;
        l.spin += vx * 0.9;
        l.rest = 0;
      };

      blow.current = (front, speed) => {
        for (const l of leaves) {
          if (l.caught || l.x < front - 90 || speed < 60) continue;
          l.caught = true;
          const lift = 0.45 + ((l.i * 37) % 50) / 100;
          push(l, -Math.min(speed, 1500) * lift, -260 - lift * 330);
        }
      };

      let last = 0, wait = NEW_LEAF;
      const step = (_: number, ms: number) => {
        const dt = Math.min(ms, 50) / 1000;
        wait -= dt;
        if (wait < 0) {
          // take one that blew away, otherwise the one that has lain longest
          const idle = leaves.filter((l) => l.rest > 4 || l.x < -60 || l.x > W + 60);
          const next = idle.sort((a, b) => b.rest - a.rest)[0];
          if (next) {
            wait = NEW_LEAF;
            gsap.to(next, {
              shown: 0, duration: 0.5, onComplete: () => {
                last = (last + 0.618) % 1;
                Object.assign(next, { x: drop.x + drop.w * (0.12 + last * 0.84), y: drop.y - roadTop + 30, vx: 0, vy: 20, spin: 40, rest: 0, air: 1 });
                gsap.to(next, { shown: 1, duration: 0.8 });
              },
            });
            next.rest = -100;
          }
        }
        for (const l of leaves) {
          const floor = ground(l);
          const flying = l.y < floor - 1 || l.vy < -20;
          l.phase += dt * 2.3;
          if (flying) {
            // slow, swaying fall: gravity against the drag of a flat leaf
            l.vy += (FALL - l.vy) * Math.min(1, dt * 3.2);
            l.vx += (Math.sin(l.phase) * 62 - 16 - l.vx) * Math.min(1, dt * 1.5);
            l.spin += (Math.cos(l.phase) * 70 - l.spin) * Math.min(1, dt * 1.2);
            l.rest = Math.min(l.rest, 0);
          } else {
            l.vy = 0;
            l.y = floor;
            const grip = Math.exp(-dt * 4.5);
            l.vx *= grip;
            l.spin *= grip;
            l.rest += dt;
          }
          l.x += l.vx * dt;
          l.y = Math.min(floor, l.y + l.vy * dt);
          l.turn += l.spin * dt;
          l.air += ((flying ? 1 : 0) - l.air) * Math.min(1, dt * 6);
          const flutter = 1 - l.air * 0.55 * (0.5 + 0.5 * Math.sin(l.phase * 1.6));
          const lying = 0.62 + 0.38 * l.air;
          l.el.style.transform = `translate3d(${l.x - (l.left / 100) * W}px,${l.y - ground(l)}px,0) scaleY(${lying}) rotate(${l.turn}deg) scaleX(${flutter})`;
          l.el.style.opacity = String(l.shown);
        }
      };

      let px = 0, py = 0, pt = 0;
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        const r = box.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        const dt = Math.max(8, e.timeStamp - pt) / 1000;
        const vx = gsap.utils.clamp(-900, 900, (x - px) / dt);
        const near = pt && dt < 0.1;
        [px, py, pt] = [x, y, e.timeStamp];
        if (!near) return;
        for (const l of leaves) {
          const d = Math.hypot(l.x - x, l.y - y);
          if (d > 110) continue;
          const k = 1 - d / 110;
          push(l, vx * 0.35 * k + Math.sign(l.x - x) * 60 * k, l.vy > -120 ? -170 * k : 0);
        }
      };
      hero.addEventListener('pointermove', onMove);

      const view = ScrollTrigger.create({
        trigger: hero, start: 'top bottom', end: 'bottom top', onRefresh: measure,
        onToggle: (self) => (self.isActive ? gsap.ticker.add(step) : gsap.ticker.remove(step)),
      });
      if (view.isActive) gsap.ticker.add(step);

      return () => {
        gsap.ticker.remove(step);
        hero.removeEventListener('pointermove', onMove);
        blow.current = () => {};
        els.forEach((el) => el.style.removeProperty('opacity'));
      };
    });
  }, { scope: root });

  return (
    <div ref={root} className="hero-leaves" aria-hidden="true">
      {LEAVES.map(([x, depth, turn], i) => (
        <i key={i} style={{ left: `${x}%`, top: `${depth * 54 - 22}%`, width: `${1.25 + depth * 0.7}em`, backgroundPositionX: `${((i * 3) % 8) * (100 / 7)}%`, transform: `scaleY(0.62) rotate(${turn}deg)` }} />
      ))}
    </div>
  );
}
