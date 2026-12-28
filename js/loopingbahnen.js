// Zwei Loopingbahnen aus Metall oben auf den Schränken von A316 (Foto des Schranks in A314 und Herstellerbild): in der Mitte die
// dunkle Bahn mit zwei Rampen auf dem grauen Brett, links daneben die verchromte mit einer steilen Rampe auf dem Holzsockel.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { kugel, tief, seiten, reihe } from './nachbau.js';
import { freistehend } from './freistehend.js';

const { PI, sin, cos, hypot } = Math;
neueMaterialien({ bahnstahl: { color: '#343a40', roughness: .38, metalness: .55, side: THREE.DoubleSide }, brettgrau: { color: '#9a9da3', roughness: .62 }, sockelbraun: { color: '#3b2219', roughness: .4 } });
// Metallband entlang der Punkte [x, y, z]: b quer zur Bahn, d dick; quer verschiebt es zur Seite, hoch von der Lauffläche weg
function band(s, m, P, b, d, quer = 0, hoch = 0) {
  const p = [], ix = []; P.forEach(([x, y, z], i) => { const A = P[Math.max(0, i - 1)], B = P[Math.min(P.length - 1, i + 1)], l = hypot(B[0] - A[0], B[1] - A[1]) || 1, n = [-(B[1] - A[1]) / l, (B[0] - A[0]) / l]; for (const [q, h] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.push(x + n[0] * (hoch + h * d / 2), y + n[1] * (hoch + h * d / 2), z + quer + q * b / 2); });
  for (let i = 0; i < P.length - 1; i++) for (const k of reihe(4)) { const a = 4 * i + k, c = 4 * i + (k + 1) % 4; ix.push(a, c, a + 4, c, c + 4, a + 4); } const e = 4 * (P.length - 1); ix.push(0, 2, 1, 0, 3, 2, e, e + 1, e + 2, e, e + 2, e + 3);
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g = g.toNonIndexed(); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); s.dazu(m, g);
}
// Punktfolge: gerade Rampe unter dem Winkel a, Looping mit Radius R um (0, y + R), Auslauf unter dem Winkel e; w: Versatz zur Seite nach einer Runde
function bahn({ y, R, a, l, e, aus, w }) {
  const P = [], von = -a, bis = 2 * PI + e, n = 96, k0 = [R * sin(von), y + R - R * cos(von)], k1 = [R * sin(bis), y + R - R * cos(bis)]; for (const i of reihe(9)) { const q = l * (1 - i / 8); P.push([k0[0] - q * cos(a), k0[1] + q * sin(a), -w / 2]); }
  for (let i = 1; i <= n; i++) { const t = von + (bis - von) * i / n; P.push([R * sin(t), y + R - R * cos(t), -w / 2 + w * Math.min(1, Math.max(0, t / (2 * PI)))]); } for (const i of reihe(8)) { const q = aus * (i + 1) / 8; P.push([k1[0] + q * cos(e), k1[1] + q * sin(e), w / 2]); } return P;
}
// Maße der beiden Bahnen; loopingversuch.js rechnet damit. X: Mitte des Loopings, brett: Breite, Tiefe und Oberkante des Bretts, anschlag: Gummi vor dem Ende
export const BAHNEN = [{ y: .05, R: .092, a: .56, l: .48, e: .66, aus: .42, w: .042, X: 0, brett: { b: .76, t: .25, y: .024 } }, { y: .068, R: .124, a: 1.05, l: .47, e: 0, aus: .25, w: .03, X: -.05, brett: { b: .52, t: .1, y: .048 }, anschlag: .022 }];
export function zweirampen(s) {
  const B = .76, T = .25, y = .05, P = bahn(BAHNEN[0]); s.kasten('brettgrau', B, .008, T, 0, .02, 0); for (const v of seiten) s.kasten('brettgrau', B, .022, .006, 0, .012, v * (T / 2 - .003)).kasten('brettgrau', .006, .022, T, v * (B / 2 - .003), .012, 0);
  for (const v of seiten) band(s, 'bahnstahl', P, .0075, .0035, v * .0105); for (let i = 3; i < P.length; i += 9) { const [x, Y, z] = P[i], [X, Z] = P[i - 1], w = Math.atan2(Y - Z, x - X); s.kasten('bahnstahl', .006, .003, .028, x + sin(w) * .003, Y - cos(w) * .003, z, 0, 0, w); }
  const auf = (i, m) => { const [x, Y, z] = P[i]; s.kasten(m, .012, Y - .026, .004, x, (Y + .022) / 2, z).zyl('metall', .003, .034, x, Y - .008, z, { ...tief, n: 10 }).kasten(m, .012, .003, .03, x, .0255, z + .012); }; auf(3, 'alublank'); auf(P.length - 3, 'alublank'); s.zyl('metall', .0035, y - .02, 0, .02 + (y - .02) / 2, .02, { n: 12 });
  s.kasten('papier', .04, .05, .03, .27, .049, .03).kasten('schwarz', .022, .02, .07, .345, .034, .02);
}
export function einerampe(s, kugeln = true) {
  const B = .52, T = .1, y = .068, P = bahn(BAHNEN[1]), X = .05; s.kasten('sockelbraun', B, .034, T, 0, .031, 0).kasten('schwarz', B - .004, .003, T - .004, 0, .0125, 0); for (const v of seiten) for (const w of seiten) s.zyl('schwarz', .009, .014, v * (B / 2 - .025), .007, w * (T / 2 - .018), { r2: .011, n: 18 });
  const Q = P.map(([x, Y, z]) => [x - X, Y, z]); band(s, 'chrom', Q, .022, .002); for (const v of seiten) band(s, 'chrom', Q, .0022, .008, v * .0105, .004); s.zyl('metall', .003, .022, -X, .058, .015, { n: 12 }).zyl('schwarz', .0105, .016, Q.at(-1)[0] - .012, y + .012, .015, { n: 22 }).zyl('metall', .003, .022, Q.at(-1)[0] - .012, .058, .015, { n: 12 });
  if (kugeln) kugel(s, 'chrom', .0095, .14, .0576, -.03, 26); if (kugeln) kugel(s, 'chrom', .0095, .17, .0576, -.026, 26);
}
MODELLE.loopingzwei = { baue: s => zweirampen(s), schatten: [.4] };
MODELLE.loopingeins = { baue: s => einerampe(s), schatten: [.4] };
export function richteLoopingbahnenEin(app) {
  freistehend(app, { modell: 'loopingzwei', name: 'Loopingbahn aus Metall mit zwei Rampen', raum: 'A316', ort: [4.22, 2.056, 24.2], w: PI, u: ['loopingbahn'], reichweite: 3.4 });
  freistehend(app, { modell: 'loopingeins', name: 'Loopingbahn mit einer Rampe und zwei Kugeln', raum: 'A316', ort: [5.24, 2.056, 24.18], w: PI, u: ['loopingbahn'], reichweite: 3.4 });
}
