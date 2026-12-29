"""Relief map of Armenia for the coverage section.
python3 scripts/make-map.py <terrarium tile dir, z10> <admin-1 features json> -> public/img/map/*.webp + src/content/map.json
Elevation: Terrain Tiles on AWS (SRTM, USGS, public domain). Borders: Natural Earth (public domain)."""
import glob, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

tiles, admin = sys.argv[1:3]
Z = 10
N = 2 ** Z * 256
px = lambda lo, la: ((lo + 180) / 360 * N, (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * N)

names = [tuple(map(int, os.path.basename(f)[:-4].split('_'))) for f in glob.glob(tiles + '/*.png')]
tx, ty = min(a for a, _ in names), min(b for _, b in names)
big = np.zeros(((max(b for _, b in names) - ty + 1) * 256, (max(a for a, _ in names) - tx + 1) * 256), 'f4')
for a, b in names:
    r = np.asarray(Image.open(f'{tiles}/{a}_{b}.png').convert('RGB')).astype('f4')
    big[(b - ty) * 256:(b - ty + 1) * 256, (a - tx) * 256:(a - tx + 1) * 256] = r[..., 0] * 256 + r[..., 1] + r[..., 2] / 256 - 32768

rings = {}
for f in json.load(open(admin)):
    g = f['geometry']
    polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    # small detached pieces are dropped, they only read as specks here
    polys = [p[0] for p in polys if len(p[0]) > 24]
    rings[f['properties']['iso_3166_2']] = [[px(*q[:2]) for q in p] for p in polys]
allp = np.array([q for r in rings.values() for p in r for q in p])
PAD = 26
x0, y0 = np.floor(allp.min(0) - PAD).astype(int)
x1, y1 = np.ceil(allp.max(0) + PAD).astype(int)
W, H = x1 - x0, y1 - y0
e = big[y0 - ty * 256:y1 - ty * 256, x0 - tx * 256:x1 - tx * 256]

def blur(a, r):
    k = np.exp(-np.arange(-int(3 * r) - 1, int(3 * r) + 2) ** 2 / (2 * r * r))
    k /= k.sum()
    pad = len(k) // 2
    for axis in (0, 1):
        q = np.pad(a, [(pad, pad) if i == axis else (0, 0) for i in (0, 1)], mode='edge')
        a = sum(w * (q[i:i + a.shape[0]] if axis == 0 else q[:, i:i + a.shape[1]]) for i, w in enumerate(k))
    return a.astype('f4')

# light from the north-west, softened by a second lamp, plus broad shading for the large forms
def shade(z, k):
    gy, gx = np.gradient(z, 115.0)
    n = np.sqrt(1 + (gx * k) ** 2 + (gy * k) ** 2)
    return ((gx * k + gy * k) * 0.62 + 0.55) / n, ((gx * k - gy * k * 0.3) * 0.6 + 0.6) / n
a, b = shade(blur(e, 0.8), 3.0)
c, _ = shade(blur(e, 7), 5.0)
light = np.clip(0.5 * a + 0.15 * b + 0.35 * c, 0, 1.25)
high = np.clip((e - 700) / 2700, 0, 1)

def mask(polys, dx=0, dy=0):
    im = Image.new('L', (W * 3, H * 3), 0)
    d = ImageDraw.Draw(im)
    for p in polys:
        d.polygon([((x - x0 + dx) * 3, (y - y0 + dy) * 3) for x, y in p], fill=255)
    return np.asarray(im.resize((W, H), Image.LANCZOS)).astype('f4') / 255

def ramp(stops, t):
    t = np.clip(t, 0, 1)
    xs = [s for s, _ in stops]
    return np.dstack([np.interp(t, xs, [c[i] for _, c in stops]) for i in range(3)])

country = np.max([mask(r) for r in rings.values()], 0)
# close the hairline seams between neighbours
country = np.asarray(Image.fromarray((country * 255).astype('u1')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.6))) / 255
tone = light * 0.78 + high * 0.24
rgb = ramp([(0, (6, 44, 30)), (0.42, (17, 88, 63)), (0.75, (39, 124, 90)), (1.05, (92, 170, 131))], tone)
# Lake Sevan
yy, xx = np.mgrid[0:H, 0:W]
sx0, sy0 = px(44.9, 40.72); sx1, sy1 = px(45.75, 40.1)
gy, gx = np.gradient(blur(e, 1.2), 115.0)
lake = (np.hypot(gx, gy) < 0.004) & (np.abs(e - 1898) < 14) & (xx > sx0 - x0) & (xx < sx1 - x0) & (yy > sy0 - y0) & (yy < sy1 - y0)
lake = np.asarray(Image.fromarray((lake * 255).astype('u1')).filter(ImageFilter.ModeFilter(9)).filter(ImageFilter.GaussianBlur(0.8)))[..., None] / 255
rgb = rgb * (1 - lake) + np.array([8, 52, 40]) * lake
line = Image.new('L', (W * 2, H * 2), 0)
d = ImageDraw.Draw(line)
for r in rings.values():
    for p in r:
        d.line([((x - x0) * 2, (y - y0) * 2) for x, y in p] , fill=255, width=3, joint='curve')
line = np.asarray(line.resize((W, H), Image.LANCZOS))[..., None] / 255 * 0.5
rgb = rgb * (1 - line) + np.array([10, 58, 41]) * line
os.makedirs('public/img/map', exist_ok=True)
Image.fromarray(np.dstack([rgb.clip(0, 255), country * 255]).astype('u1')).save('public/img/map/armenia.webp', quality=80, method=6)

out = {'width': int(W), 'height': int(H), 'provinces': {}, 'places': {}}
LIFT = 9
bright = ramp([(0, (10, 74, 44)), (0.36, (31, 146, 74)), (0.62, (52, 184, 100)), (1.0, (164, 226, 176))], light * 0.8 + high * 0.12)
for key, code in (('armavir', 'AM-AV'), ('vayots', 'AM-VD')):
    top = mask(rings[code], 0, -LIFT)
    wall = np.max([mask(rings[code], 0, -k) for k in range(LIFT + 1)], 0)
    face = np.roll(bright, -LIFT, 0)
    edge = np.clip(top - np.roll(np.roll(top, 1, 0), 1, 1), 0, 1)[..., None]  # lit rim
    face = face * (1 - edge * 0.6) + np.array([215, 243, 214]) * edge * 0.6
    col = np.array([5, 38, 26]) * (1 - top[..., None]) + face * top[..., None]
    ys, xs = np.where(wall > 0.02)
    bx = (xs.min() - 1, ys.min() - 1, xs.max() + 2, ys.max() + 2)
    Image.fromarray(np.dstack([col.clip(0, 255), wall * 255]).astype('u1')).crop(bx).save(f'public/img/map/{key}.webp', quality=86, method=6)
    out['provinces'][key] = {'left': round(bx[0] / W * 100, 3), 'top': round(bx[1] / H * 100, 3), 'width': round((bx[2] - bx[0]) / W * 100, 3), 'height': round((bx[3] - bx[1]) / H * 100, 3)}
# GeoNames coordinates
for key, lo, la, lift in (('metsamor', 44.11484, 40.14459, 1), ('nalbandyan', 43.98889, 40.0639, 1), ('noravan', 44.02979, 40.17244, 1), ('yeghegnadzor', 45.33268, 39.7644, 1), ('yerevan', 44.5126, 40.17765, 0)):
    x, y = px(lo, la)
    out['places'][key] = [round((x - x0) / W * 100, 3), round((y - y0 - lift * LIFT) / H * 100, 3)]
json.dump(out, open('src/content/map.json', 'w'), indent=2)
print(W, H, out)
