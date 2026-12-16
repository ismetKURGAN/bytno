import { createSmoothScroll, enableDragScroll } from './smooth.js';
import * as THREE from 'three';
import { SERVICES } from './content.js';
import { bindLangToggle, getLang, t } from './i18n.js';
import { createStage, makeMaterials, addGround, addHills, addTrees, addPoles, addLamps, Motes, clamp01, smooth, lerp, easeInOut } from './world.js';
import { Track, buildTrack } from './track.js';
import { buildCoach, loadDeltic, loadFonts, LOCO_LEN, COACH_LEN, COUPLE_GAP } from './train.js';

bindLangToggle();

const $ = (s, r = document) => r.querySelector(s);
const curtain = $('#curtain');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const instant = reduced || location.search.includes('instant');
const lenis = createSmoothScroll();
const N = SERVICES.length;
let activeSvc = -1; // index of the service wagon being viewed, -1 on the main line

function webglOk() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch { return false; }
}

function buildDom() {
  const cards = $('#cards'), tt = $('#timetable'), fb = $('#fallbackList');
  cards.innerHTML = '';
  tt.innerHTML = '';
  fb.innerHTML = '';
  SERVICES.forEach((s, i) => {
    const card = document.createElement('section');
    card.className = 'wagon-card';
    card.dataset.i = i;
    card.innerHTML = `<span class="num"></span><h2></h2><p></p><a class="btn" href="services/${s.slug}.html"></a>`;
    cards.appendChild(card);
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.i = i;
    b.innerHTML = '<span></span><i></i>';
    tt.appendChild(b);
    const li = document.createElement('li');
    li.innerHTML = `<a href="services/${s.slug}.html"><strong></strong><span></span></a>`;
    fb.appendChild(li);
  });
  fillTexts();
}

function setHeadTexts() {
  const lang = getLang();
  const d = activeSvc >= 0 ? SERVICES[activeSvc][lang] : null;
  document.title = d ? `${d.name} — Bytno` : t('homeTitle');
  const md = document.querySelector('meta[name="description"]');
  if (md) md.content = d ? d.lead : t('homeDesc');
}

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const shot = (src, alt, extra = '') => `<figure class="shot${extra}"><span class="shot-bar"><i></i><i></i><i></i></span><img src="assets/${esc(src)}" alt="${esc(alt || '')}" loading="lazy" decoding="async"></figure>`;
let svcBuilt = '';

// Builds the right-hand column for the active service: intro, then either rich slides (screenshots,
// stats, steps) or the four plain points, then the shared closing card.
function fillSvcTexts() {
  if (activeSvc < 0) return;
  const lang = getLang(), d = SERVICES[activeSvc][lang];
  const num = (k) => String(k).padStart(2, '0');
  const kicker = `${num(activeSvc + 1)} / ${num(N)} — ${d.tag}`;
  const slides = d.slides || [{ type: 'intro' }, ...d.points.map((pt, k) => ({ type: 'point', num: num(k + 1), h: pt.h, p: pt.p }))];
  const html = slides.map((sl, k) => {
    const kick = sl.kicker ? `<span class="num">${num(k)} — ${esc(sl.kicker)}</span>` : '';
    switch (sl.type) {
      case 'intro':
        return `<div class="svc-item svc-intro"><span class="kicker">${esc(kicker)}</span><h1>${esc(d.name)}</h1><p class="lead">${esc(d.lead)}</p>${sl.img ? shot(sl.img, sl.alt, ' shot-sm') : ''}</div>`;
      case 'point':
        return `<div class="svc-item svc-point"><span class="num">${sl.num}</span><h2>${esc(sl.h)}</h2><p>${esc(sl.p)}</p></div>`;
      case 'stats':
        return `<div class="svc-item svc-stats">${kick}<h2>${esc(sl.h)}</h2><div class="stat-grid">${sl.items.map((it) => `<div class="stat"><b>${esc(it.k)}</b><strong>${esc(it.l)}</strong><span>${esc(it.p)}</span></div>`).join('')}</div></div>`;
      case 'steps':
        return `<div class="svc-item svc-steps-list">${kick}<h2>${esc(sl.h)}</h2><ol class="journey">${sl.steps.map((st) => `<li><strong>${esc(st.h)}</strong><span>${esc(st.p)}</span></li>`).join('')}</ol></div>`;
      default:
        return `<div class="svc-item svc-shot">${kick}<h2>${esc(sl.h)}</h2>${sl.p ? `<p>${esc(sl.p)}</p>` : ''}${sl.bullets ? `<ul class="ticks">${sl.bullets.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<div class="shots">${shot(sl.img, sl.alt)}${sl.img2 ? shot(sl.img2, sl.alt, ' shot-side') : ''}</div></div>`;
    }
  }).join('');
  const key = activeSvc + lang;
  if (svcBuilt !== key) {
    $('#svcSlides').innerHTML = html;
    $('#svcSteps').innerHTML = '<i></i>'.repeat(slides.length + 1);
    svcBuilt = key;
    window.dispatchEvent(new Event('svcbuilt'));
  }
  const others = $('#svcOthers');
  others.innerHTML = '';
  SERVICES.forEach((s, j) => {
    if (j === activeSvc) return;
    const a = document.createElement('a');
    a.href = `services/${s.slug}.html`;
    a.dataset.svcGo = j;
    a.textContent = s[lang].name;
    others.appendChild(a);
  });
  setHeadTexts();
}

function fillTexts() {
  const lang = getLang();
  setHeadTexts();
  document.querySelectorAll('.wagon-card').forEach((card) => {
    const i = +card.dataset.i, d = SERVICES[i][lang];
    $('.num', card).textContent = `${String(i + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')} — ${d.tag}`;
    $('h2', card).textContent = d.name;
    $('p', card).textContent = d.short;
    $('.btn', card).textContent = t('wagonCta');
  });
  document.querySelectorAll('#timetable button').forEach((b) => { $('span', b).textContent = SERVICES[+b.dataset.i][lang].name; b.setAttribute('aria-label', SERVICES[+b.dataset.i][lang].name); });
  document.querySelectorAll('#fallbackList li').forEach((li, i) => { $('strong', li).textContent = SERVICES[i][lang].name; $('span', li).textContent = SERVICES[i][lang].short; });
}

buildDom();
window.addEventListener('langchange', () => { fillTexts(); fillSvcTexts(); });

if (!webglOk()) {
  document.body.classList.add('no-gl');
  curtain.classList.add('is-clear');
} else {
  boot().catch((err) => {
    console.error(err);
    document.body.classList.add('no-gl');
    curtain.classList.add('is-clear');
  });
}

async function boot() {
  const [, locoData] = await Promise.all([loadFonts(), loadDeltic('assets/deltic.glb')]);
  const canvas = $('#stage');
  const stage = createStage(canvas);
  const { scene, camera } = stage;

  const mats = makeMaterials();
  addGround(scene, mats);
  const hills = addHills(scene);

  const XC = 200, R = 190, PHI = 1.15, OFF = 800;
  const pathFn = (s) => {
    if (s <= XC) return new THREE.Vector3(s, 0, 0);
    const phi = Math.min((s - XC) / R, PHI);
    const extra = Math.max(0, (s - XC) - PHI * R);
    return new THREE.Vector3(XC + R * Math.sin(phi) + extra * Math.cos(phi), 0, -R + R * Math.cos(phi) - extra * Math.sin(phi));
  };
  const track = Track.fromFn(pathFn, -OFF, 900, 2);
  scene.add(buildTrack(track, 0, track.total, mats));
  const sample = track.points.filter((_, i) => i % 3 === 0);
  addTrees(scene, { x0: -500, x1: 500, count: 110, zMin: 22, zMax: 140, avoid: (x, z) => (z > -12 && z < 40) || sample.some((q) => Math.hypot(q.x - x, q.z - z) < 20) });
  addPoles(scene, { x0: -700, x1: 190, z: -11, step: 50 });
  addLamps(scene, { x0: -480, x1: 190, z: -7.2, step: 60, side: -1 });

  const loco = locoData;
  scene.add(loco.root);
  const coaches = SERVICES.map((s, i) => {
    const c = buildCoach(s, i);
    c.setLang(getLang());
    scene.add(c.root);
    return c;
  });
  window.addEventListener('langchange', () => coaches.forEach((c) => c.setLang(getLang())));

  const off = [0, LOCO_LEN / 2 + COACH_LEN / 2 + COUPLE_GAP];
  for (let i = 1; i < N; i++) off.push(off[i] + COACH_LEN + COUPLE_GAP);
  const holdS = (k) => off[k + 1];
  const S_END = holdS(N - 1) + 520;

  const motes = new Motes(scene);

  const hitBoxes = coaches.map((c) => c.hit);
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2(9, 9);
  const pointer = { x: 0, y: 0, sx: 0, sy: 0, active: false };
  let hovered = -1;

  const cardEls = [...document.querySelectorAll('.wagon-card')];
  const ttBtns = [...document.querySelectorAll('#timetable button')];
  const fade = {};
  document.querySelectorAll('[data-fade]').forEach((el) => { (fade[el.dataset.fade] ||= []).push(el); });
  const setFade = (key, op, y = 0) => (fade[key] || []).forEach((el) => {
    el.style.opacity = op.toFixed(3);
    el.style.transform = key === 'cue' ? `translateX(-50%) translateY(${y}px)` : key === 'timetable' ? `translateY(calc(-50% + ${y}px))` : `translateY(${y}px)`;
    el.style.visibility = op < 0.01 ? 'hidden' : 'visible';
    el.style.pointerEvents = op > 0.5 ? '' : 'none';
  });

  const START_P = 0.1, PARADE0 = 0.3, PARADE_LEN = 0.58, EXIT_P = 0.9;
  const HOLD = 0.18; // share of each wagon's scroll where the train stands still
  const holdP = (i) => PARADE0 + PARADE_LEN * ((i + HOLD / 2) / N);
  const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  // The departure (train sliding in + camera orbit) used the first 30% of the scroll; compress it into the first 20%.
  const W_IN = 0.2, W_OUT = PARADE0;
  const warp = (r) => (r < W_IN ? (r / W_IN) * W_OUT : W_OUT + ((r - W_IN) / (1 - W_IN)) * (1 - W_OUT));
  const unwarp = (p) => (p < W_OUT ? (p / W_OUT) * W_IN : W_IN + ((p - W_OUT) / (1 - W_OUT)) * (1 - W_IN));
  const goP = (p) => {
    const top = unwarp(p) * maxScroll();
    if (lenis) lenis.scrollTo(top, { duration: 1.6 });
    else window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  };
  ttBtns.forEach((b) => b.addEventListener('click', () => goP(holdP(+b.dataset.i))));
  document.querySelectorAll('[data-goto="services"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); goP(holdP(0)); }));

  function trainS(p) {
    if (p < PARADE0) return lerp(0, holdS(0), smooth(START_P, PARADE0, p));
    if (p < EXIT_P) {
      const tt = clamp01((p - PARADE0) / PARADE_LEN) * N;
      const j = Math.min(Math.floor(tt), N - 1);
      if (j >= N - 1) return holdS(N - 1);
      return holdS(j) + (holdS(j + 1) - holdS(j)) * smooth(HOLD, 1.0, tt - j);
    }
    const q = clamp01((p - EXIT_P) / (1 - EXIT_P));
    return holdS(N - 1) + (S_END - holdS(N - 1)) * Math.pow(q, 2.1);
  }

  window.addEventListener('pointermove', (e) => {
    pointer.x = e.clientX / window.innerWidth * 2 - 1;
    pointer.y = e.clientY / window.innerHeight * 2 - 1;
    mouse.set(pointer.x, -pointer.y);
    pointer.active = e.pointerType === 'mouse';
  }, { passive: true });

  // ---------- Service view: the chosen wagon (and those behind it) is uncoupled, the rest of the train
  // drives on, and the details are read beside the wagon. The URL changes (services/<slug>.html) but the
  // page never reloads. Loading services/<slug>.html directly starts here too (generated copy of this page).
  const SVC_IN = 3.2, SVC_OUT = 3.0, SVC_RUN = 60; // seconds in, seconds out, metres the wagon rolls while reading
  const STORY_H = getComputedStyle(document.body).getPropertyValue('--story-h').trim() || '1150vh';
  let svcItems = [], svcDots = [];
  const collectSvc = () => { svcItems = [...document.querySelectorAll('.svc-item')]; svcDots = [...document.querySelectorAll('#svcSteps i')]; };
  window.addEventListener('svcbuilt', collectSvc);
  collectSvc();

  // Screenshot lightbox
  const lb = $('#lightbox');
  const closeLb = () => { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); };
  document.addEventListener('click', (e) => {
    const f = e.target.closest('.shot');
    if (f && mode === 'svc' && !dragScroll.justDragged()) { $('img', lb).src = $('img', f).src; $('img', lb).alt = $('img', f).alt; lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); return; }
    if (e.target.closest('#lightbox')) closeLb();
  });
  const svcEl = $('#svc'), svcCue = $('#svcCue');
  const html = document.documentElement;
  let mode = 'story'; // story | toSvc | svc | toStory
  let sv = null;
  let lastS = 0;
  const lastTgt = new THREE.Vector3();
  const urlFor = (i) => new URL(i >= 0 ? `services/${SERVICES[i].slug}.html` : 'homepage.html', document.baseURI).href;
  const svcFromUrl = () => { const m = location.pathname.match(/services\/([\w-]+)\.html$/); return m ? SERVICES.findIndex((s) => s.slug === m[1]) : -1; };

  function lockScroll(on) {
    if (lenis) { if (on) lenis.stop(); else lenis.start(); } else html.style.overflow = on ? 'hidden' : '';
  }
  function setScrollSpace(kind, yFn) {
    document.body.style.setProperty('--story-h', kind === 'svc' ? `${Math.max(5, svcItems.length) * 105}vh` : STORY_H);
    const y = yFn();
    if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); } else window.scrollTo(0, y);
  }

  function enterSvc(i, { push = true } = {}) {
    if (mode !== 'story') return;
    if (push) history.pushState({ fromStory: true }, '', urlFor(i));
    activeSvc = i;
    fillSvcTexts();
    sv = { i, t0: performance.now(), S0: lastS, front: lastS, frontV: 0, rear: lastS, q: 0, qs: 0, storyP: holdP(i),
      from: { pos: camera.position.clone(), tgt: lastTgt.clone(), fov: camera.fov } };
    mode = 'toSvc';
    hovered = -1;
    lockScroll(true);
    html.classList.add('in-svc');
  }

  function leaveSvc({ push = true, replace = false, then = null } = {}) {
    if (mode !== 'svc') return;
    if (replace) history.replaceState({}, '', urlFor(-1));
    else if (push) history.pushState({}, '', urlFor(-1));
    mode = 'toStory';
    Object.assign(sv, { t0: performance.now(), rear0: sv.rear, then, from: { pos: camera.position.clone(), tgt: lastTgt.clone(), fov: camera.fov } });
    html.classList.remove('svc-ready');
    svcEl.setAttribute('aria-hidden', 'true');
    lockScroll(true);
    setScrollSpace('story', () => unwarp(sv.storyP) * maxScroll());
    cur = target = sv.storyP;
  }

  function goToSvc(j) {
    // From one service straight to another: back onto the main line, roll to wagon j, uncouple it.
    leaveSvc({ replace: true, then: () => {
      const top = unwarp(holdP(j)) * maxScroll();
      if (lenis) lenis.scrollTo(top, { duration: 1.4, onComplete: () => enterSvc(j) });
      else { window.scrollTo(0, top); readScroll(); cur = target; enterSvc(j); }
    } });
  }

  function syncWithUrl() {
    const i = svcFromUrl();
    if (mode === 'story' && i >= 0) {
      setScrollSpace('story', () => unwarp(holdP(i)) * maxScroll());
      cur = target = holdP(i);
      lastS = trainS(cur);
      enterSvc(i, { push: false });
    } else if (mode === 'svc' && i < 0) leaveSvc({ push: false });
    else if (mode === 'svc' && i !== sv.i) leaveSvc({ push: false, then: () => syncWithUrl() });
  }
  window.addEventListener('popstate', () => { if (mode === 'story' || mode === 'svc') syncWithUrl(); });

  const backFromSvc = () => {
    if (mode !== 'svc') return;
    if (history.state && history.state.fromStory) history.back();
    else leaveSvc();
  };
  document.addEventListener('click', (e) => {
    const back = e.target.closest('[data-svc-back]');
    if (back && mode !== 'story') { e.preventDefault(); backFromSvc(); return; }
    const go = e.target.closest('[data-svc-go]');
    if (go && mode === 'svc') { e.preventDefault(); goToSvc(+go.dataset.svcGo); }
  });
  window.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (lb.classList.contains('open')) closeLb(); else backFromSvc(); });

  canvas.addEventListener('click', () => { if (dragScroll.justDragged()) return; if (hovered >= 0 && mode === 'story') enterSvc(hovered); });
  const dragScroll = enableDragScroll(lenis);
  document.querySelectorAll('.wagon-card .btn').forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); enterSvc(i); }));

  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const pos = new THREE.Vector3(), dir = new THREE.Vector3();
  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3(), pivot = new THREE.Vector3();
  const svcPos = new THREE.Vector3(), svcTgt = new THREE.Vector3();
  let camFov = 34;
  let cur = 0, target = 0, last = performance.now(), time = 0, ready = false;
  const readScroll = () => {
    const r = clamp01(window.scrollY / maxScroll());
    if (mode === 'svc') sv.q = r;
    else if (mode === 'story') target = warp(r);
  };
  window.addEventListener('scroll', readScroll, { passive: true });
  window.addEventListener('resize', () => stage.resize());

  // Direct load of services/<slug>.html: start already uncoupled, the rest of the train long gone.
  const bootSvc = document.body.dataset.service ? SERVICES.findIndex((s) => s.slug === document.body.dataset.service) : -1;
  if (bootSvc >= 0) {
    activeSvc = bootSvc;
    fillSvcTexts();
    const H = holdS(bootSvc);
    sv = { i: bootSvc, front: H + 600, frontV: 45, rear: H, q: 0, qs: 0, storyP: holdP(bootSvc) };
    mode = 'svc';
    cur = target = sv.storyP;
    html.classList.add('in-svc', 'svc-ready');
    svcEl.setAttribute('aria-hidden', 'false');
    setScrollSpace('svc', () => 0);
  } else {
    readScroll();
    cur = target;
  }

  function storyCamera(p, S, aspect) {
    const orbit = easeInOut(clamp01((p - 0.06) / 0.16));
    const theta = orbit * Math.PI / 2;
    const w = smooth(0.1, 0.26, p);
    const endK = smooth(0.88, 1.0, p);
    pivot.set(lerp(S + LOCO_LEN / 2 - 1, 0, w), lerp(3.0, 3.5, orbit), 0);
    const Rh = lerp(12.5, Math.max(36, 27 / aspect), orbit);
    const Rc = Rh + endK * 12;
    const camY = lerp(1.5, 1.7, orbit) + endK * 1.4;
    camPos.set(pivot.x + Rc * Math.cos(theta), camY, pivot.z + Rc * Math.sin(theta) + (1 - orbit) * 1.2);
    camTgt.set(pivot.x + (1 - orbit) * 4, pivot.y - (1 - orbit) * 0.2, 0);
    const sway = instant ? 0 : 1;
    camPos.x += pointer.sx * 0.9 * sway * orbit;
    camPos.z += pointer.sx * 0.9 * sway * (1 - orbit);
    camPos.y += -pointer.sy * 0.35 * sway;
    camFov = lerp(34, 30, orbit);
  }

  function svcCamera(Sr, aspect) {
    // The wagon fills the left of the frame (its tail runs off the left edge); text sits on the right.
    track.at(Sr - off[sv.i + 1] + OFF, pos, dir);
    const sway = instant ? 0 : 1;
    if (aspect >= 1) {
      // Framed so the wagon's name sits near the left edge and its front end stops at mid-screen.
      const zoom = Math.max(1, 1.78 / aspect);
      svcPos.set(pos.x, 3.8 + pointer.sy * -0.25 * sway, pos.z + 25 * zoom);
      svcTgt.set(pos.x + 9.8 * zoom + pointer.sx * 0.6 * sway, 3.0, pos.z);
    } else {
      // phones: wagon in the upper half, text below
      svcPos.set(pos.x + 4, 5.2, pos.z + 30 / Math.max(0.55, aspect * 1.25));
      svcTgt.set(pos.x + 3.5, -4.6, pos.z);
    }
  }

  let lastDraw = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (lenis) lenis.raf(now);
    // When nothing is moving draw at ~30 fps instead of every frame.
    const settled = Math.abs(pointer.x - pointer.sx) < 2e-3 && Math.abs(pointer.y - pointer.sy) < 2e-3;
    const idle = ready && settled && ((mode === 'story' && Math.abs(target - cur) < 1e-4) || (mode === 'svc' && Math.abs(sv.q - sv.qs) < 1e-4 && sv.front - sv.rear > 300));
    if (idle && now - lastDraw < 30) return;
    lastDraw = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    time += dt;
    const aspect = window.innerWidth / window.innerHeight;
    pointer.sx += (pointer.x - pointer.sx) * 0.04;
    pointer.sy += (pointer.y - pointer.sy) * 0.04;

    let p, Sf, Sr, splitAt = N, kOut = 0;
    if (mode === 'story') {
      cur = instant ? target : cur + (target - cur) * (1 - Math.exp(-dt * (lenis ? 14 : 6)));
      p = cur;
      Sf = Sr = trainS(p);
    } else {
      p = sv.storyP;
      splitAt = sv.i;
      const H = holdS(sv.i);
      if (mode === 'toSvc' || mode === 'svc') {
        const kk = (now - (sv.t0 || 0)) / 1000;
        if (mode === 'toSvc') sv.rear = lerp(sv.S0, H, easeInOut(clamp01(kk / 1.6)));
        else {
          sv.qs = instant ? sv.q : sv.qs + (sv.q - sv.qs) * (1 - Math.exp(-dt * 5));
          sv.rear = H + SVC_RUN * sv.qs;
        }
        if (mode === 'svc' || kk > 0.35) sv.frontV = Math.min(45, sv.frontV + 11 * dt);
        sv.front = Math.min(880, Math.max(sv.front + sv.frontV * dt, sv.rear));
        if (mode === 'toSvc' && kk >= SVC_IN) {
          mode = 'svc';
          sv.q = sv.qs = 0;
          setScrollSpace('svc', () => 0);
          lockScroll(false);
          html.classList.add('svc-ready');
          svcEl.setAttribute('aria-hidden', 'false');
          if (svcFromUrl() !== sv.i) syncWithUrl(); // back/forward pressed during the animation
        }
      } else if (mode === 'toStory') {
        kOut = clamp01((now - sv.t0) / 1000 / SVC_OUT);
        sv.rear = lerp(sv.rear0, H, easeInOut(clamp01(kOut / 0.6)));
        sv.front = Math.max(sv.rear, H + 130 * Math.pow(1 - kOut, 3));
        if (kOut > 0.72) html.classList.remove('in-svc');
        if (kOut >= 1) {
          mode = 'story';
          activeSvc = -1;
          setHeadTexts();
          html.classList.remove('in-svc');
          lockScroll(false);
          const then = sv.then;
          sv = null;
          readScroll();
          cur = target;
          if (then) then();
          else syncWithUrl();
        }
      }
      Sf = sv ? sv.front : H;
      Sr = sv ? sv.rear : H;
    }
    const S = Sf;
    lastS = Sr;

    const frontGone = Sf - Sr > 300;
    loco.root.visible = !frontGone;
    track.place(loco.root, Sf + OFF);
    track.at(Sf + OFF, pos, dir);

    const act = new Array(N);
    coaches.forEach((c, i) => {
      const own = i < splitAt ? Sf : Sr;
      const d = own - off[i + 1];
      c.root.visible = !(i < splitAt && frontGone);
      track.place(c.root, d + OFF);
      c.setPhi(d);
      act[i] = mode === 'story' ? clamp01(1.7 - 4 * Math.abs(d) / COACH_LEN) : 0;
    });

    stage.setMood(smooth(0.5, 1, p));

    // camera
    storyCamera(p, mode === 'story' ? S : holdS(sv ? sv.i : 0), aspect);
    if (mode !== 'story' && sv) {
      svcCamera(Sr, aspect);
      if (mode === 'toSvc') {
        const e = easeInOut(clamp01(((now - sv.t0) / 1000 - 0.25) / (SVC_IN - 0.25)));
        camPos.lerpVectors(sv.from.pos, svcPos, e);
        camTgt.lerpVectors(sv.from.tgt, svcTgt, e);
        camFov = lerp(sv.from.fov, 30, e);
      } else if (mode === 'svc') {
        camPos.copy(svcPos); camTgt.copy(svcTgt); camFov = 30;
      } else {
        const e = easeInOut(kOut);
        camPos.lerpVectors(sv.from.pos, camPos, e);
        camTgt.lerpVectors(sv.from.tgt, camTgt, e);
        camFov = lerp(sv.from.fov, camFov, e);
      }
    }
    camera.fov = camFov;
    camera.position.copy(camPos);
    camera.lookAt(camTgt);
    lastTgt.copy(camTgt);
    camera.updateProjectionMatrix();
    stage.sky.position.copy(camera.position);
    hills.position.set(camera.position.x, 0, camera.position.z);

    const beamK = 1 - smooth(0.9, 0.99, p) * 0.3;
    loco.spots.forEach((s) => { s.intensity = 500 * beamK; });
    loco.beams.visible = !frontGone;

    if (pointer.active && mode === 'story') {
      ray.setFromCamera(mouse, camera);
      const hits = ray.intersectObjects(hitBoxes, false);
      const idx = hits.length ? hitBoxes.indexOf(hits[0].object) : -1;
      hovered = idx >= 0 && act[idx] > 0.35 ? idx : -1;
    } else hovered = -1;
    canvas.style.cursor = hovered >= 0 ? 'pointer' : '';

    motes.update(time, camera.position);

    if (mode === 'story') {
      setFade('hero', 1 - smooth(0.04, 0.1, p), -smooth(0.03, 0.1, p) * 40);
      setFade('cue', 1 - smooth(0.012, 0.04, p));
      setFade('ch2', smooth(0.12, 0.16, p) * (1 - smooth(0.23, 0.28, p)), (1 - smooth(0.12, 0.16, p)) * 24);
      setFade('ch3', 0);
      setFade('timetable', smooth(0.26, 0.31, p) * (1 - smooth(0.9, 0.94, p)));
      setFade('end', smooth(0.94, 0.99, p), (1 - smooth(0.94, 0.99, p)) * 30);

      let best = -1, bestV = 0.35;
      cardEls.forEach((el, i) => {
        const op = act[i];
        const live = op > 0.02;
        el.classList.toggle('is-live', live);
        el.setAttribute('aria-hidden', live ? 'false' : 'true');
        el.style.opacity = op.toFixed(3);
        el.style.transform = `translateY(${((1 - op) * 24).toFixed(1)}px)`;
        el.style.pointerEvents = op > 0.5 ? '' : 'none';
        el.querySelector('.btn').tabIndex = op > 0.5 ? 0 : -1;
        if (op > bestV) { bestV = op; best = i; }
      });
      ttBtns.forEach((b, i) => b.classList.toggle('is-active', i === best));
      $('#progressBar').style.height = `${(p * 100).toFixed(2)}%`;
    } else if (sv) {
      // intro, four points, closing card: one at a time on the right, following the scroll
      const n = svcItems.length - 1;
      const at = sv.qs * n * 1.06;
      let on = 0;
      svcItems.forEach((el, k) => {
        // the outgoing text is gone before the next one appears, so two never overlap
        const op = k === n ? smooth(n - 0.5, n - 0.3, at) : clamp01(1 - 5 * (Math.abs(at - k) - 0.3));
        if (op > 0.5) on = k;
        el.style.opacity = op.toFixed(3);
        el.style.visibility = op < 0.01 ? 'hidden' : 'visible';
        el.style.pointerEvents = op > 0.5 ? 'auto' : 'none';
        el.style.setProperty('--y', `${((k - at) * 60).toFixed(1)}px`);
      });
      svcDots.forEach((d, k) => d.classList.toggle('on', k === on));
      svcCue.style.opacity = (1 - smooth(0.02, 0.08, sv.qs)).toFixed(3);
    }

    stage.render(idle);
    if (!ready) { ready = true; setTimeout(() => curtain.classList.add('is-clear'), 150); }
  }
  requestAnimationFrame(frame);
}
