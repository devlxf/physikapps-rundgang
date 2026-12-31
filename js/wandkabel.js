// Leitungen an den Wänden von A315: die Netzkabel und Steckdosenleisten neben der Tür zu A314 (Foto 121406) und die beiden
// Blechleisten hinten am Fenster mit Messleitungen, grünem Kabelring und Kleiderbügel (Foto 120602). Alles sind Körper, jede
// Leitung lässt sich einzeln abnehmen. x läuft an der Wand entlang, +z zeigt in den Raum, y = 0 ist der Haken.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { tief, seiten } from './nachbau.js';
import { rundkasten } from './moebel.js';

const { PI, sin, cos } = Math, reihe = n => [...Array(n).keys()];
neueMaterialien({
  wkBlech: { color: '#8d9194', roughness: .42, metalness: .55 }, wkGummi: { color: '#17181a', roughness: .62 }, wkDose: { color: '#0b0b0c', roughness: .7 }, wkHaut: { color: '#d9d8d3', roughness: .55 },
  wkGruen: { color: '#1f6b62', roughness: .5 }, wkBuegel: { color: '#101113', roughness: .38 }, wkZettel: { color: '#f3f1ea', roughness: .8 },
});
// Enden einer Leitung, hängen von (x, y, z) nach unten
export function kabelende(s, m, art, x, y, z) {
  const f = m === 'schwarz' ? 'wkGummi' : m;
  if (art === 'leiste') { // Steckdosenleiste mit fünf Dosen und Schalter
    s.dazu(f, rundkasten(.052, .37, .04, .008), x, y - .185, z).zyl(f, .008, .03, x, y + .012, z, { n: 12 }).kasten('rot', .014, .02, .004, x, y - .03, z + .021);
    for (const i of reihe(5)) {
      const h = y - .08 - .058 * i; s.zyl('grau', .0212, .003, x, h, z + .0195, { ...tief, n: 26 }).zyl('wkDose', .0195, .0034, x, h, z + .0195, { ...tief, n: 26 });
      for (const v of seiten) s.zyl('grau', .0026, .0038, x + v * .0068, h + v * .0068, z + .0195, { ...tief, n: 8 }).kasten('chrom', .005, .003, .0045, x + v * .0125, h - v * .0125, z + .0195, 0, 0, -PI / 4);
    }
  } else if (art === 'tastkopf') s.zyl('wkGummi', .0085, .06, x, y - .03, z, { r2: .006 }).zyl('wkGummi', .016, .006, x, y - .062, z, { n: 20 }).zyl('rot', .0085, .11, x, y - .12, z, { r2: .0095, n: 18 }).zyl('rot', .003, .03, x, y - .19, z, { r2: .0085 }).zyl('metall', .001, .018, x, y - .212, z, { r2: .0016, n: 8 });
  else if (art === 'netz') { // Schutzkontaktstecker
    s.zyl(f, .0055, .022, x, y - .008, z, { r2: .004, n: 12 }).zyl(f, .0185, .026, x, y - .031, z, { r2: .0085, n: 22 }).zyl(f, .0185, .013, x, y - .05, z, { n: 22 });
    for (const v of seiten) s.zyl('chrom', .0024, .019, x + v * .0095, y - .066, z, { n: 9 }).kasten('chrom', .006, .014, .003, x, y - .05, z + v * .0172);
  } else if (art === 'geraet') s.zyl(f, .0055, .02, x, y - .008, z, { r2: .004, n: 12 }).dazu(f, rundkasten(.026, .036, .018, .004, 5), x, y - .034, z).kasten('wkDose', .021, .001, .013, x, y - .0523, z);
  else {
    const hv = art === 'hv'; s.zyl(m, hv ? .008 : .005, hv ? .075 : .03, x, y - (hv ? .0375 : .015), z).zyl('metall', .002, .017, x, y - (hv ? .083 : .038), z); if (hv) s.zyl('rot', .011, .008, x, y - .058, z);
  }
}
// Ein Strang von oben bis zur Tiefe l, weich gewellt. k macht jeden anders
const strang = (s, m, dick, x0, z0, l, k, breit = .012) => {
  const n = Math.max(5, Math.round(l / .085)), P = reihe(n + 1).map(i => { const t = i / n, w = Math.min(1, t * 3); return [x0 + w * breit * (sin(t * 5.2 + k) * .7 + .45 * sin(t * 12.7 + 2.3 * k)) - breit * .7 * sin(k) * (1 - w) * 0, -l * t, z0 + w * .004 * sin(t * 8 + 1.7 * k) - .012 * w]; });
  s.rohr(m, P, dick, 7); return P.at(-1);
};
// Netzkabel: über den Haken gelegt, zwei Stränge unterschiedlicher Länge. e wie in wand.js, oben: Abstand Haken zu Ursprung
export function haengekabel(s, e, oben, i) {
  const { m, dick, k } = e, f = m === 'schwarz' ? 'wkGummi' : m, a = k === 0 || k === 1 ? 'netz' : k === 'leiste' ? 'netz' : k, b = k === 0 ? 'geraet' : k === 1 ? 'netz' : k, B = s.basis.clone();
  s.basis.multiply(new THREE.Matrix4().makeTranslation(0, oben, 0));
  s.rohr(f, reihe(9).map(j => { const w = PI * j / 8; return [.0065 * cos(w), .006 * sin(w), .002]; }), dick, 7);
  for (const [v, l, ende] of [[1, -e.y0, a], [-1, -e.y1, b]]) { const [x, y, z] = strang(s, f, dick, v * .0065, .002, l, i * 1.9 + v); kabelende(s, m, ende, x, y, z); }
  if (i % 3 === 0 && (k === 0 || k === 'leiste')) s.dazu('wkZettel', new THREE.CylinderGeometry(dick * 1.35, dick * 1.35, .022, 12), .0065, e.y0 * .9, -.008).kasten('wkZettel', .014, .022, .0006, .014, e.y0 * .9, -.006); // Prüfaufkleber am Stecker
  s.basis = B;
}
// ---------------------------------------------------------------- Hinten am Fenster
const lappen = (s, x, y, hoch = .02) => s.kasten('wkBlech', .017, .0022, .04, x, y, .024).kasten('wkBlech', .017, hoch, .0022, x, y + hoch / 2, .045);
export function blechleisten(s, xb) { // s steht auf der Kabelleiste, xb ist die Mitte der Bügelleiste
  s.kasten('wkBlech', .55, .086, .0025, 0, -.041, .0015).kasten('wkBlech', .55, .0025, .02, 0, .002, .011); for (const x of [-.235, .21]) s.zyl('chrom', .004, .003, x, -.045, .0035, { ...tief, n: 14 });
  for (const i of reihe(17)) s.kasten('wkBlech', .02, .0022, .042, -.262 + i * .0327, .002, .037);
  s.kasten('wkBlech', .53, .07, .0025, xb, -.345, .0015); for (const i of reihe(11)) lappen(s, xb - .25 + i * .05, -.315); for (const v of seiten) s.zyl('chrom', .004, .003, xb + v * .21, -.35, .0035, { ...tief, n: 14 });
  // Schnurknäuel auf der Kabelleiste
  const X = -.146, Y = .03; s.dazu('wkBlech', new THREE.SphereGeometry(.031, 24, 16), X, Y, .035); for (const i of reihe(9)) s.dazu('wkHaut', new THREE.TorusGeometry(.0315, .0011, 5, 34), X, Y, .035, .4 + i * .09, i * .5, i * .35); s.rohr('wkHaut', [[X + .02, Y - .02, .058], [X + .035, -.02, .064], [X + .03, -.13, .05], [X + .034, -.24, .046]], .0009, 5);
  // Kleiderbügel aus Kunststoff mit drehbarem Metallhaken
  const x = xb - .1, y = -.36, z = .036, arm = v => reihe(9).map(i => { const t = i / 8; return [x + v * (.012 + .168 * t), y - .068 - .098 * t - .014 * sin(PI * t), z]; });
  s.rohr('chrom', reihe(12).map(i => { const w = -.5 + i / 11 * (PI + .5); return [x + .0165 * cos(w), y + .052 + .0165 * sin(w), z]; }).reverse().concat([[x + .004, y + .022, z], [x, y - .03, z]]).reverse(), .0019, 8);
  s.dazu('wkBuegel', rundkasten(.044, .05, .016, .006), x, y - .058, z); for (const v of seiten) {
    const P = arm(v); for (const [d, r] of [[0, .009], [-.012, .0085], [-.022, .0075]]) s.rohr('wkBuegel', P.map(([a, b, c], i) => [a, b + d * (1 - .2 * i / 8), c]), r, 10); s.dazu('wkBuegel', new THREE.SphereGeometry(.011, 16, 12), P[8][0], P[8][1] - .008, z);
    s.rohr('wkBuegel', [[x + v * .158, y - .166, z], [x + v * .156, y - .2, z], [x + v * .13, y - .213, z], [x, y - .209, z]], .0042, 8);
  }
}
// Messleitungen der Kabelleiste: oben der Stecker, daran ein einzelner Strang. art: Farbe, Länge, x, Ende
export const MESS = [
  ['wkGummi', 1.23, -.226, 'mess'], ...[[-.118, 1.29], [-.104, 1.2], [-.09, 1.54], [-.076, 1.32], [-.062, 1.12], [-.048, 1.42], [-.03, 1.16], [-.014, 1.36]].map(([x, l]) => ['wkGummi', l, x, 'mess']), ['grau', 1.22, .002, 'mess'], ['grau', 1.27, .02, 'mess'], ['wkGummi', 1.13, .056, 'buchse'],
  ...reihe(6).map(i => ['wkHaut', .49 + .012 * (i % 3), .092 + i * .0105, 'weiss']), ...reihe(5).map(i => ['wkHaut', .27 + .01 * (i % 3), .172 + i * .0125, 'weiss']),
];
const steckerchen = (s, m, art, x, y, z, v) => { // v = 1 steht nach oben, v = -1 hängt nach unten
  if (art === 'weiss') s.dazu('wkHaut', rundkasten(.011, .024, .009, .002, 5), x, y + v * .01, z, 0, 0, v * .3 * sin(x * 400)).kasten('grau', .007, .004, .006, x, y + v * .022, z);
  else if (art === 'buchse') s.dazu('wkGummi', rundkasten(.026, .034, .018, .004, 5), x, y + v * .017, z).zyl('chrom', .008, .012, x, y + v * .037, z, { n: 16 });
  else s.zyl(m, .0048, .03, x, y + v * .013, z, { n: 12 }).zyl('chrom', .002, .019, x, y + v * .036, z, { n: 10 }).zyl('rot', .0052, .004, x, y + v * .004, z, { n: 12 });
};
export function messleitung(s, [m, l, x0, art], oben, i) {
  const B = s.basis.clone(); s.basis.multiply(new THREE.Matrix4().makeTranslation(0, oben, 0)); const dick = art === 'weiss' ? .0016 : m === 'grau' ? .0017 : .0026;
  steckerchen(s, m, art, 0, .006, 0, 1); const [x, y, z] = strang(s, m, dick, 0, 0, l, i * 2.4 + 1, art === 'weiss' ? .006 : .02); steckerchen(s, m, art, x, y, z, -1); s.basis = B;
}
// Grünes Netzwerkkabel, zum Ring gelegt, daran zwei dünne schwarze Leitungen
export function kabelring(s, oben) {
  const B = s.basis.clone(); s.basis.multiply(new THREE.Matrix4().makeTranslation(0, oben, 0));
  s.rohr('wkGruen', reihe(4 * 22 + 1).map(i => { const w = PI / 2 + i / 22 * 2 * PI, n = Math.floor(i / 22), r = .108 + .006 * sin(n * 2.1); return [r * cos(w) + .008 * sin(n * 3), -r + r * 1.02 * sin(w) + .004 * n, .004 + .0028 * n]; }), .0026, 7);
  s.rohr('wkGruen', [[0, 0, .016], [-.05, -.02, .018], [-.09, -.075, .018], [-.128, -.13, .012]], .0026, 7).dazu('wkHaut', rundkasten(.012, .024, .009, .002, 5), -.135, -.143, .012, 0, 0, -.6);
  for (const [x, l, k] of [[-.02, .53, 1], [.075, .39, 2.6]]) { const [a, b, c] = strang(s, 'wkGummi', .0018, x, .014, l, k, .016); steckerchen(s, 'wkGummi', 'mess', a, b, c, -1); }
  s.basis = B;
}
