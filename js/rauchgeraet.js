// Rauchkammer LEYBOLD 372 51 zur Brownschen Bewegung und ihre Beleuchtung, gebaut nach der Gerätekarte (Abb. 1 und 2). Maße in m.
// Versuch damit: rauchversuch.js
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { ring, seiten, reihe, quer, tief } from './nachbau.js';
import { rundkasten } from './moebel.js';

const { PI, sin, cos } = Math, klar = o => ({ transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .06, ...o });
neueMaterialien({
  rgSchwarz: { color: '#1f2022', roughness: .5, metalness: .25 }, rgFenster: klar({ color: '#b9cbd2', opacity: .34 }), rgTief: { color: '#070809', roughness: 1 }, rgSchlauch: { color: '#e6dcc0', roughness: .7 }, rgHammer: { color: '#8b9296', roughness: .42, metalness: .35 },
  rgKuevette: klar({ color: '#e3eef0', opacity: .26 }), rgSulfat: klar({ color: '#6fc6e6', opacity: .42 }), rgScheibe: { color: '#232527', roughness: .6, side: THREE.DoubleSide }, rgLinse: klar({ color: '#d5e8f0', opacity: .4 }), rgStab: { color: '#6b4a33', roughness: .95 }, rgAsche: { color: '#b9b5ad', roughness: 1 }, rgBall: { color: '#a8322a', roughness: .7 }, rgRohr: klar({ color: '#dcebee', opacity: .3 })
});
export const RK = { h: .012, a: .025, platte: .0016, fenster: .0075 };                                                                             // Quader 2,5 × 2,5 × 1,2 cm³
// Kammer: Bodenplatte unten bei y = 0, Schlauchwellen nach ±x, Lichtfenster nach ±z, Beobachtungsfenster oben
export function rauchkammer(s, kurz = true) {
  const y = RK.platte + RK.h / 2; s.dazu('rgSchwarz', rundkasten(.078, RK.platte, .032, .0007, 2), 0, RK.platte / 2, 0).dazu('rgSchwarz', rundkasten(RK.a, RK.h, RK.a, .0011, 3), 0, y, 0);
  s.zyl('rgTief', RK.fenster, .0002, 0, RK.platte + RK.h + .0002, 0, { n: 40 }).zyl('rgFenster', RK.fenster, .0008, 0, RK.platte + RK.h + .0006, 0, { n: 40 }); ring(s, 'rgSchwarz', RK.fenster + .0007, .0008, 0, RK.platte + RK.h + .0002, 0, PI / 2);
  for (const v of seiten) { s.zyl('rgTief', .0036, .0002, 0, y, v * (RK.a / 2 + .0001), { ...tief, n: 28 }).zyl('rgFenster', .0036, .0006, 0, y, v * (RK.a / 2 + .0004), { ...tief, n: 28 }); ring(s, 'rgSchwarz', .004, .0005, 0, y, v * (RK.a / 2 + .0001)); s.zyl('chrom', .0011, .008, v * (RK.a / 2 + .003), y, 0, { ...quer, n: 14 }); }
  if (kurz) for (const v of seiten) s.rohr('rgSchlauch', [[v * .0135, y, 0], [v * .03, y - .0005, .002 * v], [v * .048, .0052, .006 * v], [v * .064, .0028, .016 * v]], .0021, 10);
}
// Sockel 300 11 mit Klemmschraube und Stiel bis zur Höhe h
export function sockel(s, x, z, h) { s.zyl('rgHammer', .031, .036, x, .018, z, { n: 4, r2: .024, ry: PI / 4 }).kasten('rgHammer', .034, .006, .034, x, .039, z).zyl('schwarz', .0095, .012, x, .02, z + .03, { ...tief, n: 24 }).zyl('chrom', .004, h - .04, x, .04 + (h - .04) / 2, z, { n: 16 }); }
// Linse f = 50 mm in großer runder Fassung, Mitte im Ursprung, Achse x
export function linsenscheibe(s) { const f = new THREE.Shape(); f.absarc(0, 0, .058, 0, 2 * PI); const l = new THREE.Path(); l.absarc(0, 0, .0135, 0, 2 * PI, true); f.holes.push(l); s.dazu('rgScheibe', new THREE.ExtrudeGeometry(f, { depth: .003, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, -.0015), 0, 0, 0, 0, PI / 2, 0); ring(s, 'chrom', .0138, .0012, 0, 0, 0, 0, PI / 2); s.zyl('rgLinse', .0134, .003, 0, 0, 0, { ...quer, n: 36 }).zyl('rgHammer', .007, .016, 0, -.064, 0, { n: 20, r2: .0045 }); }
// Lampengehäuse 450 60 mit Kondensor. Das Licht tritt im Ursprung nach −x aus
export function lampengehaeuse(s) {
  s.kasten('rgHammer', .003, .064, .064, .002, 0, 0).zyl('rgTief', .0205, .001, .0002, 0, 0, { ...quer, n: 36 }).zyl('rgHammer', .03, .02, .014, 0, 0, { ...quer, n: 40 }).zyl('rgHammer', .0265, .075, .06, 0, 0, { ...quer, n: 40 }).zyl('rgHammer', .03, .02, .105, 0, 0, { ...quer, n: 40 }).zyl('schwarz', .026, .006, .118, 0, 0, { ...quer, n: 36 });
  for (const i of reihe(3)) { const a = i * 2 * PI / 3 + .5; s.zyl('schwarz', .0062, .01, .124, cos(a) * .0195, sin(a) * .0195, { ...quer, n: 18 }).zyl('chrom', .0028, .02, .112, cos(a) * .0195, sin(a) * .0195, { ...quer, n: 12 }); } for (const i of reihe(5)) s.kasten('rgTief', .0025, .001, .022, .046 + i * .007, .0263, 0);
}
// Spiegelglaskasten mit verdünnter Kupfersulfatlösung als Wärmeschutz, Boden bei y = 0
export function sulfatkasten(s) { const b = .016, h = .046, t = .036; s.kasten('rgSulfat', b - .003, h * .74, t - .003, 0, h * .37 + .0015, 0); for (const v of seiten) s.kasten('rgKuevette', .0014, h, t, v * b / 2, h / 2, 0).kasten('rgKuevette', b, h, .0014, 0, h / 2, v * t / 2); s.kasten('rgKuevette', b, .0015, t, 0, .0008, 0); }
MODELLE.rauchkammer = { baue: s => rauchkammer(s), blick: .16, schatten: [.1] };
