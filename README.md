# dial-a-bart
Design your own BART system!

Dial-A-BART is a work-in-progress experiment in HTML canvas that I’m building
toward a tool for exploring the choices made while scheduling trains on an
interlined subway system.

Live version on GitHub Pages: https://cajunluke.github.io/dial-a-bart/

## Development

Requires Node 24, pinned in `.node-version`.

```sh
npm ci        # install the exact dependency versions from package-lock.json
npm run dev   # dev server at http://localhost:5173/dial-a-bart/
npm test      # run the unit tests once (npm run test:watch re-runs on changes)
```

The app uses React and Vite. Production code is in `src/`:

- `stations.js`, `lines.js`, `landforms.js`: system and map data
- `draw/`: canvas drawing for the map
- `components/`: React components

Unit tests use Vitest and are in `test/`, which mirrors `src/`.

## Building

```sh
npm run build     # production build into dist/
npm run preview   # serve the built dist/ at http://localhost:4173/dial-a-bart/
```

The site is served from the `/dial-a-bart/` subpath, so `base` in
`vite.config.js` has to match the repository name.

## Deployment

Pushing to `main` runs `.github/workflows/static.yml`, which builds the site
and publishes `dist/` to GitHub Pages.
