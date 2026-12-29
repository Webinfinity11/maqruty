"""Draws the fallen oak leaves used on the home page: python3 scripts/make-leaves.py
Eight leaves in one row, 128 px each -> public/img/leaves.webp"""
import numpy as np
from PIL import Image

S, N = 128, 8
SS = 4  # supersampling
rng = np.random.default_rng(11)

def noise(n, cells, seed):
    """Smooth value noise, 0..1"""
    r = np.random.default_rng(seed).random((cells + 2, cells + 2)).astype('f4')
    return np.asarray(Image.fromarray(r).resize((n, n), Image.BICUBIC))

# base, warm patch, edge
TONES = [
    ((168, 112, 48), (196, 148, 66), (104, 62, 30)),   # ochre
    ((142, 78, 38), (178, 108, 52), (86, 44, 26)),     # russet
    ((186, 146, 62), (206, 172, 88), (128, 82, 36)),   # straw
    ((128, 124, 52), (172, 148, 62), (112, 74, 34)),   # turning, still olive
    ((120, 76, 46), (150, 100, 62), (74, 46, 30)),     # dry brown
    ((104, 122, 50), (150, 146, 60), (96, 86, 38)),    # green-olive
    ((176, 122, 44), (200, 140, 56), (118, 60, 28)),
    ((150, 92, 50), (184, 128, 74), (92, 54, 32)),
]

def leaf(k):
    n = S * SS
    y, x = np.mgrid[0:n, 0:n].astype('f4') / n
    # leaf axis runs up the image, gently bent
    bend = rng.uniform(-0.09, 0.09)
    t = (0.80 - y) / 0.70                       # 0 at the base, 1 at the tip
    axis = 0.5 + bend * np.sin(np.clip(t, -0.3, 1) * 2.4)
    dx = x - axis
    side = np.where(dx < 0, 0, 1)
    lobes = rng.integers(4, 6)
    out = np.zeros_like(x)
    phase = rng.uniform(-0.05, 0.05, 2)
    width = rng.uniform(0.25, 0.31)
    for s in (0, 1):
        # lobes lean towards the tip: shift t by the distance from the midrib
        tt = np.clip(t - np.abs(dx) * 0.34 + phase[s] * np.clip(t, 0, 1) * (1 - np.clip(t, 0, 1)) * 4, 0, 1)
        env = np.clip(tt, 0, 1) ** 0.75 * np.clip(1 - tt, 0, 1) ** 0.68 * 1.95
        u = tt * lobes + 0.12
        amp = 0.66 + 0.34 * np.array([rng.uniform(0.75, 1.1) for _ in range(9)])[np.clip(u.astype(int), 0, 8)] * 1.0
        cut = np.abs(np.sin(np.pi * u)) ** 0.62
        half = width * env * (0.50 + 0.50 * cut) * amp
        half *= 0.94 + 0.12 * noise(n, 22, 100 * k + s)
        out = np.where(side == s, half, out)
    inside = (np.abs(dx) < out) & (t > 0)
    stalk_w = 0.008 + 0.006 * np.clip(-t * 4, 0, 1)
    stalk = (np.abs(dx) < stalk_w) & (t <= 0.03) & (t > -0.2)

    s = np.clip(np.abs(dx) / np.maximum(out, 1e-3), 0, 1)
    # veins: midrib, and one lateral into each lobe
    mid = np.exp(-(dx / 0.0075) ** 2)
    v = (t - np.abs(dx) * 0.62) * lobes - 0.36
    d = np.abs(v - np.round(v)) / lobes
    lat = np.exp(-(d / 0.0065) ** 2) * (1 - s * 0.6)
    v2 = (t + np.abs(dx) * 0.7) * lobes * 5
    fine = np.exp(-(np.abs(v2 - np.round(v2)) / 0.13) ** 2) * 0.22
    # the blade is dished between veins and curls up at one edge
    curl = rng.uniform(0.25, 0.6) * rng.choice([-1, 1])
    h = 0.055 * s ** 2.2 + curl * 0.16 * dx + 0.05 * noise(n, 7, 7 * k + 3) + 0.022 * noise(n, 26, 9 * k + 5) - 0.008 * mid - 0.005 * lat
    gy, gx = np.gradient(h, 1 / n)
    light = np.clip(0.92 - 0.55 * gx - 0.42 * gy, 0.55, 1.35)

    base, warm, edge = [np.array(c, 'f4') for c in TONES[k]]
    m = np.clip(noise(n, 5, 31 * k + 1) * 1.5 - 0.35, 0, 1)[..., None]
    col = base * (1 - m) + warm * m
    e = np.clip((s - 0.62) / 0.38, 0, 1)[..., None] ** 1.6 * (0.45 + 0.55 * noise(n, 9, 17 * k + 2)[..., None])
    col = col * (1 - e) + edge * e
    spots = np.clip(noise(n, 40, 13 * k + 4) - 0.8, 0, 1)[..., None] * 2.6
    col = col * (1 - spots) + edge * 0.8 * spots
    ribs = np.clip(mid * 0.6 + lat * 0.32 + fine * 0.3, 0, 1)[..., None]
    col = col * (1 - ribs) + (warm * 1.12 + 14) * ribs
    col = col * light[..., None]
    col = col * 0.88 + col.mean(-1, keepdims=True) * 0.12  # dry, not glossy
    col = np.where((stalk & ~inside)[..., None], edge * (1.1 - 9 * dx[..., None]), col)
    a = (inside | stalk).astype('f4')
    rgba = np.dstack([np.clip(col, 0, 255) * a[..., None], a * 255])  # premultiplied, so edges stay clean
    small = rgba.reshape(S, SS, S, SS, 4).mean((1, 3))
    alpha = small[..., 3:] / 255
    small[..., :3] = np.where(alpha > 0, small[..., :3] / np.maximum(alpha, 1e-3), 0)
    return Image.fromarray(small.clip(0, 255).astype('u1'))

sheet = Image.new('RGBA', (S * N, S))
for k in range(N):
    sheet.paste(leaf(k), (k * S, 0))
sheet.save('public/img/leaves.webp', quality=88, method=6)

# The dust the sweeper takes off: an even, fine-grained tile
def tiled(n, cells, seed):
    r = np.random.default_rng(seed).random((cells, cells)).astype('f4')
    big = np.asarray(Image.fromarray(np.tile(r, (3, 3))).resize((n * 3, n * 3), Image.BICUBIC))
    return big[n:2 * n, n:2 * n]

T = 640
grain = 0.5 * tiled(T, 5, 1) + 0.3 * tiled(T, 17, 2) + 0.2 * tiled(T, 60, 3)
speck = tiled(T, 320, 4)
tone = (grain - 0.5) * 20 + (speck - 0.5) * 7
Image.fromarray(np.clip(np.array([124, 129, 111]) + tone[..., None], 0, 255).astype('u1')).save('public/img/dust.webp', quality=72, method=6)
