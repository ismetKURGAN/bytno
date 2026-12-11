import { createSmoothScroll, enableDragScroll } from './smooth.js';
import * as THREE from 'three';
import { SERVICES } from './content.js';
import { bindLangToggle, getLang, t } from './i18n.js';
import { createStage, makeMaterials, addGround, addHills, addTrees, addPoles, addLamps, Motes, glowSprite, lightPool, clamp01, smooth, lerp } from './world.js';
import { Track, buildTrack } from './track.js';
import { buildCoach, loadFonts } from './train.js';

bindLangToggle();

const $ = (s, r = document) => r.querySelector(s);
const curtain = $('#curtain');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const instant = reduced || location.search.includes('instant');
const lenis = createSmoothScroll();
enableDragScroll(lenis);
const slug = document.body.dataset.slug;
const index = Math.max(0, SERVICES.findIndex((s) => s.slug === slug));
const service = SERVICES[index];

function webglOk() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch { return false; }
}

function fillTexts() {
  const lang = getLang(), d = service[lang];
  document.title = `Bytno — ${d.name}`;
  const md = document.querySelector('meta[name="description"]');
  if (md) md.content = d.lead;
  $('#svcNum').textContent = `${String(index + 1).padStart(2, '0')} / ${String(SERVICES.length).padStart(2, '0')} — ${d.tag}`;
  $('#svcName').textContent = d.name;
  $('#svcLead').textContent = d.lead;
  document.querySelectorAll('.board').forEach((b, i) => {
    $('h3', b).textContent = d.points[i].h;
    $('p', b).textContent = d.points[i].p;
    $('.bn', b).textContent = String(i + 1).padStart(2, '0');
  });
  const others = $('#others');
  others.innerHTML = '';
  SERVICES.forEach((s, i) => {
    if (i === index) return;
    const a = document.createElement('a');
    a.href = `${s.slug}.html`;
    a.textContent = s[lang].name;
    others.appendChild(a);
  });
}
fillTexts();
window.addEventListener('langchange', fillTexts);

if (!webglOk()) {
  document.body.classList.add('no-gl');
  curtain.classList.add('is-clear');
} else {
  boot().catch((err) => { console.error(err); document.body.classList.add('no-gl'); curtain.classList.add('is-clear'); });
}

async function boot() {
  await loadFonts();
  const canvas = $('#stage');
  const stage = createStage(canvas);
  const { scene, camera } = stage;

  const mats = makeMaterials();
  addGround(scene, mats);
  const hills = addHills(scene);

  const ZM = -16, XS = -110;
  const pts = [];
  for (let x = -700; x < XS; x += 2) pts.push(new THREE.Vector3(x, 0, ZM));
  const bez = new THREE.CubicBezierCurve3(new THREE.Vector3(XS, 0, ZM), new THREE.Vector3(XS + 45, 0, ZM), new THREE.Vector3(XS + 60, 0, 0), new THREE.Vector3(XS + 105, 0, 0));
  bez.getPoints(70).forEach((v) => pts.push(v));
  const bezEnd = pts.length - 1;
  for (let x = XS + 107; x <= 700; x += 2) pts.push(new THREE.Vector3(x, 0, 0));
  const path = new Track(pts);
  const dSw = path.len[pts.findIndex((q) => q.x >= XS - 1e-6)];
  const dBezEnd = path.len[bezEnd];
  const dAtX = (x) => dBezEnd + (x - (XS + 105));

  const mainPts = Array.from({ length: 701 }, (_, i) => new THREE.Vector3(-700 + i * 2, 0, ZM));
  scene.add(buildTrack(new Track(mainPts), 0, 1400, mats));
  scene.add(buildTrack(path, dSw - 2, path.total, mats));

  addTrees(scene, { x0: -400, x1: 600, count: 140, zMin: 22, zMax: 150, avoid: (x, z) => (z > -12 && z < 40) || Math.abs(z - ZM) < 16 });
  addPoles(scene, { x0: -600, x1: 600, z: ZM - 9, step: 50 });
  addLamps(scene, { x0: -400, x1: 560, z: -8.4, step: 60, side: -1 });
  addLamps(scene, { x0: -380, x1: 560, z: ZM - 7.5, step: 60, side: -1 });

  const coach = buildCoach(service, index);
  coach.setLang(getLang());
  scene.add(coach.root);
  window.addEventListener('langchange', () => coach.setLang(getLang()));

  const lampMat = new THREE.MeshBasicMaterial({ color: 0xff3a22 });
  const sw = new THREE.Group();
  sw.position.set(XS + 14, 0, ZM + 5);
  const metal = new THREE.MeshStandardMaterial({ color: 0x15191c, roughness: 0.6, metalness: 0.6 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, 4.2, 10), metal);
  post.position.y = 2.1;
  const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 0.7), metal);
  lantern.position.y = 4.5;
  const lens = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.5, 0.8), lampMat);
  lens.position.y = 4.5;
  const lampLight = new THREE.PointLight(0xff3a22, 120, 30, 1.8);
  lampLight.position.set(0, 4.6, 1.2);
  const lampGlow = glowSprite(0xff3a22, 5, 0.9);
  lampGlow.position.set(0, 4.5, 0);
  sw.add(post, lantern, lens, lampLight, lampGlow);
  scene.add(sw);

  const sema = new THREE.Group();
  sema.position.set(XS - 30, 0, ZM + 4.6);
  const sPost = new THREE.Mesh(new THREE.BoxGeometry(0.34, 9, 0.34), metal);
  sPost.position.y = 4.5;
  const armPivot = new THREE.Group();
  armPivot.position.set(0.25, 8, 0.25);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 0.1), new THREE.MeshStandardMaterial({ color: 0xb02a22, roughness: 0.5 }));
  arm.position.x = 1.4;
  armPivot.add(arm);
  sema.add(sPost, armPivot);
  scene.add(sema);

  const XH = XS + 105 + 70;
  const SPAN = 250;
  const boardsAnchor = [];
  [1, -1, 1, -1].forEach((side, k) => {
    const x = XH + 40 + 58 * k;
    const g = new THREE.Group();
    g.position.set(x, 0, side * 8.5);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 7, 8).translate(0, 3.5, 0), metal);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 4.2).translate(0, 6.6, 0), metal);
    const gl = glowSprite(0xffc27a, 3, 0.8);
    gl.position.set(0, 7.1, -side * 1.8);
    const lp = lightPool(8, 0xffa850, 0.3);
    lp.position.set(0, 0.05, -side * 1.8);
    g.add(pole, bar, gl, lp);
    scene.add(g);
    boardsAnchor.push(new THREE.Vector3(x, 6.4, side * 8.5));
  });

  const endX = XH + SPAN + 16;
  const stopG = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: 0x9a2a22, roughness: 0.6 });
  const cream = new THREE.MeshStandardMaterial({ color: 0xe8ecee, roughness: 0.7 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x1b1612, roughness: 1 });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 3.8), red);
  beam.position.set(0, 1.75, 0);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.32, 3.82), cream);
  stripe.position.set(0, 1.75, 0);
  [-1.5, 1.5].forEach((z) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.2, 0.6), woodMat); l.position.set(0.8, 1.1, z); stopG.add(l); });
  const eGlow = glowSprite(0xff3a22, 3.5, 0.9);
  eGlow.position.set(-0.6, 3.2, 0);
  const eLamp = new THREE.PointLight(0xff3a22, 100, 40, 1.7);
  eLamp.position.set(-1.5, 3.2, 0);
  stopG.add(beam, stripe, eGlow, eLamp);
  stopG.position.set(endX, 0.1, 0);
  scene.add(stopG);

  const motes = new Motes(scene);
  const dHold = dAtX(XH);
  const dFinal = dHold + SPAN;

  const boards = [...document.querySelectorAll('.board')];
  const hero = $('#svcHero'), end = $('#svcEnd'), cue = $('#svcCue');
  const bar2 = $('#progressBar');
  const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

  let cur = 0, target = 0, last = performance.now(), time = 0, firstDone = false;
  const readScroll = () => { target = clamp01(window.scrollY / maxScroll()); };
  window.addEventListener('scroll', readScroll, { passive: true });
  window.addEventListener('resize', () => stage.resize());
  readScroll(); cur = target;
  const pointer = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => { pointer.x = (e.clientX / innerWidth * 2 - 1); pointer.y = (e.clientY / innerHeight * 2 - 1); }, { passive: true });

  const wPos = new THREE.Vector3(), wDir = new THREE.Vector3(), aux = new THREE.Vector3();
  const P1 = new THREE.Vector3(), P2 = new THREE.Vector3(), T1 = new THREE.Vector3(), T2 = new THREE.Vector3();
  const proj = new THREE.Vector3();
  const easeOut = (x) => 1 - Math.pow(1 - x, 2);

  let lastDraw = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (lenis) lenis.raf(now);
    const idle = firstDone && Math.abs(target - cur) < 1e-4;
    if (idle && now - lastDraw < 30) return;
    lastDraw = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now; time += dt;
    cur = instant ? target : cur + (target - cur) * (1 - Math.exp(-dt * (lenis ? 14 : 6)));
    const p = cur;
    const W = window.innerWidth, H = window.innerHeight, aspect = W / H;

    const a1 = easeOut(clamp01(p / 0.3));
    const a2 = smooth(0.4, 0.92, p);
    const d = lerp(dSw - 18, dHold, a1) + (dFinal - dHold) * a2;
    path.at(d, wPos, wDir);
    path.place(coach.root, d);
    coach.setPhi(d);

    const passed = smooth(dSw - 70, dSw - 10, d);
    lampMat.color.setHex(passed > 0.5 ? 0x38ff8a : 0xff3a22);
    lampLight.color.setHex(passed > 0.5 ? 0x38ff8a : 0xff3a22);
    lampGlow.material.color.setHex(passed > 0.5 ? 0x38ff8a : 0xff3a22);
    armPivot.rotation.z = -passed * 0.75;

    stage.setMood(0.7 * smooth(0.3, 1, p));

    const mob = aspect < 0.8;
    const rear = mob ? 40 : 23;
    const follow1 = smooth(0.03, 0.2, p);
    T1.set(lerp(-72, wPos.x + 12, follow1), 1.4, lerp(-8, wPos.z - 1, follow1));
    P1.set(T1.x + 14, mob ? 30 : 15, T1.z + (mob ? 66 : 40));
    P2.set(wPos.x - rear, 5.2 + (mob ? 2 : 0), wPos.z + 2.5);
    T2.set(wPos.x + 40, 2.6, wPos.z - 0.2);
    const e = smooth(0.3, 0.42, p);
    camera.position.lerpVectors(P1, P2, e);
    aux.lerpVectors(T1, T2, e);
    const sway = instant ? 0 : 1;
    camera.position.x += pointer.x * 1.2 * sway;
    camera.position.y += -pointer.y * 0.6 * sway;
    camera.fov = lerp(38, 44, e);
    camera.lookAt(aux);
    camera.updateProjectionMatrix();
    stage.sky.position.copy(camera.position);
    hills.position.set(camera.position.x, 0, camera.position.z);
    motes.update(time, camera.position);

    hero.style.opacity = (1 - smooth(0.2, 0.32, p)).toFixed(3);
    hero.style.transform = `translateY(${-smooth(0.15, 0.32, p) * 30}px)`;
    hero.style.visibility = p > 0.34 ? 'hidden' : 'visible';
    cue.style.opacity = (1 - smooth(0.01, 0.04, p)).toFixed(3);
    const endOp = smooth(0.9, 0.97, p);
    end.style.opacity = endOp.toFixed(3);
    end.style.transform = `translateY(${(1 - endOp) * 30}px)`;
    end.style.visibility = endOp < 0.01 ? 'hidden' : 'visible';
    end.style.pointerEvents = endOp > 0.5 ? '' : 'none';
    bar2.style.height = `${(p * 100).toFixed(2)}%`;

    const mobile = W < 760;
    let bestK = -1, bestOp = 0;
    boards.forEach((b, k) => {
      proj.copy(boardsAnchor[k]);
      const dist = camera.position.distanceTo(proj);
      proj.project(camera);
      const behind = proj.z > 1;
      const op = behind ? 0 : smooth(150, 95, dist) * smooth(10, 20, dist);
      if (mobile) {
        const o = 1 - clamp01(Math.abs(boardsAnchor[k].x - camera.position.x - 85) / 45);
        if (o > bestOp) { bestOp = o; bestK = k; }
        return;
      }
      const sc = Math.min(1.15, Math.max(0.5, 62 / dist));
      const sx = (proj.x * 0.5 + 0.5) * W, sy = (-proj.y * 0.5 + 0.5) * H;
      b.style.opacity = op.toFixed(3);
      b.style.visibility = op < 0.01 ? 'hidden' : 'visible';
      b.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%, -50%) scale(${sc.toFixed(3)})`;
      b.style.zIndex = String(Math.round(1000 - dist));
    });
    if (mobile) {
      boards.forEach((b, k) => {
        const op = k === bestK ? Math.min(1, bestOp * 1.6) : 0;
        b.style.opacity = op.toFixed(3);
        b.style.visibility = op < 0.01 ? 'hidden' : 'visible';
        b.style.transform = 'translate(-50%, 0)';
      });
    }

    stage.render(idle);
    if (!firstDone) { firstDone = true; setTimeout(() => curtain.classList.add('is-clear'), 150); }
  }
  requestAnimationFrame(frame);
}
