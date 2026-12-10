import * as THREE from 'three';
import { SERVICES } from './content.js';
import { bindLangToggle, getLang, t } from './i18n.js';
import { createStage, makeMaterials, addGround, addHills, addTrees, addPoles, addLamps, Smoke, Motes, clamp01, smooth, lerp, easeInOut } from './world.js';
import { Track, buildTrack } from './track.js';
import { buildCoach, loadDeltic, loadFonts, LOCO_LEN, COACH_LEN, COUPLE_GAP } from './train.js';

bindLangToggle();

const $ = (s, r = document) => r.querySelector(s);
const curtain = $('#curtain');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const instant = reduced || location.search.includes('instant');
const N = SERVICES.length;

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

function fillTexts() {
  const lang = getLang();
  document.title = t('homeTitle');
  const md = document.querySelector('meta[name="description"]');
  if (md) md.content = t('homeDesc');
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
window.addEventListener('langchange', fillTexts);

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

  const smoke = new Smoke(scene, stage);
  const motes = new Motes(scene);
  const wind = new THREE.Vector3(-0.8, 0, 0.3);

  const hitBoxes = coaches.map((c) => c.hit);
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2(9, 9);
  const pointer = { x: 0, y: 0, sx: 0, sy: 0, active: false };
  let hovered = -1;
  let travel = null;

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
  const holdP = (i) => PARADE0 + PARADE_LEN * ((i + 0.25) / N);
  const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  // The departure (train sliding in + camera orbit) used the first 30% of the scroll; compress it into the first 20%.
  const W_IN = 0.2, W_OUT = PARADE0;
  const warp = (r) => (r < W_IN ? (r / W_IN) * W_OUT : W_OUT + ((r - W_IN) / (1 - W_IN)) * (1 - W_OUT));
  const unwarp = (p) => (p < W_OUT ? (p / W_OUT) * W_IN : W_IN + ((p - W_OUT) / (1 - W_OUT)) * (1 - W_IN));
  const goP = (p) => window.scrollTo({ top: unwarp(p) * maxScroll(), behavior: reduced ? 'auto' : 'smooth' });
  ttBtns.forEach((b) => b.addEventListener('click', () => goP(holdP(+b.dataset.i))));
  document.querySelectorAll('[data-goto="services"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); goP(holdP(0)); }));

  function trainS(p) {
    if (p < PARADE0) return lerp(0, holdS(0), smooth(START_P, PARADE0, p));
    if (p < EXIT_P) {
      const tt = clamp01((p - PARADE0) / PARADE_LEN) * N;
      const j = Math.min(Math.floor(tt), N - 1);
      if (j >= N - 1) return holdS(N - 1);
      return holdS(j) + (holdS(j + 1) - holdS(j)) * smooth(0.5, 1.0, tt - j);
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
  canvas.addEventListener('click', () => { if (hovered >= 0 && !travel) startTravel(hovered); });
  document.querySelectorAll('.wagon-card .btn').forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); startTravel(i); }));

  function startTravel(i) {
    const from = new THREE.Vector3().copy(camera.position);
    const look = new THREE.Vector3();
    camera.getWorldDirection(look);
    travel = { i, t0: performance.now(), from, tgt0: from.clone().addScaledVector(look, 20), fov0: camera.fov, done: false, slug: SERVICES[i].slug };
    document.documentElement.style.overflow = 'hidden';
    try { sessionStorage.setItem('bytno-arrive', SERVICES[i].slug); } catch {}
  }

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      travel = null;
      document.documentElement.style.overflow = '';
      curtain.classList.remove('is-cover');
      curtain.classList.add('is-clear');
    }
  });

  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const pos = new THREE.Vector3(), dir = new THREE.Vector3();
  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3(), pivot = new THREE.Vector3();
  let cur = 0, target = 0, prevS = 0, prevV = 0, accum = 0, last = performance.now(), time = 0, ready = false;
  const readScroll = () => { target = warp(clamp01(window.scrollY / maxScroll())); };
  window.addEventListener('scroll', readScroll, { passive: true });
  window.addEventListener('resize', () => stage.resize());
  readScroll();
  cur = target;

  let lastDraw = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    // When nothing is moving (no scroll, no travel, pointer settled) draw at ~30 fps instead of every frame.
    const idle = ready && !travel && Math.abs(target - cur) < 1e-4 && Math.abs(pointer.x - pointer.sx) < 2e-3 && Math.abs(pointer.y - pointer.sy) < 2e-3;
    if (idle && now - lastDraw < 30) return;
    lastDraw = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    time += dt;
    cur = instant ? target : cur + (target - cur) * (1 - Math.exp(-dt * 5));
    const p = cur;
    const aspect = window.innerWidth / window.innerHeight;
    const S = trainS(p);
    const v = (S - prevS) / dt;
    const acc = (v - prevV) / dt;
    prevS = S;
    prevV = v;

    track.place(loco.root, S + OFF);
    track.at(S + OFF, pos, dir);

    const act = new Array(N);
    coaches.forEach((c, i) => {
      const d = S - off[i + 1];
      track.place(c.root, d + OFF);
      c.setPhi(d);
      act[i] = clamp01(1.7 - 4 * Math.abs(d) / COACH_LEN);
    });

    stage.setMood(smooth(0.5, 1, p));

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
    pointer.sx += (pointer.x - pointer.sx) * 0.04;
    pointer.sy += (pointer.y - pointer.sy) * 0.04;
    const sway = instant ? 0 : 1;
    camPos.x += pointer.sx * 0.9 * sway * orbit;
    camPos.z += pointer.sx * 0.9 * sway * (1 - orbit);
    camPos.y += -pointer.sy * 0.35 * sway;
    camera.fov = lerp(34, 30, orbit);

    if (travel) {
      const k = clamp01((now - travel.t0) / 1200);
      const e = easeInOut(k);
      coaches[travel.i].root.getWorldPosition(tmp);
      tmp.y += 2.6;
      tmp2.copy(tmp).add(new THREE.Vector3(0, 0.6, 15));
      camPos.lerpVectors(travel.from, tmp2, e);
      camTgt.lerpVectors(travel.tgt0, tmp, e);
      camera.fov = lerp(travel.fov0, 24, e);
      if (k > 0.55 && !travel.cover) { travel.cover = true; curtain.classList.remove('is-clear'); curtain.classList.add('is-cover'); }
      if (k >= 1 && !travel.done) { travel.done = true; location.href = `services/${travel.slug}.html`; }
    }

    camera.position.copy(camPos);
    camera.lookAt(camTgt);
    camera.updateProjectionMatrix();
    stage.sky.position.copy(camera.position);
    hills.position.set(camera.position.x, 0, camera.position.z);

    const beamK = 1 - smooth(0.9, 0.99, p) * 0.3;
    loco.spots.forEach((s) => { s.intensity = 500 * beamK; });
    loco.beams.visible = true;

    if (pointer.active && !travel) {
      ray.setFromCamera(mouse, camera);
      const hits = ray.intersectObjects(hitBoxes, false);
      const idx = hits.length ? hitBoxes.indexOf(hits[0].object) : -1;
      hovered = idx >= 0 && act[idx] > 0.35 ? idx : -1;
    } else if (!pointer.active) hovered = -1;
    canvas.style.cursor = hovered >= 0 ? 'pointer' : '';

    const speed = Math.abs(v);
    const heavy = clamp01(acc / 25 + 0.2) * (speed < 40 ? 1 : 0.5);
    accum += dt * (3.5 + clamp01(speed / 20) * 9 + heavy * 12);
    while (accum > 1) {
      accum -= 1;
      loco.exhaust.forEach((o) => {
        o.getWorldPosition(tmp);
        smoke.emit(
          tmp.x + (Math.random() - 0.5) * 0.4, tmp.y, tmp.z + (Math.random() - 0.5) * 0.4,
          dir.x * v * 0.3 + (Math.random() - 0.5) * 0.6, 1.8 + Math.random() * 1.2 + heavy * 1.5, dir.z * v * 0.3 + (Math.random() - 0.5) * 0.6,
          { life: 7 + Math.random() * 3, s0: 0.5 + heavy * 0.3, s1: 5 + Math.random() * 3 + heavy * 2.5, peak: 0.34 + heavy * 0.4, tone: 0 }
        );
      });
    }
    smoke.update(dt, wind, window.innerHeight, THREE.MathUtils.degToRad(camera.fov));
    motes.update(time, camera.position);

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

    stage.render(idle);
    if (!ready) { ready = true; setTimeout(() => curtain.classList.add('is-clear'), 150); }
  }
  requestAnimationFrame(frame);
}
