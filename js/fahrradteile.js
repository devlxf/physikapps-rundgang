// Bauteile für das Fahrrad auf der Rolle (fahrrad.js). Das Rad fährt nach +x, die Kettenseite zeigt nach +z zum Betrachter.
// Alle Maße in m. Der Ursprung liegt in der Mitte des Tretlagers, y zeigt nach oben.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { seiten, reihe, tief, kugel } from './nachbau.js';
import { stirnrad } from './zahnrad.js';
import { RADIUS, KURBEL, ritzelradius } from './fahrradphysik.js';

const { PI, sin, cos, atan2, hypot } = Math, TAU = 2 * PI, V = (...a) => new THREE.Vector3(...a);
neueMaterialien({
  radreifen: { color: '#15171a', roughness: .92 }, radalu: { color: '#c9ced2', metalness: .75, roughness: .32 }, radstahl: { color: '#8d959b', metalness: .8, roughness: .36 }, radlack: { color: '#3E57A3', roughness: .3, metalness: .15 }, radleder: { color: '#20211f', roughness: .7 },
  radlicht: { color: '#f4f7ff', emissive: '#fff3cf', emissiveIntensity: .12, roughness: .2 }, radrueck: { color: '#b3132b', emissive: '#ff2030', emissiveIntensity: .08, roughness: .3 }, radkupfer: { color: '#b8672c', metalness: .6, roughness: .4 },
});
export const HINTEN = [-.44, .07], VORN = [.6, .07], LAUFKETTE = .046;
// Stab zwischen zwei Punkten, am Ende r2 dick
export const stab = (s, mat, a, b, r, r2 = r, n = 14) => { const A = V(...a), d = V(...b).sub(A), l = d.length(), g = new THREE.CylinderGeometry(r2, r, l, n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())), m = A.addScaledVector(d, l / 2); return s.dazu(mat, g, m.x, m.y, m.z); };

export function rahmen(s) {
  const so = [-.147, .482, 0], so2 = [-.19, .622, 0], ko = [.382, .592, 0], ku = [.435, .43, 0], [hx, hy] = HINTEN, [vx, vy] = VORN, l = 'radlack';
  s.zyl(l, .021, .07, 0, 0, 0, { ...tief, n: 30 }); stab(s, l, [0, 0, 0], so, .0155, .0155, 22); stab(s, l, [-.14, .462, 0], [.391, .565, 0], .0145, .0145, 22); stab(s, l, [0, 0, 0], [.428, .452, 0], .0175, .0175, 22); stab(s, l, ku, ko, .0195, .0195, 26);
  for (const v of seiten) { stab(s, l, [-.02, 0, v * .03], [hx, hy, v * .062], .0095, .0075); stab(s, l, [-.145, .47, v * .018], [hx, hy, v * .062], .0075, .0065); s.zyl('radstahl', .013, .006, hx, hy, v * .066, { ...tief, n: 22 }).zyl('radstahl', .01, .02, hx, hy, v * .078, { ...tief, n: 6 }); }
  stab(s, 'radalu', so, so2, .0125, .0125, 22); s.zyl('radstahl', .019, .016, -.149, .487, 0, { rz: .296, n: 26 });
  // Sattel
  s.dazu('radleder', new THREE.SphereGeometry(1, 34, 20).scale(.105, .026, .078), -.235, .637, 0).dazu('radleder', new THREE.SphereGeometry(1, 30, 18).scale(.13, .021, .024), -.14, .638, 0); for (const v of seiten) stab(s, 'radstahl', [-.27, .622, v * .02], [-.1, .622, v * .014], .0035);
  // Gabel, Steuersatz, Vorbau und Lenker
  stab(s, 'radstahl', ku, [.429, .449, 0], .023, .023, 26); stab(s, 'radstahl', [.387, .577, 0], [.379, .601, 0], .023, .023, 26); s.kasten(l, .035, .03, .12, .441, .412, 0, 0, 0, .31); for (const v of seiten) { stab(s, l, [.442, .41, v * .052], [.56, .135, v * .056], .0125, .009); stab(s, l, [.56, .135, v * .056], [vx, vy, v * .057], .009, .0075); s.zyl('radstahl', .01, .02, vx, vy, v * .07, { ...tief, n: 6 }); }
  stab(s, 'radalu', [.38, .6, 0], [.345, .71, 0], .0125, .0125, 22); stab(s, 'radalu', [.345, .705, 0], [.43, .745, 0], .0135, .0135, 22); s.zyl('radalu', .0175, .04, .432, .746, 0, { ...tief, n: 26 });
  s.rohr('radalu', [[.375, .765, -.29], [.395, .765, -.2], [.432, .746, -.06], [.432, .746, .06], [.395, .765, .2], [.375, .765, .29]], .0112, 16); for (const v of seiten) { stab(s, 'radreifen', [.375, .765, v * .3], [.391, .765, v * .195], .0165, .0155, 22); stab(s, 'radstahl', [.402, .76, v * .18], [.44, .735, v * .25], .004); stab(s, 'radstahl', [.44, .735, v * .25], [.435, .735, v * .285], .004); }
  stab(s, 'radstahl', [-.372, .438, .016], [-.212, .38, .03], .005); // Halter des Dynamos
  // Bremsen und Schutzbleche
  for (const [x, y, w, r] of [[hx, hy, 1.06, .31], [vx, vy, 1.89, .31]]) for (const v of seiten) s.kasten('radstahl', .045, .012, .012, x + r * cos(w), y + r * sin(w), v * .021, 0, 0, w + PI / 2).kasten('radreifen', .05, .01, .009, x + r * cos(w), y + r * sin(w), v * .0135, 0, 0, w + PI / 2);
  const blech = (x, y, von, bis) => { const n = 30, r = .371; for (let i = 0; i < n; i++) { const w = von + (bis - von) * (i + .5) / n; s.kasten('radreifen', r * (bis - von) / n + .002, .003, .052, x + r * cos(w), y + r * sin(w), 0, 0, 0, w + PI / 2); } }; blech(hx, hy, 1.78, 3.3); blech(vx, vy, .95, 1.72); blech(vx, vy, 2.05, 3.5); for (const v of seiten) { stab(s, 'radstahl', [hx, hy, v * .07], [hx + .371 * cos(2.9), hy + .371 * sin(2.9), v * .026], .0022); stab(s, 'radstahl', [vx, vy, v * .066], [vx + .371 * cos(3.3), vy + .371 * sin(3.3), v * .026], .0022); }
}
export function laufrad(s, hinten) { // Ursprung in der Nabe
  const r = RADIUS; s.dazu('radreifen', new THREE.TorusGeometry(r - .0175, .0175, 18, 96)).dazu('radalu', new THREE.CylinderGeometry(r - .034, r - .034, .024, 96, 1, true).rotateX(PI / 2)).dazu('radalu', new THREE.TorusGeometry(r - .04, .0095, 12, 96)); s.zyl('radalu', .013, .07, 0, 0, 0, { ...tief, n: 26 }); for (const v of seiten) s.zyl('radalu', .024, .004, 0, 0, v * .029, { ...tief, n: 30 });
  for (const i of reihe(32)) { const w = i * TAU / 32, v = i % 2 ? 1 : -1, q = w + (i % 4 < 2 ? 1 : -1) * 1.1; stab(s, 'radstahl', [.022 * cos(q), .022 * sin(q), v * .029], [(r - .046) * cos(w), (r - .046) * sin(w), 0], .001, .001, 5); }
  if (hinten) s.zyl('vrot', .02, .004, 0, r - .024, .0165, { ...tief, n: 24 }).zyl('radstahl', .017, .03, 0, 0, .046, { ...tief, n: 26 });
}
// Zahnkranz für die Kette
export const kettenrad = (s, z, farbe, z0, arme) => { const r = ritzelradius(z); s.dazu(farbe, stirnrad(z, 2 * r / z, .0035, { bohrung: arme ? r * .72 : .012, speichen: 0 }), 0, 0, z0); if (arme) { for (const i of reihe(5)) { const w = i * TAU / 5 + .3; stab(s, 'radstahl', [0, 0, z0 - .001], [r * .8 * cos(w), r * .8 * sin(w), z0 - .001], .009, .006, 12); } s.zyl('radstahl', .022, .012, 0, 0, z0, { ...tief, n: 28 }); } };
// Kurbeln: bei Drehung 0 zeigt die rechte (zum Betrachter) nach oben
export function kurbeln(s) { s.zyl('radstahl', .0085, .15, 0, 0, 0, { ...tief, n: 18 }); for (const v of seiten) { s.zyl('radalu', .0165, .016, 0, 0, v * .072, { ...tief, n: 26 }); stab(s, 'radalu', [0, 0, v * .074], [0, v * KURBEL, v * .078], .0115, .0095, 18); s.zyl('radalu', .0135, .014, 0, v * KURBEL, v * .078, { ...tief, n: 24 }).zyl('radstahl', .0055, .1, 0, v * KURBEL, v * .132, { ...tief, n: 14 }); } s.zyl('vrot', .008, .003, 0, KURBEL, .0868, { ...tief, n: 20 }); }
export const pedal = s => { s.kasten('radreifen', .085, .02, .088, 0, 0, 0); for (const v of seiten) s.kasten('vgelb', .03, .012, .0015, v * .022, 0, .0446); };
// Ständer: Die Hinterachse ist eingespannt, beide Räder stehen auf Rollen, die ein Riemen verbindet. B: Höhe der Platte
export const ROLLE = .03;
export function staender(s, B) {
  const [hx, hy] = HINTEN, [vx, vy] = VORN, Y = hy - RADIUS - ROLLE; for (const v of seiten) { for (const w of seiten) stab(s, 'vgrau', [hx, hy, v * .1], [hx + w * .2, B + .012, v * .27], .012); stab(s, 'vgrau', [hx - .22, B + .012, v * .27], [hx + .22, B + .012, v * .27], .013); stab(s, 'vgrau', [hx, hy, v * .086], [hx, hy, v * .118], .019, .019, 24); s.kasten('vgrau', .035, Y - B + .012, .012, hx, (Y + B + .012) / 2, v * .08).kasten('vgrau', .035, Y - B + .012, .012, vx, (Y + B + .012) / 2, v * .08); }
  for (const w of seiten) stab(s, 'vgrau', [hx + w * .2, B + .012, -.27], [hx + w * .2, B + .012, .27], .011); for (const v of seiten) stab(s, 'radreifen', [hx, Y + v * .0195, -.066], [vx, Y + v * .0195, -.066], .0035, .0035, 8);
}
export const rolle = (s, schwer) => { s.zyl('vhell', ROLLE, .12, 0, 0, 0, { ...tief, n: 40 }).zyl('radstahl', .006, .18, 0, 0, 0, { ...tief, n: 14 }).zyl('radreifen', .021, .008, 0, 0, -.066, { ...tief, n: 30 }); s.kasten('vrot', .006, .0015, .1, 0, ROLLE, 0); if (schwer) s.zyl('radstahl', .046, .03, 0, 0, .104, { ...tief, n: 44 }).zyl('vrot', .006, .002, .032, 0, .12, { ...tief, n: 18 }); };
// Seitenläufer-Dynamo, die Achse zeigt längs y von der Radmitte weg, das Reibrad unten
export const DYNAMO = { w: 1.4, r: .33 };
export const dynamo = s => { s.zyl('radalu', .018, .062, 0, .05, 0, { n: 34 }).zyl('radalu', .014, .01, 0, .085, 0, { r2: .008, n: 30 }).zyl('radstahl', .008, .014, 0, .014, 0, { n: 20 }).kasten('radstahl', .012, .03, .03, -.018, .05, -.012); };
export const reibrad = s => { s.zyl('radstahl', .0115, .016, 0, 0, 0, { n: 30 }); for (const i of reihe(12)) s.kasten('radreifen', .0016, .015, .0016, .0114 * cos(i * TAU / 12), 0, .0114 * sin(i * TAU / 12)); };
export const LAMPE = [.5, .5], RUECK = [-.812, .1];
export const scheinwerfer = s => { const [x, y] = LAMPE; s.dazu('radreifen', new THREE.CylinderGeometry(.036, .016, .055, 34).rotateZ(-PI / 2), x, y, 0).dazu('radalu', new THREE.TorusGeometry(.035, .003, 10, 40).rotateY(PI / 2), x + .027, y, 0).dazu('radlicht', new THREE.SphereGeometry(.034, 30, 14, 0, TAU, 0, PI / 2).scale(1, .35, 1).rotateZ(-PI / 2), x + .026, y, 0); stab(s, 'radstahl', [x - .02, y, 0], [.42, .5, 0], .006); };
export const ruecklicht = s => { const [x, y] = RUECK; s.kasten('radreifen', .018, .05, .05, x + .004, y, 0).dazu('radrueck', new THREE.SphereGeometry(.024, 26, 14).scale(.45, 1, 1), x - .006, y, 0); };
// Schnittmodell eines Dynamos: Ursprung in der Achse des Magneten
export function schnitt(s) {
  for (const v of seiten) { s.kasten('radstahl', .03, .25, .045, v * .115, .065, 0).dazu('radstahl', new THREE.CylinderGeometry(.099, .099, .045, 20, 1, false, v > 0 ? PI / 2 - .55 : 3 * PI / 2 - .55, 1.1).rotateX(PI / 2), 0, 0, 0); }
  s.kasten('radstahl', .26, .035, .045, 0, .1875, 0); for (const i of reihe(15)) s.dazu('radkupfer', new THREE.TorusGeometry(.036, .0042, 10, 32).rotateY(PI / 2), (i - 7) * .0085, .1875, 0);
  s.rohr('vrot', [[-.06, .222, .02], [-.07, .26, .02], [-.04, .285, .02]], .003, 8).rohr('vblau', [[.06, .222, .02], [.07, .26, .02], [.04, .285, .02]], .003, 8).zyl('radreifen', .026, .02, 0, .285, .01, { n: 26 });
}
export const magnet = s => { for (const [m, a] of [['vrot', -PI / 2], ['vgruen', PI / 2]]) s.dazu(m, new THREE.CylinderGeometry(.071, .071, .05, 30, 1, false, a, PI).rotateX(PI / 2), 0, 0, 0); s.kasten('weiss', .004, .144, .051, 0, 0, 0).zyl('chrom', .009, .1, 0, 0, 0, { ...tief, n: 20 }); };
