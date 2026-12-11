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

## Sky
- `assets/sky/night_band_{8k,4k}.jpg`: horizon band (elevation -8..+26 deg) cut from Poly Haven "Kloppenheim 02" (CC0, Greg Zaal), 8K HDR.
- Log-encoded so moon and dark field both fit in 8 bits: `v = log2(1 + 64x) / log2(1 + 64*400)`, decoded in `js/world.js` sky shader. Above the band the sky is procedural (matched gradient + stars).
- 8k is used when `maxTextureSize >= 8192` and the window is >= 900px wide, else 4k. `MOON_DIR` is aligned to the photo's moon.
