# Makrutyun website

Next.js (App Router), next-intl, GSAP. Armenian at `/`, Russian at `/ru`, English at `/en`.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Where things are

- `src/content/` – services, works, partners, phone numbers. Pages read it only through the async
  functions in `index.ts`, so the admin panel will replace those functions and nothing else.
- `src/messages/{hy,ru,en}.json` – interface text.
- `src/styles/base.css` – brand tokens (guidelines page 57).
- `src/components/Intro.tsx` – the preloader. Plays on every full page load, not between pages.
- `src/components/ContactForm.tsx` – opens the visitor's mail app until there is a backend.

- `src/components/Coverage.tsx` – map of the provinces. Pins come from `src/content/map.json`, texts from the works
  with the same id. `scripts/make-map.py` redraws the map (elevation: Terrain Tiles on AWS, SRTM/USGS; borders:
  Natural Earth, public domain; coordinates: GeoNames, CC BY 4.0).

## Brand rules the code follows

- Bin shape: top corners square, bottom corners round.
- Yellow appears in one place per page: the call section.
- Photos are not darkened or filtered. Text never touches the big leaf.
- The name is not translated: Մաքրություն, Макрутюн, Makrutyun.
# maqruty
