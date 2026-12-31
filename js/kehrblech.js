// Kehrblech und Handfeger unter dem Feuerlöscher in A315 (Foto 121406): dunkelgrün lackiertes Blech mit schwarzer
// Gummilippe, darüber der Handfeger aus Holz mit der Raumnummer. Vorn ist +z, der Stiel des Blechs zeigt nach rechts.
import * as THREE from 'three';
import { neueMaterialien, leinwand, zufall } from './material.js';
import { schrift, seiten, reihe, tief } from './nachbau.js';
import { lage } from './mechanikteile.js';

const { PI, sin, cos } = Math, vektor = p => p.map(([x, y]) => new THREE.Vector2(x, y));
const maserung = (g, b, h) => { const z = zufall(23); g.fillStyle = '#d6ab72'; g.fillRect(0, 0, b, h); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(122,78,34,${.05 + z() * .14})`; g.lineWidth = .8 + z() * 2.4; const y = z() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(b * .3, y + z() * 14 - 7, b * .7, y + z() * 14 - 7, b, y + z() * 8 - 4); g.stroke(); } };
neueMaterialien({
  kehrgruen: { color: '#1f5a35', roughness: .38, metalness: .25 }, kehrinnen: { color: '#184a2b', roughness: .5, metalness: .2 }, kehrgummi: { color: '#17181a', roughness: .85 }, kehrborste: { color: '#1c1a19', roughness: .95 }, kehrborste2: { color: '#2b2725', roughness: .95 },
  kehrholz: { map: () => leinwand(512, 128, maserung), roughness: .62 }, kehrschrift: { map: () => leinwand(256, 96, (g, b, h) => { g.clearRect(0, 0, b, h); schrift(g, 'A 315', b / 2, h / 2 + 4, 66, '#1f1a16', 700); }), transparent: true, depthWrite: false, roughness: .7 },
});
const L = .235, VORN = .126, HINTEN = .098, WAND = .058, BLECH = .0016; // Tiefe des Blechs, halbe Breite an Lippe und Rückwand, Höhe hinten
export function kehrblech(s) { lage(s, [.05, 0, .045], [0, .1, 0], blech); }
function blech(s) {
  // Boden: vorn an der Lippe breiter als hinten, liegt vorn auf und steigt nach hinten leicht an
  const boden = new THREE.ExtrudeGeometry(new THREE.Shape(vektor([[-L / 2, -VORN], [L / 2, -HINTEN], [L / 2, HINTEN], [-L / 2, VORN]])), { depth: BLECH, bevelEnabled: false }).rotateX(-PI / 2);
  lage(s, [0, .003, 0], [0, 0, .035], q => {
    q.dazu('kehrgruen', boden).kasten('kehrgummi', .012, .0045, VORN * 2 + .004, -L / 2 - .003, .0006, 0).kasten('kehrgummi', .02, .0016, VORN * 2 + .002, -L / 2 + .008, BLECH + .0008, 0);
    // Seitenwände laufen zur Lippe hin spitz aus, oben ein umgebördelter Rand; dahinter die Rückwand mit überstehendem Dach
    const w = Math.atan2(VORN - HINTEN, L), l = Math.hypot(L, VORN - HINTEN), wand = new THREE.ExtrudeGeometry(new THREE.Shape(vektor([[-l / 2 + .012, 0], [l / 2, 0], [l / 2, WAND], [l / 2 - .06, WAND * .93], [-l / 2 + .012, .008]])), { depth: BLECH, bevelEnabled: false });
    for (const v of seiten) lage(q, [0, 0, v * (VORN + HINTEN) / 2], [0, v * w, 0], r => { r.dazu('kehrgruen', wand, 0, 0, -BLECH / 2); r.rohr('kehrgruen', [[-l / 2 + .012, .008, 0], [l / 2 - .06, WAND * .93, 0], [l / 2, WAND, 0]], .0026, 8, false); });
    q.kasten('kehrgruen', BLECH, WAND, HINTEN * 2, L / 2, WAND / 2, 0).rohr('kehrgruen', [[L / 2 - .048, WAND + .003, -HINTEN], [L / 2 - .048, WAND + .003, HINTEN]], .0026, 8, false); lage(q, [L / 2 - .024, WAND + .0015, 0], [0, 0, .03], r => r.kasten('kehrgruen', .05, BLECH, HINTEN * 2 + .001, 0, 0, 0));
    for (const z of [-.03, 0, .03]) q.kasten('kehrinnen', L * .72, .0012, .004, .01, BLECH + .0006, z); // eingeprägte Rillen
    // Stiel: gefalztes Blech, unten offen, am Ende ein Loch zum Aufhängen
    lage(q, [L / 2, WAND * .62, 0], [0, 0, .16], r => { r.kasten('kehrgruen', .145, .003, .026, .0725, .007, 0); for (const v of seiten) r.kasten('kehrgruen', .145, .014, .0022, .0725, 0, v * .0128); r.zyl('kehrgruen', .0129, .003, .145, .007, 0, { n: 28 }).zyl('schwarz', .0045, .0036, .143, .0071, 0, { n: 18 }).kasten('kehrgruen', .012, .034, .03, .002, -.004, 0); for (const x of [.012, .026]) r.zyl('metall', .0026, .0018, x, .0092, 0, { n: 12 }); });
  });
}
export function handfeger(s) {
  // Der Handfeger liegt schräg darüber: Borsten im Blech, der Griff ragt nach vorn heraus
  lage(s, [0, .057, 0], [0, 0, 0], q => {
    const holz = new THREE.Shape(); holz.moveTo(-.1, -.021); holz.bezierCurveTo(-.108, -.012, -.108, .012, -.1, .021); holz.lineTo(.05, .023); holz.bezierCurveTo(.08, .021, .085, .0125, .11, .0125); holz.bezierCurveTo(.14, .012, .16, .017, .185, .0165); holz.bezierCurveTo(.207, .015, .207, -.015, .185, -.0165); holz.bezierCurveTo(.16, -.017, .14, -.012, .11, -.0125); holz.bezierCurveTo(.085, -.0125, .08, -.021, .05, -.023);
    const g = new THREE.ExtrudeGeometry(holz, { depth: .011, bevelEnabled: true, bevelSize: .0035, bevelThickness: .0035, bevelSegments: 3, curveSegments: 10 }), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) + .11) / .32, (u.getY(i) + .025) / .05); q.dazu('kehrholz', g.rotateX(-PI / 2));
    q.zyl('schwarz', .0036, .0184, .19, .0055, 0, { n: 16 }); q.dazu('kehrschrift', new THREE.PlaneGeometry(.06, .0225).rotateX(-PI / 2), .148, .0147, 0);
    const z = zufall(5); for (const i of reihe(19)) for (const j of reihe(5)) { const x = -.094 + i * .0078, y = (j - 2) * .0084, a = (x + .024) * 2.4 + (z() - .5) * .16, b = (j - 2) * .13 + (z() - .5) * .16, l = .046 + z() * .006; q.zyl(z() < .5 ? 'kehrborste' : 'kehrborste2', .0056, l, x + sin(a) * l / 2, -.003 - cos(a) * l / 2, y + sin(b) * l / 2, { r2: .0024, n: 7, rx: -b, rz: a }); }
  });
}
