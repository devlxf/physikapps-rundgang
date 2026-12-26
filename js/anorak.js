// Kleiderhaken an der Seitenwand des ersten Schranks in A315, daran zwei Jacken. Ursprung: Mitte der
// Hakenreihe an der Schrankwand, z zeigt in den Raum. Alles steht still und gehört zu den Möbeln.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { tief } from './nachbau.js';

const { PI, sin, cos, max } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z);
neueMaterialien({
  anorakblau: { color: '#1f3a5f', roughness: .72 }, anorakdunkel: { color: '#16283f', roughness: .8 }, anorakgrau: { color: '#6d7479', roughness: .78 }, anorakrot: { color: '#8e2a26', roughness: .72 }, anorakgruen: { color: '#46543a', roughness: .8 }, anorakgelb: { color: '#d2a12b', roughness: .7 }, anorakschwarz: { color: '#222428', roughness: .7 }, anoraktuerkis: { color: '#2c7f86', roughness: .72 }, reissverschluss: { color: '#aeb4b8', roughness: .35, metalness: .7 },
});
// stetiger Verlauf durch Stützstellen [[t, Wert], …]
const verlauf = l => t => { let i = 1; while (i < l.length - 1 && l[i][0] < t) i++; const [a, p] = l[i - 1], [b, q] = l[i], k = Math.min(1, max(0, (t - a) / (b - a))), e = k * k * (3 - 2 * k); return p + (q - p) * e; };
// Fläche aus Ringen: punkt(t, w) mit t von oben nach unten und w einmal herum
function huelle(punkt, n = 34, m = 44) {
  const p = [], uv = [], ix = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { p.push(...punkt(i / n, j / m * 2 * PI)); uv.push(j / m, i / n); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export function anorak(s, x, y, stoff, futter, k = 1, lang = .78) { // k: verschiebt die Falten, damit die Jacken nicht gleich aussehen
  const breit = verlauf([[0, .012], [.05, .045], [.16, .1], [.3, .118], [.7, .122], [1, .13]]), dick = verlauf([[0, .012], [.08, .035], [.2, .052], [.6, .05], [1, .056]]), falte = (t, w) => 1 + .1 * t * sin(6 * w + k * 3 + 1.5 * sin(3 * t + k)) + .05 * t * sin(11 * w - 2 * k) + .02 * sin(17 * t + 3 * w);
  const vorn = t => dick(t) * (1 + falte(t, 0)); s.dazu(stoff, huelle((t, w) => { const f = falte(t, w); return [breit(t) * sin(w) * f, -t * lang, max(.002, dick(t) * (1 + cos(w) * f))]; }), x, y, 0);
  s.dazu(futter, huelle((t, w) => [breit(1) * sin(w) * .97 * (1 - t), -lang + .001 + .02 * t, dick(1) * (1 + cos(w) * .97 * (1 - t))], 4, 30), x, y, 0);          // Futter am Saum
  for (const v of [-1, 1]) { // Ärmel hängen vor der Seite, unten ein Bündchen
    const c = new THREE.CatmullRomCurve3([V(v * .062, -.1, .05), V(v * .098, -.19, .075), V(v * (.112 + .006 * k), -.36, .09), V(v * .108, -.52, .1), V(v * (.1 - .01 * k), -.64, .098)]), r = verlauf([[0, .02], [.18, .042], [.6, .037], [1, .032]]);
    const arm = (von, bis, q) => huelle((t, w) => { const u = von + (bis - von) * t, m = c.getPoint(u), R = r(u) * q * (1 + .08 * sin(24 * u + 2 * w + k * v) + .05 * sin(3 * w + k)); return [m.x + R * cos(w), m.y, m.z + R * .82 * sin(w)]; }, 26, 22); s.dazu(stoff, arm(0, .95, 1), x, y, 0).dazu(futter, arm(.94, 1, .9), x, y, 0);
  }
  // Kapuze: fällt nach vorn über die Schultern
  s.dazu(stoff, huelle((t, w) => { const a = t * PI * .98, f = 1 + .06 * sin(5 * w + k) * sin(a); return [.078 * sin(a) * sin(w) * f, -.085 - .085 * (1 - cos(a)), .072 + .03 * sin(a) * cos(w) * f + .02 * sin(a)]; }, 18, 30), x, y, 0);
  s.rohr('reissverschluss', Array.from({ length: 10 }, (_, i) => { const t = .36 + i * .071; return [x, y - t * lang, vorn(t) + .0012]; }), .0032, 6);
  for (const v of [-1, 1]) s.rohr(futter, [[x + v * .045, y - .6 * lang, vorn(.6) - .001], [x + v * .058, y - .68 * lang, vorn(.68) - .003], [x + v * .066, y - .76 * lang, vorn(.76) - .008]], .0032, 6);
  s.rohr(futter, [[x - .012, y + .002, .012], [x, y + .012, .03], [x + .012, y + .002, .012]], .0022, 6);                                                             // Aufhänger
}
export function hakenleiste(s) {
  for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .08; s.zyl('chrom', .013, .004, x, 0, .002, { ...tief, n: 24 }).zyl('chrom', .0048, .045, x, .001, .024, { ...tief, n: 16 }).dazu('chrom', new THREE.SphereGeometry(.0105, 20, 14), x, .0015, .048); }
  anorak(s, -.12, .004, 'anorakblau', 'anorakdunkel', 1); anorak(s, .12, .004, 'anorakgrau', 'anorakrot', -1.4, .72);
}
