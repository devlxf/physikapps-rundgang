// Wasserstrahl als dünner Schlauch, dessen Punkte sich mit jedem Bild ändern (segnerrad.js, wasserrakete.js)
import * as THREE from 'three';
import { mat } from './material.js';

export class Strahl {
  constructor(k, g, raum, punkte = 16, ecken = 6, stoff = 'strahlwasser~') { // k: Körper des Lehrmittels, g: Gruppe, in deren Koordinaten die Punkte zählen
    Object.assign(this, { n: punkte, e: ecken }); const G = this.G = new THREE.BufferGeometry(), N = punkte * ecken, ix = []; for (const [a, m] of [['position', 3], ['normal', 3], ['uv', 2]]) G.setAttribute(a, new THREE.BufferAttribute(new Float32Array(N * m), m));
    for (let i = 0; i < punkte - 1; i++) for (let j = 0; j < ecken; j++) { const a = i * ecken + j, b = i * ecken + (j + 1) % ecken; ix.push(a, a + ecken, b, b, a + ecken, b + ecken); } G.setIndex(ix);
    const m = this.netz = new THREE.Mesh(G, mat(stoff, raum)); m.name = stoff.replace(/~$/, ''); m.frustumCulled = false; m.raycast = () => {}; m.renderOrder = 4; m.visible = false; g.add(m); k.userData.netze.push(m);
  }
  // liste: Punkte [x, y, z], genau so viele wie im Konstruktor; r(i): Radius am Punkt i
  lege(liste, r) {
    const P = this.G.attributes.position.array, Q = this.G.attributes.normal.array, d = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), oben = new THREE.Vector3(0, 1, 0), quer = new THREE.Vector3(1, 0, 0);
    for (let i = 0; i < this.n; i++) {
      const p = liste[i], a = liste[Math.max(0, i - 1)], b = liste[Math.min(this.n - 1, i + 1)]; d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (d.lengthSq() < 1e-14) d.set(0, 1, 0); d.normalize(); u.crossVectors(d, Math.abs(d.y) > .95 ? quer : oben).normalize(); v.crossVectors(d, u); const R = r(i);
      for (let j = 0; j < this.e; j++) { const w = j / this.e * 2 * Math.PI, c = Math.cos(w), s = Math.sin(w), o = (i * this.e + j) * 3; for (const [q, x] of [[0, 'x'], [1, 'y'], [2, 'z']]) { const n = c * u[x] + s * v[x]; P[o + q] = p[q] + R * n; Q[o + q] = n; } }
    }
    this.G.attributes.position.needsUpdate = this.G.attributes.normal.needsUpdate = true; this.netz.visible = true;
  }
  aus() { this.netz.visible = false; }
}
