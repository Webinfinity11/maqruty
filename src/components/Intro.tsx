'use client';
import { useRef, useState } from 'react';
import { BIN_PATH, LEAF_PATH, WORD_PATH } from '@/brand-paths';
import { gsap, useGSAP } from '@/lib/gsap';
import { introOpened, openPage } from '@/lib/intro';

// The bin draws itself in pure CSS, so something moves from the first paint. Then wind
// carries leaves round the screen until the first screen has really loaded, the bin takes
// them all in, the brand's leaf grows out of it and the camera goes through the opening.
const MIN_WIND = 0.75; // seconds the leaves fly at least
const SHEET = 128; // px, one leaf in leaves.webp (8 in a row)
const CAVITY = { left: 31.39, right: 128.24, top: 42.16, bottom: 162.33, radius: 24.2 };

/** Runs before paint: no intro for people who asked for less motion. */
const introScript = `(function(d){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)d.dataset.intro='off'}catch(e){}})(document.documentElement)`;

export function IntroScript() {
  return (
    <script
      // React must not re-render an executable script when the locale layout changes
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: introScript }}
    />
  );
}

function firstScreenLoaded() {
  const images = [...document.querySelectorAll<HTMLImageElement>('img[data-first-screen]')];
  const loaded = Promise.all([document.fonts.ready, ...images.map((img) => img.decode().catch(() => {}))]);
  return Promise.race([loaded, new Promise((r) => setTimeout(r, 5000))]);
}

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const unit01 = gsap.utils.clamp(0, 1);

/** Leaves circling the screen. `pull` 0 to 1 draws them into a funnel above the bin and down inside it. */
function makeWind(canvas: HTMLCanvasElement, sheet: HTMLImageElement, bin: { x: number; top: number; bottom: number; half: number }) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const dpr = Math.min(window.devicePixelRatio, 2);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d')!;
  const rnd = gsap.utils.random;
  const count = Math.round(gsap.utils.clamp(100, 280, (w * h) / 4600));
  const big = gsap.utils.clamp(0.62, 1.1, w / 1300);
  const leaves = Array.from({ length: count }, (_, i) => {
    const near = Math.pow(Math.random(), 1.8); // few leaves close to the camera, many far away
    const ring = Math.sqrt(rnd(0.16, 1.25));
    return {
      near, ring, sprite: i % 8,
      angle: i * 2.39996, speed: rnd(0.5, 0.85) + near * 0.35,
      size: mix(38, 150, near) * big,
      turn: rnd(0, 6.28), spin: rnd(-2.6, 2.6), flip: rnd(0, 6.28), flipSpeed: rnd(2, 5),
      late: unit01((ring - 0.4) / 0.72) * 0.7 + rnd(0, 0.3),
    };
  }).sort((a, b) => a.near - b.near);

  return (time: number, pull: number) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const l of leaves) {
      const come = 1 - Math.pow(1 - unit01(time / 1.2), 3);
      const p = unit01(pull * 1.75 - l.late * 0.75);
      if (p === 1) continue;
      const s = p * p * (1.6 - 0.6 * p);
      const funnel = unit01(s / 0.8);
      const drop = unit01((s - 0.8) / 0.2);
      const tight = 1 - Math.pow(1 - funnel, 1.6);
      const angle = l.angle + time * l.speed + (come - 1) * 1.3 + funnel * funnel * 5.5;
      const rx = mix(l.ring * w * 0.5 * (1 + (1 - come) * 1.3), bin.half * 0.5 * (1 - drop), tight);
      const ry = mix(l.ring * h * 0.52 * (1 + (1 - come) * 1.3), bin.half * 0.22 * (1 - drop), tight);
      const x = mix(w / 2, bin.x, tight) + Math.cos(angle) * rx;
      const y = mix(h / 2, bin.top - bin.half * 0.7, tight) + Math.sin(angle) * ry + drop * (bin.bottom - bin.top + bin.half * 0.3);
      const size = mix(l.size, Math.min(l.size, bin.half * 0.75), tight) * (1 - drop * 0.35);
      const turn = l.turn + l.spin * time + funnel * 3;
      const flat = 0.3 + 0.7 * Math.abs(Math.cos(l.flip + l.flipSpeed * time)); // tumbling
      const c = Math.cos(turn) * dpr;
      const n = Math.sin(turn) * dpr;
      ctx.setTransform(c * flat, n * flat, -n, c, x * dpr, y * dpr);
      ctx.globalAlpha = Math.min(1, time * 4) * mix(0.72, 1, l.near) * (1 - unit01((drop - 0.75) * 4));
      ctx.drawImage(sheet, l.sprite * SHEET, 0, SHEET, SHEET, -size / 2, -size / 2, size, size);
    }
  };
}

function loadSheet() {
  const sheet = new Image();
  sheet.src = '/img/leaves.webp';
  // without the picture the intro goes on, just without the wind
  return Promise.race([sheet.decode().then(() => sheet, () => null), new Promise<null>((r) => setTimeout(r, 2500, null))]);
}

export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(() => !introOpened());

  useGSAP((_, contextSafe) => {
    const el = root.current;
    if (!el) return;
    if (document.documentElement.dataset.intro === 'off' || getComputedStyle(el).display === 'none') {
      openPage();
      setShow(false);
      return;
    }
    el.style.animation = 'none'; // scripts are here, the failsafe is not needed
    let cancelled = false;
    let frame: gsap.TickerCallback | undefined;

    const exit = contextSafe!(() => {
      const logo = el.querySelector<SVGSVGElement>('.intro-logo')!;
      const stage = el.querySelector<SVGSVGElement>('.intro-stage')!;
      const cover = stage.querySelector('path')!;
      const mark = logo.querySelector<SVGGElement>('.i-mark')!;
      const leaf = logo.querySelector('.i-leaf');
      if (frame) gsap.ticker.remove(frame);
      el.querySelector('canvas')!.style.display = 'none';
      const box = logo.getBoundingClientRect();
      const unit = box.width / logo.viewBox.baseVal.width;
      const w = el.clientWidth; // not innerWidth: that counts the scrollbar and shifts the fill
      const h = el.clientHeight;
      const cx = (CAVITY.left + CAVITY.right) / 2;
      const cy = (CAVITY.top + CAVITY.bottom) / 2;
      const originX = box.left + (cx - logo.viewBox.baseVal.x) * unit;
      const originY = box.top + (cy - logo.viewBox.baseVal.y) * unit;
      const reach = Math.max(w / (CAVITY.right - CAVITY.left), h / (CAVITY.bottom - CAVITY.top)) * 2.4;
      const zoomTo = reach / unit;
      const state = { fill: 0, zoom: 0 };

      const draw = () => {
        const z = Math.pow(zoomTo, state.zoom); // even perceived speed
        const k = unit * z;
        // drift the bin's opening to the middle of the screen as it grows
        const ox = originX + (w / 2 - originX) * state.zoom;
        const oy = originY + (h / 2 - originY) * state.zoom;
        const l = ox + (CAVITY.left - 1 - cx) * k; // 1 unit under the bin's edge, so no seam shows
        const r = ox + (CAVITY.right + 1 - cx) * k;
        const b = oy + (CAVITY.bottom + 1 - cy) * k;
        const fullTop = oy + (CAVITY.top - cy) * k;
        const t = b - (b - fullTop) * state.fill;
        const rad = Math.min(CAVITY.radius * k, (b - t) / 2);
        cover.setAttribute('d', `M0 0H${w}V${h}H0ZM${l} ${t}V${b - rad}Q${l} ${b} ${l + rad} ${b}H${r - rad}Q${r} ${b} ${r} ${b - rad}V${t}Z`);
        const tx = (ox - originX) / unit;
        const ty = (oy - originY) / unit;
        mark.setAttribute('transform', `translate(${cx + tx} ${cy + ty}) scale(${z}) translate(${-cx} ${-cy})`);
      };

      stage.setAttribute('viewBox', `0 0 ${w} ${h}`);
      draw();
      el.dataset.exit = 'true';
      gsap
        .timeline({ onUpdate: draw, onComplete: () => setShow(false) })
        .to(state, { fill: 1, duration: 0.5, ease: 'power3.inOut' })
        .to(el.querySelector('.i-wordbox'), { opacity: 0, duration: 0.25, ease: 'power1.out' }, 0.1)
        .to(state, { zoom: 1, duration: 1.05, ease: 'power3.inOut' }, 0.3)
        .to(leaf, { opacity: 0, duration: 0.3, ease: 'power1.inOut' }, 0.62)
        .call(openPage, undefined, 0.72);
    });

    const collect = contextSafe!((wind: { pull: number }) => {
      gsap
        .timeline()
        .to(wind, { pull: 1, duration: 1.5, ease: 'none' })
        .fromTo('.i-grow', { opacity: 0, scale: 0.4, y: 26, rotation: -24, svgOrigin: '80 150' }, { scale: 1, y: 0, rotation: 0, duration: 0.8, ease: 'expo.out' }, 1.2)
        .to('.i-grow', { opacity: 1, duration: 0.15, ease: 'none' }, 1.2)
        .to('.i-wordbox', { clipPath: 'inset(-10% 0% -10% 0%)', duration: 0.6, ease: 'power3.inOut' }, 1.05)
        .call(exit, undefined, 1.75);
    });

    const loaded = firstScreenLoaded();
    loadSheet().then((sheet) => {
      if (cancelled) return;
      const wind = { pull: 0 };
      if (sheet) {
        const box = el.querySelector('.intro-logo')!.getBoundingClientRect();
        const unit = box.width / 236;
        const draw = makeWind(el.querySelector('canvas')!, sheet, {
          x: box.left + ((CAVITY.left + CAVITY.right) / 2 + 20) * unit,
          top: box.top + CAVITY.top * unit,
          bottom: box.top + CAVITY.bottom * unit,
          half: ((CAVITY.right - CAVITY.left) / 2) * unit,
        });
        const start = gsap.ticker.time;
        frame = (time) => draw(time - start, wind.pull);
        gsap.ticker.add(frame);
      }
      const least = new Promise<void>((r) => gsap.delayedCall(sheet ? MIN_WIND : 0, r));
      Promise.all([least, loaded]).then(() => {
        if (!cancelled) collect(wind);
      });
    });
    return () => {
      cancelled = true;
      if (frame) gsap.ticker.remove(frame);
    };
  }, { scope: root });

  if (!show) return null;
  return (
    <div ref={root} className="intro" aria-hidden="true">
      <svg className="intro-stage">
        <path fill="#0c4a34" fillRule="evenodd" />
      </svg>
      <canvas className="intro-stage" />
      <svg className="intro-logo" viewBox="-20 0 236 262">
        <mask id="i-mask" maskUnits="userSpaceOnUse" x="-10" y="0" width="230" height="210">
          <path className="i-draw" pathLength={1} fill="none" stroke="#fff" strokeWidth="36" d="M15.7 38V137.2C15.7 159 33 177.1 54.7 177.1H104.9C126.6 177.1 143.9 159 143.9 137.2V56.9H198" />
        </mask>
        <g className="i-mark">
          <path className="i-bin" mask="url(#i-mask)" d={BIN_PATH} />
          <g className="i-grow">
            <path className="i-leaf" fillRule="evenodd" d={LEAF_PATH} />
          </g>
        </g>
        <g className="i-wordbox">
          <svg x="-20" y="222" width="236" height="26" viewBox="247 52 908.5 90">
            <path className="i-word" fillRule="evenodd" d={WORD_PATH} />
          </svg>
        </g>
      </svg>
    </div>
  );
}
