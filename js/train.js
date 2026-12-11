import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { canvasTex, makeBeam, glowSprite } from './world.js';
import { RAIL_TOP } from './track.js';

const LABEL = '"Barlow Condensed", "Arial Narrow", sans-serif';
export const LOCO_LEN = 21.47;
export const COACH_LEN = 21.1;
export const COUPLE_GAP = -0.1;

export function loadFonts() {
  const loads = [
    document.fonts.load('700 80px "Barlow Condensed"', 'BYTNOĞÜŞİÇÖ'),
    document.fonts.load('600 40px "Barlow Condensed"', 'ĞÜŞİÇÖ'),
    document.fonts.load('400 20px "Barlow"', 'ĞÜŞİÇÖ')
  ];
  return Promise.race([Promise.all(loads), new Promise((r) => setTimeout(r, 2500))]);
}

// Logo (same paths as the <symbol id="logo"> in the HTML pages, 48x48 box)
const LOGO_PATHS = ['M13 36.6V7h13l6 6v3l-5 5h-2.6', 'M27 21l8 8v5l-7 7H17.4'];
export function drawLogo(g, x, y, size, color) {
  const k = size / 48;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.strokeStyle = color;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.lineWidth = 5;
  LOGO_PATHS.forEach((d) => g.stroke(new Path2D(d)));
  g.lineWidth = 2.8;
  [[20, 21], [13, 41]].forEach(([cx, cy]) => { g.beginPath(); g.arc(cx, cy, 4, 0, Math.PI * 2); g.stroke(); });
  g.restore();
}

// Replace the "1Z51" headcode on the cab front with a lit Bytno panel.
function addHeadcodeLogo(root, model) {
  let node = null;
  model.traverse((o) => { if (!node && /IZ51/i.test(o.name)) node = o; });
  if (!node) return;
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(node);
  node.visible = false;
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const w = size.z * 1.12, h = Math.max(size.y * 1.25, w * 0.24);
  const cw = 1024, ch = Math.round(cw * h / w);
  const c = document.createElement('canvas');
  c.width = cw; c.height = ch;
  const g = c.getContext('2d');
  g.fillStyle = '#050608';
  g.fillRect(0, 0, cw, ch);
  // The cab's headcode frame hides the panel edges: keep the content inside the central ~80%.
  const draw = (k) => {
    const m = ch * 0.9 * k, gap = ch * 0.2 * k, spacing = ch * 0.07 * k;
    g.font = `700 ${Math.round(ch * 0.7 * k)}px ${LABEL}`;
    const tw = [...'BYTNO'].reduce((acc, l) => acc + g.measureText(l).width + spacing, -spacing);
    return { m, gap, spacing, tw, total: m + gap + tw };
  };
  let k = 1, L = draw(k);
  if (L.total > cw * 0.8) { k = (cw * 0.8) / L.total; L = draw(k); }
  g.textBaseline = 'middle';
  let x = (cw - L.total) / 2;
  drawLogo(g, x, (ch - L.m) / 2, L.m, '#f0c063');
  x += L.m + L.gap;
  g.fillStyle = '#f6ecd8';
  for (const l of 'BYTNO') { g.fillText(l, x, ch / 2 + ch * 0.03 * k); x += g.measureText(l).width + L.spacing; }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const mat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.5, 1.5, 1.5), toneMapped: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  panel.rotation.y = Math.PI / 2;
  panel.position.set(box.max.x + 0.012, center.y, center.z);
  root.add(panel);
}

export async function loadDeltic(url) {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(url);
  const model = gltf.scene;
  model.rotation.y = -Math.PI / 2;
  model.position.y = RAIL_TOP - 0.059;
  model.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach((m) => {
      if (m.map) m.map.anisotropy = 8;
      if (m.name === 'Emergency_White') { m.emissive = new THREE.Color(0xfff2d0); m.emissiveIntensity = 1.5; }
      if (m.name === 'Red_Glass') { m.emissive = new THREE.Color(0xff1a10); m.emissiveIntensity = 2.2; }
      if (m.name === 'Glass') { m.roughness = 0.08; m.metalness = 0.6; m.envMapIntensity = 1.6; }
    });
  });
  const root = new THREE.Group();
  root.add(model);
  addHeadcodeLogo(root, model);

  const spots = [];
  [-0.78, 0.78].forEach((z) => {
    const s = new THREE.SpotLight(0xffe6bd, 500, 140, 0.3, 0.7, 1.6);
    s.position.set(LOCO_LEN / 2 - 0.3, 1.3, z);
    const t = new THREE.Object3D();
    t.position.set(LOCO_LEN / 2 + 60, 0.2, z * 0.4);
    root.add(s, t);
    s.target = t;
    spots.push(s);
  });
  const beams = new THREE.Group();
  [-0.78, 0.78].forEach((z) => {
    const b = makeBeam(70, 11, 0xffe0b0, 0.1);
    b.position.set(LOCO_LEN / 2 - 0.2, 1.3, z);
    beams.add(b);
    const g = glowSprite(0xffe6c0, 0.9, 0.5);
    g.position.set(LOCO_LEN / 2 + 0.1, 1.3, z);
    beams.add(g);
  });
  root.add(beams);

  const exhaust = [-3.2, 3.2].map((x) => {
    const o = new THREE.Object3D();
    o.position.set(x, 4.35, 0);
    root.add(o);
    return o;
  });
  return { root, spots, beams, exhaust, length: LOCO_LEN };
}

function coachTextures(name, no) {
  const W = 3072, H = 408, ppm = W / 20;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const a = mk(), e = mk();
  const g = a.getContext('2d'), ge = e.getContext('2d');
  ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
  const X = (m) => m * ppm, Y = (m) => m * (H / 2.65);

  g.fillStyle = '#aeb6ba'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#16395f'; g.fillRect(0, Y(1.3), W, H - Y(1.3));
  g.fillStyle = '#e9edf0'; g.fillRect(0, Y(1.27), W, Y(0.035));
  g.fillStyle = '#ffb15a'; g.fillRect(0, Y(1.33), W, Y(0.03));
  g.fillStyle = '#0d1f33'; g.fillRect(0, Y(2.56), W, H - Y(2.56));
  for (let i = 0; i < 2400; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.07})`; g.fillRect(Math.random() * W, Math.random() * H, 2, 3 + Math.random() * 10); }
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(Math.random() * W, Y(1.4) + Math.random() * Y(1.1), 20 + Math.random() * 80, 1); }

  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  const win = (xm, wm, y0 = 0.3, hm = 0.78) => {
    g.fillStyle = '#1b2227'; rr(g, X(xm) - 5, Y(y0) - 5, X(wm) + 10, Y(hm) + 10, 14); g.fill();
    g.fillStyle = '#0a0f13'; rr(g, X(xm), Y(y0), X(wm), Y(hm), 10); g.fill();
    const gr = ge.createLinearGradient(0, Y(y0), 0, Y(y0 + hm));
    gr.addColorStop(0, '#ffe2b0'); gr.addColorStop(1, '#ff9d4a');
    ge.fillStyle = gr; rr(ge, X(xm) + 3, Y(y0) + 3, X(wm) - 6, Y(hm) - 6, 8); ge.fill();
  };
  for (let i = 0; i < 9; i++) win(2.15 + i * 1.74, 1.3);
  [[0.45, 1.1], [18.45, 1.1]].forEach(([x, w]) => {
    g.fillStyle = '#0f2744'; g.fillRect(X(x), Y(0.18), X(w), Y(2.3));
    g.fillStyle = '#e9edf0'; g.fillRect(X(x), Y(0.18), 3, Y(2.3)); g.fillRect(X(x + w) - 3, Y(0.18), 3, Y(2.3));
    win(x + 0.2, w - 0.4, 0.34, 0.9);
    g.fillStyle = '#cfd6da'; g.fillRect(X(x + w - 0.22), Y(1.4), X(0.06), Y(0.3));
  });

  g.fillStyle = '#f4f7f8';
  g.font = `700 ${Math.round(Y(0.82))}px ${LABEL}`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if ('letterSpacing' in g) g.letterSpacing = `${Math.round(Y(0.05))}px`;
  let size = Math.round(Y(0.82));
  while (g.measureText(name).width > X(11.5) && size > 40) { size -= 4; g.font = `700 ${size}px ${LABEL}`; }
  g.fillText(name, X(10), Y(1.92));
  ge.font = g.font; ge.textAlign = 'center'; ge.textBaseline = 'middle';
  if ('letterSpacing' in ge) ge.letterSpacing = g.letterSpacing;
  ge.fillStyle = '#c4ced6'; ge.fillText(name, X(10), Y(1.92));
  g.font = `600 ${Math.round(Y(0.22))}px ${LABEL}`;
  if ('letterSpacing' in g) g.letterSpacing = `${Math.round(Y(0.04))}px`;
  g.fillStyle = '#ffb15a';
  g.textAlign = 'left';
  g.fillText(`BYTNO  /  ${no}`, X(2.3), Y(1.55));
  g.textAlign = 'right';
  g.fillStyle = '#9fb7cc';
  g.fillText('BYTNO.COM', X(17.7), Y(2.33));

  const map = canvasTex(a);
  const emissiveMap = canvasTex(e);
  map.anisotropy = 8;
  return { map, emissiveMap, canvases: { a, e } };
}

export function buildCoach(service, index) {
  const root = new THREE.Group();
  const no = String(index + 1).padStart(2, '0');
  const tex = coachTextures(service.tr.name.toUpperCase(), no);
  const sideMat = new THREE.MeshStandardMaterial({ map: tex.map, emissiveMap: tex.emissiveMap, emissive: 0xffffff, emissiveIntensity: 1.35, roughness: 0.48, metalness: 0.2 });
  const body = new THREE.MeshStandardMaterial({ color: 0x14304d, roughness: 0.5, metalness: 0.25 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x4a5258, roughness: 0.6, metalness: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x0a0c0e, roughness: 0.75, metalness: 0.3 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x6d7378, roughness: 0.35, metalness: 0.85 });
  const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); root.add(m); return m; };

  // Body sits 4 cm behind the printed side panels: if the faces were (nearly) coplanar they z-fight and flicker dark at a distance.
  add(new THREE.BoxGeometry(20, 2.65, 2.62), body, 0, 2.675, 0);
  [1, -1].forEach((s) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(20, 2.65), sideMat);
    p.position.set(0, 2.675, s * 1.3515);
    if (s < 0) p.rotation.y = Math.PI;
    root.add(p);
  });

  const shape = new THREE.Shape();
  shape.moveTo(-1.35, 0);
  shape.quadraticCurveTo(-1.28, 0.45, 0, 0.5);
  shape.quadraticCurveTo(1.28, 0.45, 1.35, 0);
  shape.lineTo(-1.35, 0);
  const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: 20, bevelEnabled: false });
  roofGeo.translate(0, 0, -10);
  roofGeo.rotateY(Math.PI / 2);
  add(roofGeo, roofMat, 0, 4.0, 0);
  [-6, -2, 2, 6].forEach((x) => add(new THREE.BoxGeometry(0.9, 0.12, 0.5), dark, x, 4.53, 0));
  add(new THREE.BoxGeometry(18.4, 0.05, 0.06), steel, 0, 4.52, 0);

  add(new THREE.BoxGeometry(18.8, 0.34, 2.3), dark, 0, 1.18, 0);
  [-3.5, 3.5].forEach((x) => add(new THREE.CylinderGeometry(0.28, 0.28, 2.0, 14).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), dark, x, 0.95, 0));

  [-1, 1].forEach((e) => {
    add(new THREE.BoxGeometry(0.42, 2.45, 2.0), dark, e * 10.2, 2.55, 0);
    add(new THREE.BoxGeometry(0.1, 0.16, 2.4), steel, e * 10.0, 1.55, 0);
    [-0.9, 0.9].forEach((z) => {
      add(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 10).rotateZ(Math.PI / 2), steel, e * 10.25, 1.55, z);
      add(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 16).rotateZ(Math.PI / 2), steel, e * 10.52, 1.55, z);
    });
    add(new THREE.BoxGeometry(0.9, 0.1, 0.14), dark, e * 10.2, 1.3, 0);
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.1, 12), new THREE.MeshBasicMaterial({ color: e > 0 ? 0xff2a1a : 0xff2a1a }));
    lamp.position.set(e * 10.42, 1.9, 0.55);
    lamp.rotation.y = e > 0 ? Math.PI / 2 : -Math.PI / 2;
    root.add(lamp);
    [-0.55, 0.55].forEach((z) => { const g = glowSprite(0xff2a18, 0.7, 0.8); g.position.set(e * 10.5, 1.9, z); root.add(g); });
  });

  const wheels = [];
  const wGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.14, 28).rotateX(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.05, 28).rotateX(Math.PI / 2);
  const wMat = new THREE.MeshStandardMaterial({ color: 0x1a1d20, roughness: 0.45, metalness: 0.85 });
  [-7.2, 7.2].forEach((bx) => {
    add(new THREE.BoxGeometry(3.0, 0.22, 0.2), dark, bx, 0.78, 0.98);
    add(new THREE.BoxGeometry(3.0, 0.22, 0.2), dark, bx, 0.78, -0.98);
    add(new THREE.BoxGeometry(0.3, 0.3, 2.0), dark, bx, 0.8, 0);
    [-1.1, 1.1].forEach((ax) => [-0.7175, 0.7175].forEach((z) => {
      const piv = new THREE.Group();
      piv.position.set(bx + ax, RAIL_TOP + 0.46 - 0.04, z);
      piv.add(new THREE.Mesh(wGeo, wMat));
      const rim = new THREE.Mesh(rimGeo, wMat);
      rim.position.z = z > 0 ? -0.06 : 0.06;
      piv.add(rim);
      piv.add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.09, 0.16), steel));
      root.add(piv);
      wheels.push(piv);
    }));
    [-1.1, 1.1].forEach((ax) => add(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8).rotateX(Math.PI / 2), steel, bx + ax, RAIL_TOP + 0.42, 0));
  });

  const hit = new THREE.Mesh(new THREE.BoxGeometry(21, 4.3, 3), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = 2.6;
  hit.userData.slug = service.slug;
  root.add(hit);

  function setLang(lang) {
    const d = service[lang];
    const t = coachTextures(d.name.toUpperCase(), no);
    sideMat.map.dispose();
    sideMat.emissiveMap.dispose();
    sideMat.map = t.map;
    sideMat.emissiveMap = t.emissiveMap;
    sideMat.needsUpdate = true;
  }
  function setPhi(dist) { wheels.forEach((w) => { w.rotation.z = -dist / 0.46; }); }

  return { root, hit, setLang, setPhi, length: COACH_LEN, index, service };
}
