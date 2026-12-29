// One-off: turns the old site's images into clean, named assets.
// Usage: node scripts/prepare-assets.mjs <old-img-dir> <cutout-dir>
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const [old, cut] = process.argv.slice(2);
const out = 'public/img';
await mkdir(`${out}/partners`, { recursive: true });

const photos = {
  'night-truck': 'Maqrutyunllc-17.jpg', 'village-truck': 'Maqrutyunllc-10-2.jpg', 'yard-cleaning': 'Maqrutyunllc-11-1.jpg',
  'city-truck': 'Maqrutyunllc-12.jpg', 'commercial-cleaning': 'Maqrutyunllc-13.jpg', 'festival-pavement': 'Maqrutyunllc-14.jpg',
  'road-sweeper': 'Maqrutyunllc-15-1.jpg', 'sorting-truck': 'Maqrutyunllc-16-1.jpg', 'park-alley': 'Maqrutyunllc-18.jpg',
  'bin-washing': 'Maqrutyunllc-19.jpg', 'road-shoulder': 'Maqrutyunllc-20.jpg', 'road-crew': 'Maqrutyunllc-21.jpg',
  'team-drivers': 'Maqrutyunllc-2.jpg', 'tree-lane': 'Maqrutyunllc-23-thumb.jpg', 'loading-crew': 'Maqrutyunllc-25-thumb.jpg',
  'green-crew-alley': 'Maqrutyunllc-6.jpg', 'team-green': 'Maqrutyunllc-7-2.jpg', 'team-trucks': 'Maqrutyunllc-8.jpg',
  'team-festival': 'Maqrutyunllc-9.jpg', 'office-team': 'Maqrutyunllc.jpg', 'vacuum': 'Maqrutyunllc-5.jpg',
  'shacman-side': 'Maqrutyunllc-4-2.jpg', 'festival-sweeper': 'Maqrutyunllc-27.jpg',
};
// keep this share of the height: an old caption or a black edge is baked into the bottom
const keep = { vacuum: 0.86, 'shacman-side': 0.86, 'festival-pavement': 0.95 };
await Promise.all(Object.entries(photos).map(async ([name, file]) => {
  let img = sharp(`${old}/${file}`).rotate();
  if (keep[name]) {
    const m = await sharp(`${old}/${file}`).metadata();
    img = img.extract({ left: 0, top: 0, width: m.width, height: Math.round(m.height * keep[name]) });
  }
  await img.webp({ quality: 84 }).toFile(`${out}/${name}.webp`);
}));

await Promise.all(['truck', 'sweeper'].map((v) =>
  sharp(`${cut}/${v}.png`).resize({ width: 1800 }).webp({ quality: 84, alphaQuality: 90 }).toFile(`${out}/${v}.webp`)));

await sharp(`${cut}/oak.jpg`).webp({ quality: 88 }).toFile(`${out}/oak.webp`); // guidelines page 1 photo

const partners = `4883-2.jpg|Team Telecom Armenia;4884-2.jpg|Kamar Business Center;4886-2.jpg|Ararat;4888-2.webp|Coca-Cola;4889-2.png|Biella;4890-2.png|Mr. Gyros;4891-2.jpg|Atenk;4892-2.jpg|Zeytun Sweet;4893-2.jpg|Opera Suite Hotel;4894-2.png|Santafe;4895-2.jpg|Sartex;4896-2.png|Alex Textile;4897-2.jpg|Kilikia;4898-2.png|Dvin Music Hall;4899-2.png|Tumanyan Shaurma;4901-2.jpg|Yeremyan Projects;4902-2.webp|Armeconombank;4903-3.png|Ramada;4904-2.png|Zigzag;4905-2.jpg|Royal Tulip;4906-3.jpg|;4907-3.png|Pepsi;4908-2.png|Gyumri Beer;4909-2.jpg|Katsin;4910-3.png|Mayrig;4912-3.png|Paul;4913-2.jpg|DoubleTree by Hilton;4915-2.jpg|JCB;4917-2.png|Prof;4918-4.jpg|Wildberries;4919-3.png|Nor Tun;4921-4.png|Vesta;4922-1.webp|Burlesque;4923-2.jpg|AKG;4924-4.jpg|MG Group;4926-4.png|Bentley Yerevan;4927-4.jpg|Chipsella;4929-2.png|Onex;4930-3.png|Ohanyan Brandy Company;4931-3.jpg|Moya Semya;4932-3.jpg|Sevani;4933-3.jpg|Natali Pharm;4934-3.png|Lianna Garden Hall;4935-3.jpg|Tri Korochki;4937-3.png|Hay Cola;8699-2.jpg|Coffeeshop Company;8700-3.jpg|Tsaritsyno;8701-2.jpg|Slav Motors;8702-2.jpg|Nor Zovq;8702.jpeg|Ani Grand Hotel;8703-2.jpg|Marriott;8703.jpeg|Hotel Regineh`
  .split(';').map((s) => s.split('|'));
const photoLike = new Set(['4884-2.jpg', '4891-2.jpg', '4909-2.jpg', '4913-2.jpg', '4922-1.webp', '4935-3.jpg', '4917-2.png', '4901-2.jpg']);
const list = await Promise.all(partners.map(async ([file, name]) => {
  const slug = file.replace(/\..*$/, '') + (file.endsWith('.jpeg') ? 'b' : '');
  const src = sharp(`${old}/IMG_${file}`).flatten({ background: '#fff' });
  // Tile colour = the logo's own corner colour, so the edge of the file never shows.
  const { data } = await src.clone().extract({ left: 3, top: 3, width: 4, height: 4 }).resize(1, 1).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  await src.clone().resize({ width: 480, height: 480, fit: 'inside', withoutEnlargement: true }).webp({ quality: 88 }).toFile(`${out}/partners/${slug}.webp`);
  return { slug, name, tile: '#' + [...data.subarray(0, 3)].map((n) => n.toString(16).padStart(2, '0')).join(''), cover: photoLike.has(file) };
}));
await writeFile('src/content/partners.json', JSON.stringify(list, null, 1));
