import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// Very bright specular highlights can overflow the half-float buffer (Inf/NaN). The bloom blur then
// smears that pixel into large black rectangles. Clean the image before bloom sees it.
const SanitizeShader = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
  void main(){
    vec4 c = texture2D(tDiffuse, vUv);
    if (any(isnan(c)) || any(isinf(c)) || !(c.r + c.g + c.b < 1e6)) c = vec4(0.0, 0.0, 0.0, 1.0);
    gl_FragColor = vec4(clamp(c.rgb, 0.0, 32.0), clamp(c.a, 0.0, 1.0));
  }`
};

// Night sky: a real photographic horizon band (Poly Haven "Kloppenheim 02", CC0) stitched to a procedural upper sky.
// The band covers elevation -8..+26 deg and is log-encoded in a JPG (see AGENTS.md) so the moon and the dark field both survive.
const BAND = { e0: -8, e1: 26, moonU: 0.5989, moonEl: 17.05, A: 64, L: 14.6439125 };
const moonAz = Math.atan2(-0.84, -0.35);
export const MOON_DIR = new THREE.Vector3(Math.cos(moonAz) * Math.cos(BAND.moonEl * Math.PI / 180), Math.sin(BAND.moonEl * Math.PI / 180), Math.sin(moonAz) * Math.cos(BAND.moonEl * Math.PI / 180)).normalize();
export const FOG_COLOR = 0x1a1b16;

const skyVert = `
varying vec3 vDir;
void main(){
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}`;

const skyFrag = `
uniform sampler2D uBand; uniform float uBandOn; uniform float uUOff; uniform float uGain; uniform float uMood;
uniform float uE0; uniform float uE1; uniform float uA; uniform float uL;
varying vec3 vDir;
float hash3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
vec3 upper(float h){
  vec3 c25 = vec3(0.159, 0.190, 0.258), c45 = vec3(0.096, 0.121, 0.174), c60 = vec3(0.077, 0.099, 0.144), zen = vec3(0.050, 0.064, 0.100);
  vec3 c = mix(c25, c45, smoothstep(0.42, 0.71, h));
  c = mix(c, c60, smoothstep(0.71, 0.87, h));
  return mix(c, zen, smoothstep(0.87, 1.0, h));
}
void main(){
  vec3 d = normalize(vDir);
  float h = d.y;
  float el = degrees(asin(clamp(h, -1.0, 1.0)));
  vec3 col = upper(max(h, 0.42));
  // crisp procedural stars above the photo band
  vec3 sp = d * 260.0;
  vec3 ip = floor(sp);
  float star = step(0.9965, hash3(ip)) * (1.0 - smoothstep(0.0, 0.32, length(fract(sp) - 0.5)));
  col += vec3(0.8, 0.86, 1.0) * star * (0.35 + 0.65 * hash3(ip + 3.1)) * 1.6 * smoothstep(uE1 - 4.0, uE1 + 6.0, el);
  if (uBandOn > 0.5 && el < uE1) {
    float u = fract(atan(d.z, d.x) / 6.28318530718 + 0.5 + uUOff);
    float v = clamp((el - uE0) / (uE1 - uE0), 0.0, 1.0);
    vec3 t = texture2D(uBand, vec2(u, v)).rgb;
    vec3 band = (exp2(t * uL) - 1.0) / uA;
    float k = 1.0 - smoothstep(uE1 - 5.0, uE1, el);
    col = mix(col, band, k);
  } else if (uBandOn < 0.5) {
    col = mix(upper(0.42), vec3(0.077, 0.079, 0.049), (1.0 - smoothstep(-0.5, 1.0, el)));
  }
  if (el < uE0 + 1.0) col = mix(col, vec3(0.062, 0.0625, 0.036), (1.0 - smoothstep(uE0, uE0 + 1.0, el)));
  col *= uGain * mix(1.0, 0.75, uMood);
  gl_FragColor = vec4(col, 1.0);
}`;

function noiseCanvas(size, base, speck, count, alpha, blur = 0) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);
  if (blur) g.filter = `blur(${blur}px)`;
  for (let i = 0; i < count; i++) {
    g.fillStyle = speck[(Math.random() * speck.length) | 0];
    g.globalAlpha = Math.random() * alpha;
    const r = Math.random() * 7 + 2;
    g.fillRect(Math.random() * size, Math.random() * size, r, r);
  }
  g.globalAlpha = 1;
  return c;
}

export function canvasTex(canvas, { repeat, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(repeat[0], repeat[1]); }
  tex.anisotropy = 8;
  return tex;
}

export function makeMaterials() {
  const ballastTex = canvasTex(noiseCanvas(256, '#2a2d2e', ['#151819', '#3d4244', '#202425'], 900, 0.5, 1.5), { repeat: [1, 1] });
  const groundTex = canvasTex(noiseCanvas(512, '#1d1f17', ['#14160f', '#272a1d', '#1f2418', '#2a2a20'], 900, 0.45, 5), { repeat: [60, 60] });
  return {
    ballast: new THREE.MeshStandardMaterial({ map: ballastTex, roughness: 0.82, side: THREE.DoubleSide }),
    rail: new THREE.MeshStandardMaterial({ color: 0x59595a, roughness: 0.28, metalness: 0.9, side: THREE.DoubleSide }),
    sleeper: new THREE.MeshStandardMaterial({ color: 0x1e1a17, roughness: 0.9 }),
    ground: new THREE.MeshStandardMaterial({ map: groundTex, color: 0x9a9a90, roughness: 0.95, metalness: 0, envMapIntensity: 0.15 })
  };
}

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  const prMax = Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1 : 1.25);
  let pr = prMax;
  renderer.setPixelRatio(pr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.4, 1800);
  scene.fog = new THREE.FogExp2(FOG_COLOR, 0.0046);

  const uMoonAz = Math.atan2(MOON_DIR.z, MOON_DIR.x) / (Math.PI * 2) + 0.5;
  const uniforms = {
    uBand: { value: null }, uBandOn: { value: 0 }, uUOff: { value: BAND.moonU - uMoonAz }, uGain: { value: 0.16 }, uMood: { value: 0 },
    uE0: { value: BAND.e0 }, uE1: { value: BAND.e1 }, uA: { value: BAND.A }, uL: { value: BAND.L }
  };
  const skyMat = new THREE.ShaderMaterial({ uniforms, vertexShader: skyVert, fragmentShader: skyFrag, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), skyMat);
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  scene.add(sky);

  const hemi = new THREE.HemisphereLight(0x6f86a6, 0x0d0e0a, 0.7);
  const moon = new THREE.DirectionalLight(0xc4d2e6, 1.25);
  moon.position.copy(MOON_DIR).multiplyScalar(100);
  const key = new THREE.DirectionalLight(0xffc48a, 0.9);
  key.position.set(40, 30, 60);
  scene.add(hemi, moon, key);

  const pm = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ uniforms, vertexShader: skyVert, fragmentShader: skyFrag, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false })));
  const bakeEnv = () => { const old = scene.environment; scene.environment = pm.fromScene(envScene).texture; if (old) old.dispose(); };
  bakeEnv();
  const big = renderer.capabilities.maxTextureSize >= 8192 && window.innerWidth >= 900;
  new THREE.TextureLoader().load(new URL(`../assets/sky/night_band_${big ? '8k' : '4k'}.jpg`, import.meta.url).href, (tex) => {
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    uniforms.uBand.value = tex;
    uniforms.uBandOn.value = 1;
    bakeEnv();
  });
  scene.environmentIntensity = 1.4;

  const size = new THREE.Vector2(window.innerWidth, window.innerHeight);
  const rt = new THREE.WebGLRenderTarget(size.x * pr, size.y * pr, { type: THREE.HalfFloatType, samples: 2 });
  const composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(pr);
  composer.setSize(size.x, size.y);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new ShaderPass(SanitizeShader));
  const bloom = new UnrealBloomPass(size.clone(), 0.36, 0.5, 0.82);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  function setMood(v) {
    uniforms.uMood.value = v;
    moon.intensity = 1.6 - v * 0.45;
    hemi.intensity = 0.85 - v * 0.2;
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setPixelRatio(pr);
    composer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    return { w, h };
  }
  resize();

    // Adaptive quality: if frames are consistently slow, lower the render resolution (and raise it back when there is headroom).
  let lastT = 0, slow = 0, fast = 0;
  function render(throttled = false) {
    const now = performance.now();
    const ft = lastT ? now - lastT : 16;
    lastT = now;
    if (!throttled && ft < 100) {
      if (ft > 24) { slow++; fast = 0; } else if (ft < 15) { fast++; slow = Math.max(0, slow - 1); } else slow = Math.max(0, slow - 1);
      if (slow > 45 && pr > 0.75) { pr = Math.max(0.75, pr - 0.25); slow = 0; resize(); }
      // never step back up: switching resolution back and forth makes the glow visibly pulse
    }
    composer.render();
  }

  return { renderer, scene, camera, sky, composer, bloom, setMood, resize, render, lights: { hemi, moon, key } };
}

export function addGround(scene, mats) {
  const g = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), mats.ground);
  g.rotation.x = -Math.PI / 2;
  scene.add(g);
  return g;
}

export function addHills(scene) {
  // The distant hills and town lights now come from the photographic sky band; keep an empty group for callers.
  const group = new THREE.Group();
  scene.add(group);
  return group;
}

export function addTrees(scene, { x0, x1, zMin = 14, zMax = 90, count = 120, avoid = () => false }) {
  const geo = new THREE.ConeGeometry(1, 1, 7);
  geo.translate(0, 0.5, 0);
  const mat = new THREE.MeshStandardMaterial({ color: 0x0b1410, roughness: 1, flatShading: true });
  const cones = new THREE.InstancedMesh(geo, mat, count * 3);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  let n = 0;
  for (let i = 0; i < count; i++) {
    const x = x0 + rnd() * (x1 - x0);
    const side = rnd() > 0.5 ? 1 : -1;
    const z = side * (zMin + Math.pow(rnd(), 1.5) * (zMax - zMin));
    if (avoid(x, z)) continue;
    const h = 7 + rnd() * 11;
    const w = h * (0.26 + rnd() * 0.08);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6.28);
    [[0.0, 0.62, 1], [0.28, 0.5, 0.74], [0.55, 0.4, 0.5]].forEach(([y, hh, ww]) => {
      m.compose(p.set(x, h * y, z), q, s.set(w * ww, h * hh, w * ww));
      cones.setMatrixAt(n++, m);
    });
  }
  cones.count = n;
  scene.add(cones);
}

export function addPoles(scene, { x0, x1, z = -7, step = 45 }) {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x120e0b, roughness: 1 });
  const wires = [];
  const xs = [];
  for (let x = x0; x <= x1; x += step) xs.push(x);
  const pole = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.2, 10, 8).translate(0, 5, 0), woodMat, xs.length);
  const arm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 0.18, 3.0).translate(0, 9.2, 0), woodMat, xs.length);
  const m = new THREE.Matrix4();
  xs.forEach((x, i) => { m.makeTranslation(x, 0, z); pole.setMatrixAt(i, m); arm.setMatrixAt(i, m); });
  group.add(pole, arm);
  [-1.2, -0.4, 0.4, 1.2].forEach((o) => {
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i], b = xs[i + 1];
      let prev = null;
      for (let k = 0; k <= 10; k++) {
        const f = k / 10, x = a + (b - a) * f, y = 9.2 - Math.sin(f * Math.PI) * 1.1;
        const pt = [x, y, z + o];
        if (prev) wires.push(...prev, ...pt);
        prev = pt;
      }
    }
  });
  const wg = new THREE.BufferGeometry();
  wg.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3));
  group.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x05080a })));
  scene.add(group);
  return group;
}

function radialTexture(stops) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 1, 64, 64, 63);
  stops.forEach(([o, col]) => grd.addColorStop(o, col));
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return canvasTex(c);
}

let glowTex, poolTex;
export function glowSprite(color, scale, opacity = 1) {
  glowTex ||= radialTexture([[0, 'rgba(255,255,255,1)'], [0.18, 'rgba(255,255,255,0.55)'], [0.5, 'rgba(255,255,255,0.12)'], [1, 'rgba(255,255,255,0)']]);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity, fog: false }));
  s.scale.set(scale, scale, 1);
  return s;
}

export function lightPool(radius, color, opacity = 0.5) {
  poolTex ||= radialTexture([[0, 'rgba(255,255,255,0.85)'], [0.45, 'rgba(255,255,255,0.3)'], [1, 'rgba(255,255,255,0)']]);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), new THREE.MeshBasicMaterial({ map: poolTex, color, blending: THREE.AdditiveBlending, transparent: true, opacity, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.04;
  return m;
}

export function addLamps(scene, { x0, x1, z, step = 48, side = 1 }) {
  // Slim graphite street lamp: plinth, tapered pole, curved arm and a flat LED head with a warm lens.
  const group = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x252a2e, roughness: 0.42, metalness: 0.75, envMapIntensity: 0.8 });
  const lensMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd6a0).multiplyScalar(2.2), side: THREE.DoubleSide });
  const H = 8.2, reach = 2.3 * -side;
  const plinth = new THREE.CylinderGeometry(0.2, 0.26, 0.7, 16).translate(0, 0.35, 0);
  const collar = new THREE.CylinderGeometry(0.15, 0.2, 0.12, 16).translate(0, 0.76, 0);
  const pole = new THREE.CylinderGeometry(0.065, 0.12, H - 0.8, 16).translate(0, 0.8 + (H - 0.8) / 2, 0);
  const curve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(0, H - 0.05, 0), new THREE.Vector3(0, H + 0.55, 0),
    new THREE.Vector3(0, H + 0.62, reach * 0.45), new THREE.Vector3(0, H + 0.5, reach * 0.9)
  );
  const arm = new THREE.TubeGeometry(curve, 24, 0.045, 10, false);
  const headGeo = new THREE.CapsuleGeometry(0.17, 0.85, 6, 16);
  headGeo.rotateX(Math.PI / 2);
  headGeo.scale(0.95, 0.4, 1);
  headGeo.rotateX(-Math.sign(reach) * 0.08);
  headGeo.translate(0, H + 0.48, reach * 1.15);
  const lensGeo = new THREE.CircleGeometry(0.5, 32);
  lensGeo.rotateX(Math.PI / 2);
  lensGeo.scale(0.26, 1, 0.7);
  lensGeo.translate(0, H + 0.41, reach * 1.17);
  for (let x = x0; x <= x1; x += step) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    [plinth, collar, pole, arm, headGeo].forEach((geo) => g.add(new THREE.Mesh(geo, metal)));
    g.add(new THREE.Mesh(lensGeo, lensMat));
    const glow = glowSprite(0xffd2a0, 1.5, 0.6);
    glow.position.set(0, H + 0.32, reach * 1.17);
    const halo = glowSprite(0xffc890, 6, 0.07);
    halo.position.copy(glow.position);
    const pool = lightPool(7.5, 0xffc27a, 0.24);
    pool.position.set(0, 0.05, reach * 1.17);
    const cone = makeBeam(H, 4.2, 0xffd0a0, 0.016, true);
    cone.position.set(0, H + 0.38, reach * 1.17);
    g.add(glow, halo, pool, cone);
    group.add(g);
  }
  scene.add(group);
  return group;
}

const beamVert = `
varying vec3 vN; varying vec3 vV; varying float vH;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  vH = uv.y;
  gl_Position = projectionMatrix * mv;
}`;
const beamFrag = `
uniform vec3 uColor; uniform float uOpacity;
varying vec3 vN; varying vec3 vV; varying float vH;
void main(){
  float f = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
  float a = f * pow(vH, 1.4) * uOpacity;
  gl_FragColor = vec4(uColor * a, a);
}`;

export function makeBeam(length, radius, color, opacity, down = false) {
  const geo = new THREE.ConeGeometry(radius, length, 28, 1, true);
  geo.translate(0, -length / 2, 0);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity } },
    vertexShader: beamVert, fragmentShader: beamFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false
  });
  const m = new THREE.Mesh(geo, mat);
  if (!down) m.rotation.z = Math.PI / 2;
  m.renderOrder = 4;
  return m;
}

export class Motes {
  constructor(scene, count = 360, box = 70) {
    this.box = box;
    this.pos = new Float32Array(count * 3);
    this.seed = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) this.seed[i] = Math.random();
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.points = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xbfd6e8, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    this.points.frustumCulled = false;
    scene.add(this.points);
  }

  update(time, cam) {
    const b = this.box, n = this.pos.length / 3;
    for (let i = 0; i < n; i++) {
      const sx = this.seed[i * 3], sy = this.seed[i * 3 + 1], sz = this.seed[i * 3 + 2];
      const wrap = (v) => ((v % 1) + 1) % 1;
      this.pos[i * 3] = cam.x + (wrap(sx + time * 0.004 * (0.4 + sy)) - 0.5) * b * 2;
      this.pos[i * 3 + 1] = 0.5 + wrap(sy + time * 0.006 * (0.3 + sz)) * 20;
      this.pos[i * 3 + 2] = cam.z + (wrap(sz + time * 0.003 * (0.3 + sx)) - 0.5) * b * 2;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
  }
}

const smokeVert = `
attribute float aSize; attribute float aAlpha; attribute vec3 aColor; attribute float aRot;
uniform float uScale; uniform float uMaxPx;
varying float vAlpha; varying vec3 vColor; varying float vRot; varying float vDepth;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float ps = aSize * uScale / max(-mv.z, 0.1);
  gl_PointSize = min(ps, uMaxPx);
  vec2 ndc = gl_Position.xy / max(gl_Position.w, 0.001);
  float edge = max(abs(ndc.x), abs(ndc.y));
  float k = (1.0 - smoothstep(uMaxPx * 0.55, uMaxPx, ps)) * smoothstep(2.0, 6.0, -mv.z) * (1.0 - smoothstep(0.8, 1.0, edge));
  vAlpha = aAlpha * k; vColor = aColor; vRot = aRot; vDepth = -mv.z;
}`;

const smokeFrag = `
uniform vec3 uFogColor; uniform float uFogDensity;
varying float vAlpha; varying vec3 vColor; varying float vRot; varying float vDepth;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), f.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), f.x), f.y); }
void main(){
  vec2 uv = gl_PointCoord - 0.5;
  float cs = cos(vRot), sn = sin(vRot);
  vec2 r = vec2(uv.x * cs - uv.y * sn, uv.x * sn + uv.y * cs);
  float d = length(uv) * 2.0;
  float n = noise(r * 5.0 + vRot * 3.0) * 0.6 + noise(r * 11.0) * 0.4;
  float a = (1.0 - smoothstep(0.2, 1.0, d + (n - 0.5) * 0.6)) * vAlpha;
  if (a < 0.003) discard;
  float f = 1.0 - exp(-vDepth * vDepth * uFogDensity * uFogDensity);
  vec3 col = mix(vColor * (0.8 + n * 0.4), uFogColor, f);
  gl_FragColor = vec4(col, a);
}`;

export class Smoke {
  constructor(scene, stage, max = 900) {
    this.max = max;
    this.next = 0;
    this.stage = stage;
    this.pos = new Float32Array(max * 3);
    this.vel = new Float32Array(max * 3);
    this.col = new Float32Array(max * 3);
    this.size = new Float32Array(max);
    this.alpha = new Float32Array(max);
    this.rot = new Float32Array(max);
    this.age = new Float32Array(max).fill(1e9);
    this.life = new Float32Array(max).fill(1);
    this.s0 = new Float32Array(max);
    this.s1 = new Float32Array(max);
    this.peak = new Float32Array(max);
    this.tone = new Float32Array(max);
    this.spin = new Float32Array(max);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('aColor', new THREE.BufferAttribute(this.col, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1));
    g.setAttribute('aRot', new THREE.BufferAttribute(this.rot, 1));
    this.uniforms = { uMaxPx: { value: 256 }, uScale: { value: 600 }, uFogColor: { value: scene.fog.color }, uFogDensity: { value: scene.fog.density } };
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: smokeVert, fragmentShader: smokeFrag, transparent: true, depthWrite: false }));
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
    scene.add(this.points);
    this.dark = new THREE.Color(0x07090b);
    this.mid = new THREE.Color(0x1d262c);
    this.light = new THREE.Color(0x4b5a66);
    this.white = new THREE.Color(0x9fb3c2);
    this._c = new THREE.Color();
  }

  emit(x, y, z, vx, vy, vz, { life = 5, s0 = 0.6, s1 = 5, peak = 0.7, tone = 0 } = {}) {
    const i = this.next;
    this.next = (this.next + 1) % this.max;
    const j = i * 3;
    this.pos[j] = x; this.pos[j + 1] = y; this.pos[j + 2] = z;
    this.vel[j] = vx; this.vel[j + 1] = vy; this.vel[j + 2] = vz;
    this.age[i] = 0; this.life[i] = life; this.s0[i] = s0; this.s1[i] = s1; this.peak[i] = peak; this.tone[i] = tone;
    this.rot[i] = Math.random() * 6.28; this.spin[i] = (Math.random() - 0.5) * 0.5;
  }

  update(dt, wind, h, fovRad) {
    const prr = this.stage.renderer.getPixelRatio();
    this.uniforms.uScale.value = h * prr / (2 * Math.tan(fovRad / 2));
    if (!this.hwMax) { const gl = this.stage.renderer.getContext(); this.hwMax = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1] || 64; }
    this.uniforms.uMaxPx.value = Math.min(this.hwMax, h * prr * 0.35);
    this.uniforms.uFogDensity.value = this.stage.scene.fog.density;
    const c = this._c;
    for (let i = 0; i < this.max; i++) {
      const a = this.age[i];
      if (a > this.life[i]) { this.alpha[i] = 0; continue; }
      const na = a + dt;
      this.age[i] = na;
      const f = na / this.life[i];
      const j = i * 3;
      const drag = Math.exp(-dt * 0.5);
      this.vel[j] = this.vel[j] * drag + wind.x * dt * 0.9;
      this.vel[j + 1] = this.vel[j + 1] * drag + (0.4 - f * 0.3) * dt;
      this.vel[j + 2] = this.vel[j + 2] * drag + wind.z * dt * 0.9;
      this.pos[j] += this.vel[j] * dt;
      this.pos[j + 1] += this.vel[j + 1] * dt;
      this.pos[j + 2] += this.vel[j + 2] * dt;
      const e = 1 - Math.pow(1 - f, 2);
      this.size[i] = this.s0[i] + (this.s1[i] - this.s0[i]) * e;
      this.alpha[i] = this.peak[i] * Math.min(1, f * 10) * Math.pow(1 - f, 1.5);
      this.rot[i] += this.spin[i] * dt;
      if (this.tone[i] > 0.5) c.copy(this.white).lerp(this.light, f);
      else c.copy(this.dark).lerp(this.mid, Math.min(1, f * 1.8)).lerp(this.light, Math.max(0, f - 0.5));
      this.col[j] = c.r; this.col[j + 1] = c.g; this.col[j + 2] = c.b;
    }
    const g = this.points.geometry;
    ['position', 'aColor', 'aSize', 'aAlpha', 'aRot'].forEach((k) => { g.attributes[k].needsUpdate = true; });
  }
}

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
