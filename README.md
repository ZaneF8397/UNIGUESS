# Uniguess

**[Play the live game](https://uniguess.app/)** · [Open the NC State puzzle](https://uniguess.app/ncsu/)

Uniguess is a daily campus landmark guessing game built with Next.js App Router,
TypeScript, Tailwind CSS, Leaflet, and Fuse.js. Daily answers are deterministic
per campus and local calendar date. Guesses and streaks are stored in the
player's browser.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The map uses CARTO's
label-free tiles by default and falls back to label-free Esri World Imagery if
CARTO tiles fail. The map displays the appropriate provider attribution along
with OpenStreetMap attribution for the landmark shapes.

Optional public AdSense environment variables are documented in `.env.example`.
AdSense client and slot IDs enable the production banner; without them,
Uniguess displays a placeholder. Add your approved publisher entry to
`public/ads.txt`.

The map uses CARTO's label-free basemap on GitHub Pages without additional
configuration.

## Deploy to GitHub Pages

The site uses Next.js static export. Pushing to `main` runs
`.github/workflows/deploy.yml`, builds the `out/` directory, and deploys it to
GitHub Pages. In repository settings, set **Pages → Build and deployment →
Source** to **GitHub Actions**. If your default branch is not `main`, update the
workflow trigger to match it.

The workflow builds for the custom domain `uniguess.app`, so `NEXT_BASE_PATH`
is set to an empty string and routes and assets are served from the domain root.
To publish under the repository's `github.io` project URL instead, remove that
override so the config applies the repository subpath automatically. Optional
public AdSense values can be added as GitHub Actions variables named
`NEXT_PUBLIC_ADSENSE_CLIENT_ID` and `NEXT_PUBLIC_ADSENSE_SLOT_ID`; these values
are embedded in the published site and are not secrets.

## Campuses and routes

- `/ncsu` — NC State
- `/duke` — Duke University
- `/unc` — University of North Carolina at Chapel Hill
- `/ncsu/practice` — unlimited random-building practice at NC State

Campus content and GeoJSON landmark polygons live in
`src/data/campuses/{campus}.json`. NC State's building shapes are adapted from
OpenStreetMap data under the ODbL; visible map attribution is included. The
NCSU game dataset includes 274 named building and structure landmarks from
`NCSU.json`; duplicate footprints are grouped by name, and the two large campus
boundary polygons are excluded. The shared dataset contract is in
`src/types/campus.ts`.

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```
