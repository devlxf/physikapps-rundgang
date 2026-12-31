// A315-1: Laborlautsprecher und Experimentierleuchten nach den Fotos 120611 und 120616.
// Nullpunkt unten in der Mitte, +z zur Glastür. Je zwei Lautsprecher stecken in einem Holzbrett.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { kugel, ring, drehteil, seiten, reihe, tief, quer } from './nachbau.js';
import { lage } from './mechanikteile.js';

const { PI, sin, cos } = Math, flach = PI / 2;
neueMaterialien({
  llAlu: { color: '#aeb3b7', roughness: .42, metalness: .55 }, llSilber: { color: '#c9cbc6', roughness: .35, metalness: .5 }, llBeige: { color: '#a9a48f', roughness: .55 }, llBeigehell: { color: '#c2bb9c', roughness: .5 }, llGrau: { color: '#50555b', roughness: .6 }, llSchwarz: { color: '#17181a', roughness: .3 }, llTuch: { color: '#1f1a14', roughness: 1 },
  leuGehaeuse: { color: '#1b1c1e', roughness: .5, metalness: .15 }, leuRing: { color: '#4c4f51', roughness: .4, metalness: .4 }, leuRinghell: { color: '#8f918c', roughness: .45, metalness: .3 }, leuKabel: { color: '#7d817f', roughness: .7 }, leuInnen: { color: '#4b423d', roughness: .35, metalness: .3 }, leuBirne: { color: '#f3efe4', roughness: .15 },
  leuLinse: { color: '#cfd3d4', roughness: .04, transparent: true, opacity: .1, depthWrite: false, spiegelstaerke: 1.7, glasrand: .55, glanz: true }, leuGlanz: { color: '#ffffff', roughness: .2, transparent: true, opacity: .75, depthWrite: false },
});
const buchse = (s, m, x, y, z) => { s.zyl('chrom', .0044, .003, x, y, z, { ...tief, n: 18 }).zyl(m, .0037, .005, x, y, z + .0008, { ...tief, n: 18 }).zyl('schwarz', .0018, .0052, x, y, z + .0012, { ...tief, n: 12 }); };
const schraube = (s, x, y, z, r = .003) => { s.zyl('chrom', r, .0022, x, y, z, { ...tief, n: 16 }).kasten('anthrazit', r * 1.6, .0006, .0004, x, y, z + .0012, 0, 0, .6); };

// Druckkammerlautsprecher aus Aluminiumguss: runder Deckel, acht keilförmige Rippen vom Schallloch bis zum Rand
function alulautsprecher(s, dreh = 0) {
  s.kasten('llAlu', .037, .062, .02, 0, .031, -.002);
  lage(s, [0, .079, 0], [0, 0, 0], q => {
    drehteil(q, 'llAlu', [[0, -.02], [.027, -.02], [.031, -.016], [.0315, .001], [.0305, .004], [.0285, .0052], [.0215, .0056], [.021, .0066], [.0195, .0066], [.019, .0058], [.0125, .0062], [.0105, .0085], [.0092, .0155], [.0062, .0155], [.0058, .014], [.0058, -.004]], 0, 0, 0, flach, 0, 0, 60);
    ring(q, 'llSilber', .0315, .0012, 0, 0, -.0025); ring(q, 'llSilber', .0076, .0011, 0, 0, .0153); q.zyl('schwarz', .0058, .001, 0, 0, .004, { ...tief, n: 30 });
    for (const i of reihe(8)) lage(q, [0, 0, 0], [0, 0, dreh + i * PI / 4 + PI / 8], t => { const f = new THREE.Shape([[.0085, 0], [.0085, .0118], [.0125, .0092], [.029, .0062], [.0302, .004], [.0302, 0]].map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(f, { depth: .0017, bevelEnabled: true, bevelSize: .0004, bevelThickness: .0004, bevelSegments: 1 }).translate(0, 0, -.00085).rotateX(flach); t.dazu('llSilber', g, 0, 0, 0); });
    for (const i of reihe(4)) { const a = dreh + PI / 4 + i * PI / 2; schraube(q, cos(a) * .0255, sin(a) * .0255, .0064, .0027); }
  });
  schraube(s, 0, .046, .0085, .0034); schraube(s, 0, .036, .0085, .0022);
  buchse(s, 'schwarz', -.0125, .041, .0085); buchse(s, 'rot', .0125, .041, .0085);
}
// Topf mit gegossenem Gitter wie ein Spinnennetz: vier Ringe, zwölf Streben
export function netzlautsprecher(s, y) {
  drehteil(s, 'llBeige', [[0, -.05], [.024, -.05], [.031, -.046], [.0335, -.038], [.0345, 0], [.0355, .002], [.0355, .008], [.0338, .0098], [.0305, .0098], [.03, .007]], 0, y, 0, flach, 0, 0, 48);
  s.zyl('llTuch', .031, .001, 0, y, .0052, { ...tief, n: 40 });
  for (const [r, d] of [[.0072, .0011], [.0132, .0009], [.0192, .0009], [.0252, .0009], [.0308, .0014]]) ring(s, 'llBeigehell', r, d, 0, y, .0086); ring(s, 'llBeigehell', .0034, .0013, 0, y, .0088);
  for (const i of reihe(12)) { const a = i * PI / 6, i0 = i % 2 ? .0072 : .0034, l = .031 - i0; s.kasten('llBeigehell', l, .0015, .0016, cos(a) * (i0 + l / 2), y + sin(a) * (i0 + l / 2), .0086, 0, 0, a); }
  for (const i of reihe(6)) { const a = i * PI / 3 + PI / 6; s.zyl('anthrazit', .0009, .0004, cos(a) * .0332, y + sin(a) * .0332, .0099, { ...tief, n: 10 }); }
  s.zyl('llBeige', .0085, .034, 0, y - .046, -.022, { n: 24 }).zyl('llBeige', .0068, .02, 0, y - .07, -.022, { n: 24 });
}
// Kleiner Kopf mit silbernem Strahlengitter und zwei Buchsen
function kapsel(s, m, r, gr, mitBuchsen = true) {
  drehteil(s, m, [[0, -.013], [r - .004, -.013], [r, -.009], [r, .002], [r - .002, .0045], [gr + .001, .005], [gr, .004]], 0, 0, 0, flach, 0, 0, 48);
  s.dazu('llSilber', new THREE.SphereGeometry(gr * 2.4, 36, 10, 0, 2 * PI, 0, Math.asin(1 / 2.4)).rotateX(flach), 0, 0, .0062 - gr * 2.2); ring(s, 'llSilber', gr, .0012, 0, 0, .0048);
  for (const i of reihe(16)) { const a = i * PI / 8; s.kasten('llTuch', gr * .4, .0012, .0008, cos(a) * gr * .68, sin(a) * gr * .68, .0073, 0, 0, a); }
  if (mitBuchsen) { for (const a of seiten) buchse(s, 'schwarz', a * .0125, -r * .78, .0045); schraube(s, 0, -r * .86, .0048, .0026); }
}
const stange = (s, h, z = 0) => s.zyl('chrom', .0044, h, 0, h / 2, z, { n: 18 });
const brett = (s, b, t = .05) => s.kasten('leiste', b, .02, t, 0, .01, 0);
MODELLE.mikrofonAlu = { baue: s => { brett(s, .146); for (const v of seiten) lage(s, [v * .036, .0195, .008], [0, 0, 0], q => alulautsprecher(q, v * .06)); }, blick: .2, schatten: [.4] };
MODELLE.mikrofonBeige = { baue: s => { brett(s, .146, .07); for (const v of seiten) lage(s, [v * .037, .01, v * .012 + .02], [0, v * .06, 0], q => { stange(q, v < 0 ? .115 : .088, -.022); netzlautsprecher(q, v < 0 ? .178 : .152); }); }, blick: .2, schatten: [.4] };
MODELLE.mikrofonGrau = { baue: s => { brett(s, .072); lage(s, [0, .01, .004], [0, 0, 0], q => { stange(q, .06, -.005); lage(q, [0, .085, 0], [0, 0, 0], t => kapsel(t, 'llGrau', .032, .018)); }); }, blick: .2, schatten: [.4] }; // einzeln: einer steht meist am Messmikrofon
// Schallwand: schwarze Scheibe mit kleinem Lautsprecher in der Mitte, hinten eine Klemme mit Flügelschraube
const schallwand = (s, r, y, w) => { stange(s, y - r + .004, 0); lage(s, [0, y, 0], [-.12, w, 0], q => { drehteil(q, 'llSchwarz', [[0, -.004], [r - .003, -.0025], [r, 0], [r - .002, .003], [r * .8, .0015], [r * .42, .004], [0, .004]], 0, 0, .004, flach, 0, 0, 56); if (r > .04) kapsel(q, 'llSchwarz', r * .4, r * .34, false); q.kasten('schwarz', .014, .03, .016, 0, -r * .55, -.008).zyl('schwarz', .006, .02, 0, -r * .5, -.022, { ...tief, n: 16 }).zyl('llSchwarz', r * .3, .016, 0, 0, -.007, { ...tief, n: 30, r2: r * .24 }); }); };
MODELLE.lautsprecherSchwarz = { baue: s => { brett(s, .16); for (const v of seiten) lage(s, [v * .042, .01, 0], [0, 0, 0], q => schallwand(q, .055, .19, v < 0 ? -.75 : -.98)); }, blick: .2, schatten: [.4] };
MODELLE.lautsprecherKlein = { baue: s => { brett(s, .12); for (const v of seiten) lage(s, [v * .022, .01, 0], [0, 0, 0], q => schallwand(q, .034, .098, -1.05 * v)); }, blick: .2, schatten: [.4] };

// Lampengehäuse: schwarzer Zylinder, vorn die Sammellinse, hinten der Lampenschaft; das graue Kabel liegt zu einem Ring gelegt darum
MODELLE.vorLeuchte = { baue: (s, _, o) => {
  const art = o?.art ?? 0, R = .034, y = R + .0045, hell = art === 2;
  lage(s, [0, y, 0], [0, 0, 0], q => {
    drehteil(q, 'leuGehaeuse', [[0, -.082], [.012, -.082], [.0125, -.074], [.029, -.072], [.0325, -.068], [.033, -.05], [.033, .024], [.0305, .024], [.0305, -.03], [0, -.03]], 0, 0, 0, flach, 0, 0, 52);
    for (const z of [-.058, -.05, -.042]) ring(q, 'leuGehaeuse', .0334, .0013, 0, 0, z); // Kühlrippen
    for (const i of reihe(10)) { const a = i * PI / 5; q.kasten('schwarz', .003, .0008, .014, cos(a) * .0332, sin(a) * .0332, -.024, 0, 0, a + flach); } // Lüftungsschlitze
    drehteil(q, hell ? 'leuRinghell' : 'leuRing', [[.0308, .016], [.0352, .016], [.036, .019], [.036, .03], [.0345, .0325], [.0312, .0325], [.0306, .03], [.0306, .016]], 0, 0, 0, flach, 0, 0, 56); ring(q, hell ? 'leuRinghell' : 'leuRing', .0338, .0014, 0, 0, .0325);
    drehteil(q, 'leuInnen', [[0, -.012], [.012, -.01], [.022, -.002], [.029, .012], [.0304, .022]], 0, 0, 0, flach, 0, 0, 40); // blanker Innenraum hinter der Linse
    kugel(q, 'leuBirne', .0075, 0, 0, .002, 20); q.zyl('messing', .005, .008, 0, 0, -.007, { ...tief, n: 18 });
    q.dazu('leuLinse', new THREE.SphereGeometry(.05, 44, 14, 0, 2 * PI, 0, Math.asin(.0308 / .05)).rotateX(flach), 0, 0, .029 - .0394);
    for (const [x, u, b, h, w] of [[.012, .009, .0042, .0085, -.25], [.0195, -.004, .0022, .0062, -.1], [-.014, .013, .0016, .0055, .5], [.004, -.017, .006, .0018, .1]]) { const z = Math.sqrt(.05 ** 2 - x * x - u * u) + .0299 - .0394; lage(q, [x, u, z], [-Math.asin(u / .05), Math.asin(x / .05), w], t => t.dazu('leuGlanz', new THREE.CircleGeometry(1, 20).scale(b, h, 1), 0, 0, 0)); } // Fenster und Deckenlampen in der Linse
    // Spannstück mit Flügelschraube, seitlich der Gewindebolzen für den Stiel
    if (art !== 0) { lage(q, [0, 0, 0], [0, 0, art === 1 ? .32 : -.42], t => { t.kasten('leuRing', .015, .011, .013, 0, .0385, .01).zyl('schwarz', .0026, .0135, 0, .0385, .01, { ...tief, n: 14 }).zyl('leuRing', .0018, .01, 0, .048, .01, { n: 10 }).kasten('leuRing', .013, .0022, .003, 0, .0535, .01); }); }
    if (art !== 2) lage(q, [0, 0, 0], [0, 0, 1.35 + art * .25], t => t.kasten('leuRing', .012, .009, .012, 0, .0375, .008).zyl('chrom', .0022, .012, 0, .045, .008, { n: 10 }).zyl('leuRing', .0045, .004, 0, .05, .008, { n: 14 }));
    if (art) { q.zyl('chrom', .005, .07, .041, -.024, -.012, { ...tief, n: 20 }).zyl('leuRinghell', .0062, .008, .041, -.024, .022, { ...tief, n: 20 }); }
  });
  // Kabelring: vier Windungen, schräg hinter dem Gehäuse, dann nach vorn zu den Bananensteckern
  const w = art === 0 ? .12 : -.1; for (const i of reihe(4)) ring(s, 'leuKabel', .045 + .0022 * (i % 2) - (i === 3) * .004, .0029, w * .1 + .002 * i * (art ? -1 : 1), .0485 + (i === 3) * -.004, -.052 + i * .0074, -.16, w, 0);
  s.rohr('leuKabel', [[.042, .03, -.05], [.052, .012, -.03], [.05, .0034, .004], [.036, .0034, .03], [.02, .0034, .036]], .0029, 22, 9);
  for (const a of seiten) { const m = a > 0 ? 'rot' : art === 1 ? 'rot' : 'schwarz', z = .041 + a * .006; s.rohr(m, [[.02, .0034, .036], [.012, .0036, z - .001], [.004, .0042, z]], .0014, 8, 7); s.zyl(m, .0043, .02, -.007, .0046, z, { ...quer, n: 16 }).zyl('chrom', .0019, .015, -.024, .0046, z, { ...quer, n: 12 }); }
}, blick: .24, schatten: [.45] };
