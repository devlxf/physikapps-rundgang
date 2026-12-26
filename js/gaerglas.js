// Der Gärballon in A313 nach den Nahaufnahmen: Glasballon kopfüber zwischen zwei Spanplatten, im Hals zwei Elektroden mit
// dünnem Heizdraht, durch den Schraubdeckel ein Steigrohr. Das Möbelstück zeichnet moebel.js, den Versuch gaerballon.js.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { ring, seiten } from './nachbau.js';

const { PI, sin, cos } = Math;
// Umriss des Ballons [Halbmesser, Höhe]; Rohr: Mitte, unteres Ende, oberes Ende
export const PROFIL = [[.029, .338], [.0295, .366], [.034, .386], [.056, .408], [.1, .432], [.15, .466], [.185, .515], [.205, .58], [.21, .66], [.198, .735], [.17, .8], [.13, .842], [.09, .863], [.06, .866], [.045, .858], [.0005, .85]];
export const ROHR = { r: .0052, unten: .07, oben: .335 }, KLEMMEN = { blau: [-.236, .473, -.03], rot: [-.236, .473, .035] };
const L = [[-.012, .335, .004], [-.022, .39, .006], [-.034, .43, .002], [-.031, .455, .0], [-.024, .49, .004]], R = [[.012, .335, -.004], [.02, .39, -.002], [.034, .425, .002], [.04, .46, .004], [.041, .495, .0]]; // die beiden Elektroden
export const DRAHT = Array.from({ length: 130 }, (_, i) => { const t = i / 129, h = sin(t * PI), w = t * 2 * PI * 8.5, k = .0105 * h * (1 + .35 * sin(t * 23)); return [L[4][0] + (R[4][0] - L[4][0]) * t ** 1.25 + k * cos(w), L[4][1] - .042 * h * (1 - .3 * t) + .004 * t + k * sin(w), .002 + .006 * h * sin(t * 17)]; }); // gekringelt hängt er dazwischen
// Rauminhalt aus dem Umriss, wenn man die Punkte gerade verbindet (die Rundung dazwischen fehlt)
export const inhalt = p => p.slice(1).reduce((v, [r, h], i) => v + PI / 3 * (h - p[i][1]) * (r * r + r * p[i][0] + p[i][0] ** 2), 0);
neueMaterialien({
  gbdichtung: { color: '#8d5a1c', roughness: .35 }, gbelektrode: { color: '#5b4433', roughness: .7 }, gbdraht: { color: '#6d6a66', roughness: .5, metalness: .4 }, gbkabelweiss: { color: '#e4dfd2', roughness: .6 }, gbkabelschwarz: { color: '#20262c', roughness: .6 }, gbklemmeblau: { color: '#2c6e96', roughness: .4 }, gbklemmerot: { color: '#54202c', roughness: .4 },
  gbpfosten: { color: '#c98a52', roughness: .55 }, gbglasrohr: { color: '#eaf3f5', roughness: .03, transparent: true, opacity: .34, depthWrite: false, side: THREE.DoubleSide, spiegelstaerke: 2 },
});
const platte = (s, b, t, r, y) => { const f = new THREE.Shape([[-b / 2, -t / 2], [b / 2, -t / 2], [b / 2, t / 2], [-b / 2, t / 2]].map(p => new THREE.Vector2(...p))); f.holes.push(new THREE.Path().absarc(0, 0, r, 0, 7)); s.dazu('span', new THREE.ExtrudeGeometry(f, { depth: .019, bevelEnabled: false, curveSegments: 48 }), 0, y + .019, 0, PI / 2, 0, 0); };
const klemme = (s, m, [x, y, z]) => { s.zyl('schwarz', .0085, .004, x, y - .012, z, { n: 24 }).zyl(m, .0082, .015, x, y - .002, z, { n: 10 }).zyl(m, .0092, .005, x, y - .0075, z, { n: 10 }).zyl('schwarz', .0026, .0156, x, y - .002, z, { n: 12 }).zyl('metall', .003, .03, x, y - .03, z, { n: 10 }); };
export function gaerballon(s) {
  platte(s, .52, .48, .148, .44); platte(s, .58, .52, .172, .78);
  for (const x of seiten) for (const z of seiten) { s.kasten('schwarz', .025, .436, .025, x * .222, .218, z * .2).kasten('schwarz', .062, .003, .062, x * .222, .4385, z * .2); for (const [u, v] of [[-.024, -.024], [.024, -.024], [-.024, .024], [.024, .024]]) s.zyl('metall', .0055, .005, x * .222 + u, .4615, z * .2 + v, { n: 6 }); s.zyl('metall', .0052, .002, x * .225, .8, z * .2, { n: 14 }).zyl('metall', .0052, .002, x * .225, .8, z * .165, { n: 14 }); }
  for (const [x, z] of [[-1, 1], [-1, -1], [1, -1]]) s.kasten('gbpfosten', .045, .322, .06, x * .222, .62, z * .18);
  s.dazu('ballon', new THREE.LatheGeometry(new THREE.SplineCurve(PROFIL.map(p => new THREE.Vector2(...p))).getPoints(64), 64));
  ring(s, 'gbdichtung', .0305, .0042, 0, .359, 0, PI / 2); ring(s, 'gbdichtung', .0305, .0035, 0, .368, 0, PI / 2); s.zyl('schwarz', .0372, .021, 0, .341, 0, { n: 44 }).zyl('schwarz', .0405, .004, 0, .351, 0, { n: 44 }).zyl('gbdichtung', .012, .004, 0, .3295, 0, { n: 24 });
  for (const i of [0, 1, 2]) ring(s, 'ballon', .075 + i * .028, .0022, .004 * i, .8655 - i * i * .0055, 0, PI / 2 + .03); // Schlieren im Boden, der nun oben ist
  const { r, unten, oben } = ROHR; s.zyl('gbglasrohr', r, oben - unten, 0, (oben + unten) / 2, 0, { n: 20, offen: true });
  for (const p of [L, R]) { s.rohr('gbelektrode', p, .0019, 7); const [x, y, z] = p[4]; s.zyl('metall', .0028, .011, x, y - .002, z, { n: 10 }).zyl('metall', .0012, .012, x + .001, y + .007, z, { n: 8 }); } s.rohr('gbdraht', DRAHT, .00045, 4);
  for (const [m, x, z, k] of [['gbkabelweiss', -.0165, .006, KLEMMEN.blau], ['gbkabelschwarz', .0165, -.004, KLEMMEN.rot]]) s.zyl('metall', .0016, .02, x, .322, z, { n: 8 }).rohr(m, [[x, .316, z], [x - .004, .29, z + .004], [x - .035, .264, z + .012], [x - .08, .275, z + .02], [-.17, .345, k[2]], [-.215, .405, k[2]], [k[0], .444, k[2]]], .0031, 8);
  klemme(s, 'gbklemmeblau', KLEMMEN.blau); klemme(s, 'gbklemmerot', KLEMMEN.rot);
  s.kasten('schwarzrot', .62, .03, .03, -.03, .78, -.3).kasten('rotlack', .62, .03, .03, -.03, .81, -.3).kasten('rotlack', .03, .03, .5, .315, .83, -.05).kasten('rotlack', .03, .8, .03, .315, .42, .18).kasten('schwarz', .034, .02, .034, .315, .83, .2).kasten('schwarz', .034, .02, .034, .315, .83, -.3); // roter Rahmen dahinter
}
