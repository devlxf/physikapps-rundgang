// Zwei Fallröhren aus der Tür von Schrank A314-2 an der Vakuumpumpe (vakuum.js): In beiden stecken eine Metallscheibe, ein
// Stück Papier und eine Feder. Die Röhre mit der blauen Kappe lässt sich leer pumpen, in der anderen bleibt Luft.
// Der drehbare Halter am Stativ und die Sinkgeschwindigkeiten sind angenommen; der Luftwiderstand ist proportional zum Druck.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { kugel, ring, reihe, seiten, tief, quer } from './nachbau.js';

const { PI, sin, cos, min, max, abs } = Math, g0 = 9.81;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_fallwurf.mjs benutzt)
export const KOERPER = [['Metallscheibe', 14], ['Papier', 1.5], ['Feder', .75]], FALLWEG = 1;  // Sinkgeschwindigkeit bei Luftdruck in m/s
export function falle(q, druck, h) { const s = q.vt / Math.sqrt(max(druck, 1e-6)); q.v += g0 * (1 - (q.v / s) ** 2) * h; q.u = min(FALLWEG, q.u + q.v * h); q.t += h; } // druck: Bruchteil des Luftdrucks
export const dauer = (vt, druck, h = FALLWEG) => { const s = vt / Math.sqrt(druck); return s / g0 * Math.acosh(Math.exp(g0 * h / s / s)); };

// ---------------------------------------------------------------- Teile
neueMaterialien({ flaum: { color: '#fbfaf4', roughness: .95, side: THREE.DoubleSide }, papierrot: { color: '#e0453a', roughness: .8, side: THREE.DoubleSide } });
export const R = { x: .43, y: .7, z: .215, halb: .53, seit: .034 };      // Drehachse über der Tischfläche, halbe Röhrenlänge, Abstand von der Mitte
export function stativ(s, Y) { const { x, y, z } = R, w = z - .085; s.kasten('kunstschwarz', .2, .018, .13, x, Y + .009, w).zyl('chrom', .008, y + .1, x, Y + (y + .1) / 2, w, { n: 26 }).kasten('hammer', .034, .05, .034, x, Y + y, w).zyl('schwarz', .011, .022, x + .028, Y + y, w, { ...quer, n: 18 }).zyl('chrom', .007, .07, x, Y + y, z - .045, { ...tief, n: 22 }); }
export function gestell(s) { // dreht sich um z; blaue Kappe mit Glashahn links unten
  s.kasten('alu', .11, .024, .012, 0, 0, -.026).zyl('schwarz', .014, .01, 0, 0, -.017, { ...tief, n: 26 });
  for (const v of seiten) for (const y of [-.2, .2]) { s.kasten('alu', .012, .05, .01, 0, y - Math.sign(y) * .02, -.026); s.kasten('alu', .1, .012, .008, 0, y, -.026); ring(s, 'schwarz', .0178, .0024, v * R.seit, y, 0, PI / 2); s.kasten('schwarz', .01, .008, .012, v * R.seit, y, -.02); } s.kasten('alu', .012, .4, .008, 0, 0, -.027);
  s.kasten('tellerschwarz', .13, 2 * R.halb - .06, .003, 0, 0, -.035);                // dunkler Hintergrund
  for (const v of seiten) { const x = v * R.seit, m = v < 0 ? 'blau' : 'kork'; s.zyl('glas', .0165, 2 * R.halb, x, 0, 0, { n: 34, offen: true }); for (const o of seiten) { s.zyl(m, .0186, .03, x, o * (R.halb + .004), 0, { n: 30 }).zyl(m, .0154, .02, x, o * (R.halb - .016), 0, { n: 26 }); ring(s, 'glas', .0165, .0011, x, o * (R.halb - .012), 0, PI / 2); } }
  const x = -R.seit, y = -R.halb - .02; s.zyl('glas', .0045, .06, x, y - .028, 0, { n: 18 }).zyl('glas', .008, .02, x, y - .024, 0, { ...quer, n: 22 }).zyl('metall', .0042, .034, x, y - .024, 0, { ...quer, n: 16 });
}
export const hahn = s => s.kasten('blau', .004, .006, .026, 0, 0, 0).zyl('blau', .0052, .008, .003, 0, 0, { ...quer, n: 18 });
export const SPITZE = [R.x - R.seit, R.y - R.halb - .076, R.z];            // hier steckt der Schlauch
export const LANG = .062;                                                    // Länge der Feder
export const TEILE = [
  s => s.zyl('kupfer', .0078, .0022, 0, .0011, 0, { n: 34 }),
  s => { for (const [z, w] of [[-.0032, .5], [.0032, -.5]]) s.kasten('papierrot', .012, .0004, .0072, 0, .0016, z, w); },
  s => { const l = LANG; s.rohr('papier', [[0, 0, 0], [.0008, l * .4, 0], [.003, l, 0]], .0005, 5); for (const v of seiten) for (const i of reihe(26)) { const t = i / 25, y = .005 + t * (l - .006), b = .0088 * Math.sin(PI * (.16 + .8 * t)); s.kasten('flaum', b, .0024, .00025, .0008 + t * t * .002 + v * b / 2, y + b * .35, 0, 0, v * .25, v * .6); } },
];
export const VERSATZ = [[-.0066, .002], [.0055, .0066], [.004, -.0066]];
export const schlauchende = [[-.44, .0125, -.305], [-.305, .0125, -.257], [-.066, .0125, -.219], [.128, .0125, -.192], [.177, .0125, -.097], [.2, .0125, .03], [.3, .0125, .16], [SPITZE[0] - .035, .03, SPITZE[2]], [SPITZE[0] - .006, .05, SPITZE[2]], [SPITZE[0], .07, SPITZE[2]], [SPITZE[0], SPITZE[1] + .006, SPITZE[2]]];
export const schlauchlose = [[-.44, .0125, -.305], [-.305, .0125, -.257], [-.066, .0125, -.219], [.128, .0125, -.192], [.177, .0125, -.097], [.19, .0125, .03], [.215, .0125, .14], [.27, .0125, .23], [.35, .0125, .275]];
