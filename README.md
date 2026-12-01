# Wedding invitation

A dependency-free, component-based website. No framework, node_modules, package installation or formatter is required. Browser code uses native ES modules. Node.js is only used for the preview server and standalone export.

## Develop

Run `node tools/dev.mjs` (or `npm run dev`), then open http://127.0.0.1:4173. Refresh after editing. The server assembles the latest HTML components on each request. Use the server rather than file:// for native JavaScript modules.

## Where to edit

- `src/layout.html`: document shell and section order, using component markers.
- `src/components/`: one ordinary HTML file per section: opening, hero, save-date, festivities, story, reception, location and closing. Edit wording, photographs and markup here.
- `src/data/wedding.js`: event cards, countdown date, calendar times, venue and map link. The supplied 28 January wedding / 29 January Baraat discrepancy is preserved pending confirmation. Visible section wording is in the HTML components; keep it aligned when changing dates.
- `src/app.js`: small page entry point which initialises each feature explicitly.
- `src/features/`: independent book, music, date reveal, celebration, carousel, location, loader, scroll and petal modules. Each feature keeps its state private.
- `src/shared/`: reusable DOM helpers and cached decorative artwork.
- `src/styles/`: ordered stylesheets by feature. `index.css` defines import order; `theme.css` retains the final visual refinements so existing cascade behaviour stays intact.
- `assets/`: images, fonts and audio.
- `tools/`: small Node.js tools using built-ins only.

## Add a section

1. Create `src/components/your-section.html`.
2. Add `<!-- component:your-section -->` to `src/layout.html`.
3. Add its stylesheet to `src/styles/index.css`.
4. If needed, export an initialiser from a new feature module and call it in `src/app.js`.

## Share or deploy

Run `node tools/build.mjs` (or `npm run build`). It generates:

- `index.html`: assembled page for static hosting alongside `src/` and `assets/`.
- `wedding-invitation.html`: single-file offline invitation, with all assets and code embedded.

Edit source components, not generated HTML files. The standalone export adapter supports the named local imports and exports used in this project. If introducing third-party packages or more advanced module syntax later, replace that adapter with a standard bundler.
