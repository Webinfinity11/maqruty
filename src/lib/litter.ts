// Leaves lying on the swept road. The brush flicks each one a few times, then the machine takes it in.
type Leaf = {
  home: number; depth: number; size: number; tone: number; tosses: number;
  x: number; h: number; vx: number; vh: number; turn: number; spin: number; roll: number; vroll: number;
  hits: number; state: 'loose' | 'taken' | 'gone'; t: number; alpha: number;
};
type Puff = { x: number; y: number; vx: number; vy: number; r: number; life: number };
export type Brush = { x: number; reach: number; floor: number };

const GRAVITY = 1500;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export function createLitter(canvas: HTMLCanvasElement, sprite: HTMLImageElement) {
  const ctx = canvas.getContext('2d')!;
  const cell = sprite.naturalHeight;
  const tones = Math.round(sprite.naturalWidth / cell);
  const shade = document.createElement('canvas'); // the same leaves as flat shadows
  shade.width = sprite.naturalWidth;
  shade.height = cell;
  const sc = shade.getContext('2d')!;
  sc.drawImage(sprite, 0, 0);
  sc.globalCompositeOperation = 'source-in';
  sc.fillStyle = '#10251b';
  sc.fillRect(0, 0, shade.width, cell);

  let W = 0, H = 0, road = 0, last = NaN;
  let leaves: Leaf[] = [];
  let puffs: Puff[] = [];

  const lie = (l: Leaf) => Object.assign(l, { x: l.home * W, h: 0, vx: 0, vh: 0, spin: 0, roll: 0, vroll: 0, hits: 0, state: 'loose', t: 0 });

  const resize = (roadHeight: number) => {
    const dpr = Math.min(devicePixelRatio, 2);
    const w = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    road = roadHeight;
    if (Math.abs(w - W) < 2) return;
    W = w;
    // wind leaves litter in drifts, with strays between them
    const count = W < 700 ? 38 : 88;
    const heaps = W < 700 ? 3 : 6;
    const drifts = Array.from({ length: heaps }, (_, i) => ({ x: (i + rnd(0.3, 0.8)) / heaps, d: rnd(0.05, 0.8) }));
    leaves = Array.from({ length: count }, (_, i) => {
      const drift = i % 3 ? drifts[i % drifts.length] : null;
      const spread = (Math.random() + Math.random() - 1);
      const l = {
        home: drift ? drift.x + spread * 0.09 : rnd(0.02, 1), depth: Math.min(1, Math.max(0, drift ? drift.d + (Math.random() + Math.random() - 1) * 0.3 : Math.random())),
        size: rnd(42, 74) * (W < 700 ? 0.78 : 1), tone: Math.floor(Math.random() * tones), tosses: 1 + Math.floor(Math.random() * 3),
        turn: rnd(0, 6.28), alpha: 1,
      } as Leaf;
      return lie(l);
    }).sort((a, b) => a.depth - b.depth);
  };

  const groundY = (depth: number) => H - road + road * (0.06 + depth * 0.82);

  const step = (dt: number, brush: Brush) => {
    const speed = Number.isNaN(last) ? 0 : Math.min(2600, Math.max(0, (brush.x - last) / dt));
    last = brush.x;

    for (const l of leaves) {
      const home = l.home * W;
      if (l.hits && brush.x < home - brush.reach * 3) {
        // scrolled back: the street is as it was
        lie(l);
        l.alpha = 0;
      }
      if (l.state === 'loose') {
        l.alpha = Math.min(1, l.alpha + dt * 4);
        const gap = l.x - brush.x - brush.reach * (0.7 + 0.5 * Math.sin(l.home * 90));
        if (gap < 0 && l.h < 24 && (speed > 20 || l.hits)) {
          if (l.hits >= l.tosses || gap < -brush.reach * 1.6) {
            l.state = 'taken';
            l.hits ||= 1;
          } else {
            l.hits++;
            const kick = rnd(0.5, 1.15);
            l.vx = Math.min(speed, 900) * rnd(0.7, 1.1) + 190 * kick;
            l.vh = 210 * kick + Math.min(speed, 1200) * 0.12;
            l.spin = rnd(-9, 9);
            l.vroll = rnd(5, 13) * (Math.random() < 0.5 ? -1 : 1);
          }
        } else if (gap > 0 && gap < 130 && speed > 120 && l.h === 0) {
          l.turn += Math.sin(l.home * 50 + l.x) * dt * (1 - gap / 130) * 5; // the draught ahead of the brush
        }
        if (l.h > 0 || l.vh > 0) {
          // a dry leaf: gravity, but plenty of air under it
          l.vh -= (GRAVITY * 0.45 + l.vh * 2.4) * dt;
          l.vh = Math.max(l.vh, -150);
          l.vx *= Math.exp(-dt * 1.7);
          l.h += l.vh * dt;
          l.roll += l.vroll * dt;
          l.vroll *= Math.exp(-dt * 0.8);
          if (l.h <= 0) {
            l.h = 0;
            l.vh = 0;
          }
        } else {
          l.vx *= Math.exp(-dt * 7);
          l.spin *= Math.exp(-dt * 7);
          l.roll += (Math.round(l.roll / Math.PI) * Math.PI - l.roll) * Math.min(1, dt * 9);
        }
        l.x += l.vx * dt;
        l.turn += l.spin * dt;
      } else if (l.state === 'taken') {
        l.t += dt * 4.2;
        l.turn += dt * 9;
        if (l.t >= 1) l.state = 'gone';
      }
    }

    if (speed > 60 && puffs.length < 46) {
      for (let i = 0; i < 2; i++) puffs.push({ x: brush.x + rnd(-0.2, 1) * brush.reach, y: brush.floor + rnd(-6, 14), vx: rnd(20, 120) + speed * 0.12, vy: rnd(-46, -8), r: rnd(8, 20), life: 1 });
    }
    for (const p of puffs) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-dt * 1.6);
      p.r += 46 * dt;
      p.life -= dt * 1.15;
    }
    puffs = puffs.filter((p) => p.life > 0);
    draw(brush);
  };

  const draw = (brush: Brush) => {
    ctx.clearRect(0, 0, W, H);
    for (const p of puffs) {
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      g.addColorStop(0, `rgb(176 176 154 / ${0.2 * p.life})`);
      g.addColorStop(1, 'rgb(176 176 154 / 0)');
      ctx.fillStyle = g;
      ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
    for (const l of leaves) {
      if (l.state === 'gone' || l.x < -60 || l.x > W + 60) continue;
      const pull = l.state === 'taken' ? l.t * l.t : 0;
      const x = l.x + (brush.x - brush.reach * 0.6 - l.x) * pull;
      const floor = groundY(l.depth) + (brush.floor - groundY(l.depth)) * pull;
      const size = l.size * (0.74 + l.depth * 0.5) * (1 - pull * 0.75);
      const air = Math.min(1, l.h / 40);
      const flat = 0.56 + 0.44 * air;
      const face = Math.cos(l.roll);
      const paint = (img: CanvasImageSource, dx: number, dy: number, squash: number, alpha: number) => {
        ctx.save();
        ctx.globalAlpha = alpha * l.alpha * (1 - pull * 0.6);
        ctx.translate(x + dx, floor + dy);
        ctx.scale(1, squash);
        ctx.rotate(l.turn);
        ctx.scale(Math.abs(face) < 0.12 ? 0.12 : face, 1);
        ctx.drawImage(img, l.tone * cell, 0, cell, cell, -size / 2, -size / 2, size, size);
        ctx.restore();
      };
      paint(shade, 2 + l.h * 0.25, 3, 0.5, 0.34 * (1 - air * 0.6));
      paint(sprite, 0, -l.h, flat, 1);
    }
  };

  return { resize, step };
}
