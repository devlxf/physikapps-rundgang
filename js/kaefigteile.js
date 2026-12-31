// Käfigläufer und schwarzer Hufeisenmagnet aus Schrank A313-4. Benutzt vom Schrank (magnetkerne.js) und vom Versuch (kaefiglaeufer.js)
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { seiten, reihe } from './nachbau.js';

const { PI, sin, cos } = Math;
export const KR = .025, KH = .062, STAEBE = 10;                                                         // Halbmesser und Höhe des Käfigs, Zahl der Stäbe
neueMaterialien({ klAlu: { color: '#c9ccce', roughness: .3, metalness: .75 }, klStab: { color: '#dfe2e3', roughness: .24, metalness: .8 }, klMagnet: { color: '#26282b', roughness: .55, metalness: .25 }, klFilz: { color: '#7d2f2b', roughness: .95 } });
export const band = (s, m, r, d, y, h) => s.dazu(m, new THREE.LatheGeometry([[r, 0], [r, h], [r - d, h], [r - d, 0], [r, 0]].map(p => new THREE.Vector2(...p)), 56), 0, y, 0);
// Käfig: zwei Aluminiumringe mit zehn Stäben, oben ein Steg mit der Lagerpfanne. Unterkante bei y = 0. offen: Stäbe durchgesägt
export function kaefig(s, offen = false, r = KR, h = KH) {
  for (const y of [0, h - .0065]) band(s, 'klAlu', r + .0016, .0042, y, .0065); band(s, 'klAlu', r - .0025, r - .0095, .0008, .0016);
  for (const i of reihe(STAEBE)) { const a = i * 2 * PI / STAEBE, x = r * cos(a) * .985, z = r * sin(a) * .985; if (offen) for (const [y, l] of [[h * .27, h * .4], [h * .76, h * .4]]) s.zyl('klStab', .0015, l, x, y, z, { n: 12 }); else s.zyl('klStab', .0015, h - .004, x, h / 2, z, { n: 12 }); }
  s.kasten('klAlu', 2 * r - .003, .0016, .006, 0, h - .004, 0).zyl('messing', .0035, .006, 0, h - .0052, 0, { n: 22 });
}
export const spitze = (s, h) => s.zyl('chrom', .0014, h - .004, 0, (h - .004) / 2, 0, { n: 12 }).zyl('chrom', .0014, .005, 0, h - .0025, 0, { r2: .0002, n: 12 });
MODELLE.mfKaefig = { baue: s => { s.zyl('klMagnet', .026, .006, 0, .003, 0, { n: 40 }); const alt = s.basis.clone(); spitze(s, KH + .003); s.basis.multiply(new THREE.Matrix4().makeTranslation(0, .0075, 0)); kaefig(s); s.basis.copy(alt); }, blick: 1.1, schatten: [.35] };
// Schwarzer Hufeisenmagnet, offen nach oben, Unterkante bei y = 0
export function schwarzmagnet(s, w = .06, h = .07, d = .013, t = .026) {
  const f = new THREE.Shape(), a = w / 2 + d, r = .016; f.moveTo(-a, h); f.lineTo(-a, r); f.quadraticCurveTo(-a, 0, -a + r, 0); f.lineTo(a - r, 0); f.quadraticCurveTo(a, 0, a, r); f.lineTo(a, h); f.lineTo(w / 2, h); f.lineTo(w / 2, d + .008); f.quadraticCurveTo(w / 2, d, w / 2 - .008, d); f.lineTo(-w / 2 + .008, d); f.quadraticCurveTo(-w / 2, d, -w / 2, d + .008); f.lineTo(-w / 2, h); f.closePath();
  s.dazu('klMagnet', new THREE.ExtrudeGeometry(f, { depth: t - .002, bevelEnabled: true, bevelSize: .001, bevelThickness: .001, bevelSegments: 2, curveSegments: 12 }).translate(0, 0, -t / 2 + .001), 0, 0, 0); for (const v of seiten) s.kasten(v > 0 ? 'gruen' : 'rot', .0006, .012, t * .8, v * (a + .0012), h - .012, 0).kasten('mfAlu', d * .96, .0008, t * .94, v * (w / 2 + d / 2), h + .001, 0);
}
