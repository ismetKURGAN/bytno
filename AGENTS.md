# Bytno site

Static site with clean URLs (every page is a folder with `index.html`). Serve the folder over HTTP: `python3 -m http.server 4173`, then open `/`.

**Build:** edit the templates in `src/` (never the generated pages), then run `node tools/build-pages.mjs` (after ANY change to src/, js/ or css/) and `node tools/build-blog.mjs`. The page builder makes `index.html`, `services/<slug>/index.html`, `contact/index.html`, full copies at the old `.html` URLs (canonical = clean URL; never redirects: the live server's index file is `homepage.html`, a redirect from it to `/` loops), a `homepage.html` next to every sub-folder `index.html`, and stamps `?v=<hash>` cache-busting on CSS/JS + import map. Pages use root paths (`<base href="/">` on home/services), so the site must be served from the domain root.

- `src/home.html` → `/`: scroll-driven Three.js story (locomotive -> wagons). `js/home.js`
- `/services/<slug>/`: generated copies of the home page that open directly on that wagon (`body[data-service]`).
- Service view lives in `js/home.js` (modes story → toSvc → svc → toStory): the chosen wagon and those behind it uncouple, the loco and front wagons drive off, details show on the right. URL changes with `history.pushState` (`/services/<slug>/` ↔ `/`), no page load.
- `src/contact.html` → `/contact/`: lead form posting to app.bytno.com. `js/contact.js`
- `js/content.js`: services and TR/EN UI strings. `js/i18n.js`: language toggle (localStorage `bytno-lang`)
- `js/world.js`, `js/track.js`, `js/train.js`: shared scene, rails, locomotive and wagon models
- `vendor/three.module.min.js`: three r170, vendored on purpose
- Append `?instant` to a page URL to disable scroll smoothing (useful for screenshots)

## 3D assets
- `assets/deltic.glb`: optimised from `assets/raw/` (Sketchfab Class 55 Deltic, CC BY 4.0, by timblewee). Regenerate with `@gltf-transform/cli`: dedup, weld, simplify --ratio 0.12 --error 0.004, prune, meshopt --level medium.
- Coaches are procedural (`js/train.js: buildCoach`), service names are drawn into the body texture.
- `vendor/addons/` holds the three r170 addons used (GLTFLoader, meshopt decoder, EffectComposer, bloom).
- Screenshots in headless Chromium are slow (software GL); use a small viewport and `?instant`.

## Sky
- `assets/sky/night_band_{8k,4k}.jpg`: horizon band (elevation -8..+26 deg) cut from Poly Haven "Kloppenheim 02" (CC0, Greg Zaal), 8K HDR.
- Log-encoded so moon and dark field both fit in 8 bits: `v = log2(1 + 64x) / log2(1 + 64*400)`, decoded in `js/world.js` sky shader. Above the band the sky is procedural (matched gradient + stars).
- 8k is used when `maxTextureSize >= 8192` and the window is >= 900px wide, else 4k. `MOON_DIR` is aligned to the photo's moon.

## Logo & scrolling
- Logo: metro-line "B" (two stroked paths + two hollow station rings, 48x48). Same paths live in each page's `<symbol id="logo">`, `favicon.svg` and `js/train.js` (`LOGO_PATHS`, drawn on the loco's headcode panel in place of "1Z51").
- Smooth scrolling: `vendor/lenis.mjs` (Lenis 1.3, MIT) via `js/smooth.js`, home + service pages only (not contact: Lenis disables iframe pointer events while smoothing). Off with `?instant` or reduced motion.

## Service slides
- A service may define `slides` (per language) in `js/content.js`: types `intro`, `stats`, `shot` (img, optional img2, bullets or p), `steps`. Without slides it shows intro + its four `points`. Built in `fillSvcTexts()` (js/home.js).
- CRM is the first (front) wagon. Its screenshots in `assets/crm/` come from the Bytno CRM deck (demo data). Click a screenshot to open it full screen.

## Blog (Turkish, automated)
- Posts: `content/blog/<slug>.md` (front matter: title, description, date, service, keywords). Build with `node tools/build-blog.mjs` → `blog/<slug>/index.html` (+ copies `blog/<slug>.html` and `blog/<slug>/homepage.html`), `blog/index.html`, `blog/feed.xml`, `sitemap.xml`, `robots.txt` (all generated, don't hand-edit). Site URL in `tools/blog/config.json`.
- Writing rules for the scheduled SEO assistant: `tools/blog/GUIDE.md` (1 post per weekday, topic rotation across services, no invented facts/stats).
- The live server is updated by `git pull` on the server (`/home/bytno/bytno`), not by GitHub.
