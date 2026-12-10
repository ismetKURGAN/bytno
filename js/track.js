import * as THREE from 'three';

export const RAIL_TOP = 0.51;

export class Track {
  constructor(points) {
    this.points = points;
    this.len = [0];
    for (let i = 1; i < points.length; i++) this.len.push(this.len[i - 1] + points[i].distanceTo(points[i - 1]));
    this.total = this.len[this.len.length - 1];
  }

  static fromFn(fn, s0, s1, step = 1) {
    const pts = [];
    for (let s = s0; s <= s1 + 1e-6; s += step) pts.push(fn(s));
    return new Track(pts);
  }

  locate(d) {
    const { len, points } = this;
    if (d <= 0) return { i: 0, f: 0, ext: d };
    if (d >= this.total) return { i: points.length - 2, f: 1, ext: d - this.total };
    let lo = 0, hi = len.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (len[mid] <= d) lo = mid; else hi = mid;
    }
    return { i: lo, f: (d - len[lo]) / (len[lo + 1] - len[lo]), ext: 0 };
  }

  at(d, pos = new THREE.Vector3(), dir = new THREE.Vector3()) {
    const { i, f, ext } = this.locate(d);
    const a = this.points[i], b = this.points[i + 1];
    dir.subVectors(b, a).normalize();
    pos.lerpVectors(a, b, f);
    if (ext) pos.addScaledVector(dir, ext);
    return { pos, dir };
  }

  heading(dir) { return Math.atan2(-dir.z, dir.x); }

  place(obj, d) {
    const { pos, dir } = this.at(d, this._p ??= new THREE.Vector3(), this._d ??= new THREE.Vector3());
    obj.position.copy(pos);
    obj.rotation.set(0, this.heading(dir), 0);
    return obj;
  }
}

export function sweep(track, d0, d1, step, profile, { closed = false, lateral = 0, y = 0 } = {}) {
  const pos = [], uvs = [];
  const p = new THREE.Vector3(), t = new THREE.Vector3();
  const rings = [], ringD = [];
  for (let d = d0; d <= d1 + 1e-6; d += step) {
    track.at(d, p, t);
    const nx = -t.z, nz = t.x;
    rings.push(profile.map(([l, h]) => [p.x + nx * (l + lateral), p.y + h + y, p.z + nz * (l + lateral)]));
    ringD.push(d);
  }
  const n = profile.length;
  const edges = closed ? n : n - 1;
  for (let r = 0; r < rings.length - 1; r++) {
    for (let e = 0; e < edges; e++) {
      const a = rings[r][e], b = rings[r][(e + 1) % n], c = rings[r + 1][(e + 1) % n], d = rings[r + 1][e];
      pos.push(...a, ...b, ...c, ...a, ...c, ...d);
      const v0 = ringD[r] / 4, v1 = ringD[r + 1] / 4, ua = profile[e][0] / 4, ub = profile[(e + 1) % n][0] / 4;
      uvs.push(ua, v0, ub, v0, ub, v1, ua, v0, ub, v1, ua, v1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.computeVertexNormals();
  return g;
}

const rect = (cx, cy, w, h) => [[cx - w / 2, cy - h / 2], [cx - w / 2, cy + h / 2], [cx + w / 2, cy + h / 2], [cx + w / 2, cy - h / 2]];

export function buildTrack(track, d0, d1, mats) {
  const group = new THREE.Group();
  const gauge = 0.7175;
  const ballastProfile = [[-2.5, -0.02], [-1.6, 0.24], [1.6, 0.24], [2.5, -0.02]];
  group.add(new THREE.Mesh(sweep(track, d0, d1, 2, ballastProfile), mats.ballast));

  const railParts = [rect(0, 0.485, 0.075, 0.045), rect(0, 0.42, 0.024, 0.095), rect(0, 0.3625, 0.15, 0.028)];
  [-gauge, gauge].forEach((lat) => {
    railParts.forEach((prof) => {
      group.add(new THREE.Mesh(sweep(track, d0, d1, 1.5, prof, { closed: true, lateral: lat }), mats.rail));
    });
  });

  const step = 0.65;
  const count = Math.floor((d1 - d0) / step);
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.2, 2.6), mats.sleeper, count);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), d = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < count; i++) {
    track.at(d0 + i * step, p, d);
    q.setFromAxisAngle(up, track.heading(d));
    p.y += 0.25;
    m.compose(p, q, s);
    sleepers.setMatrixAt(i, m);
  }
  group.add(sleepers);
  return group;
}
