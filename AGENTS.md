# Bytno site

Static site, no build step. Serve the folder over HTTP (ES modules need it): `python3 -m http.server 4173`, then open `/homepage.html`.

- `homepage.html`: scroll-driven Three.js story (locomotive -> wagons). `js/home.js`
- `services/*.html`: one page per service wagon (fork + side signs). `js/service.js`
- `contact.html`: static page with the Xirtiz form iframe. `js/contact.js`
- `js/content.js`: services and TR/EN UI strings. `js/i18n.js`: language toggle (localStorage `bytno-lang`)
- `js/world.js`, `js/track.js`, `js/train.js`: shared scene, rails, locomotive and wagon models
- `vendor/three.module.min.js`: three r170, vendored on purpose
- Append `?instant` to a page URL to disable scroll smoothing (useful for screenshots)

## 3D assets
- `assets/deltic.glb`: optimised from `assets/raw/` (Sketchfab Class 55 Deltic, CC BY 4.0, by timblewee). Regenerate with `@gltf-transform/cli`: dedup, weld, simplify --ratio 0.12 --error 0.004, prune, meshopt --level medium.
- Coaches are procedural (`js/train.js: buildCoach`), service names are drawn into the body texture.
- `vendor/addons/` holds the three r170 addons used (GLTFLoader, meshopt decoder, EffectComposer, bloom).
- Screenshots in headless Chromium are slow (software GL); use a small viewport and `?instant`.
