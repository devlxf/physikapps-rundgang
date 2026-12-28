// Elektronenbeugungsröhre 555 17 mit ihrem Halter, dem Styroporblock und dem Hochspannungsnetzgerät, nach eigenen Fotos und der
// Gebrauchsanleitung: Glaskolben 13 cm, Graphitfolie 13,5 cm hinter dem Leuchtschirm, höchstens 5 kV, Heizung 6 V Wechselspannung.
// Der Versuch dazu steht in elektronenbeugung.js, der Styroporblock liegt im Glasschrank von A313 (regalstuecke.js).
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, flaeche, tief, quer, ring, drehteil, bild, seiten, reihe } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { buchse } from './versuchsaufbau.js';

const PI = Math.PI, { sin, cos, sqrt } = Math;
export const ROHR = { R: .065, folie: -.07, schirm: .8, achse: .262, z: .05, ring: -.115 }; // Kolbenradius, Folie, Öffnungswinkel des Schirms; Höhe der Achse und Ort der Kugelmitte im Halter
export const HV = { b: .2, h: .215, t: .24, anzeige: [0, .172, .05, .024], rot: [.055, .045], blau: [-.055, .045] };
neueMaterialien({
  roehrenschirm: { color: '#f2f3ee', roughness: .75, side: THREE.DoubleSide }, roehrensockel: { color: '#22283a', roughness: .5 }, halterblau: { color: '#3a5f7d', roughness: .62 }, haltergrau: { color: '#b9b2a2', roughness: .6 }, styro: { color: '#f3f3f0', roughness: .92 }, hvhaus: { color: '#c4bda9', roughness: .6 },
  hvfront10: flaeche(800, 860, '#e6e2d6', (g, b, h) => {
    g.fillStyle = '#2a1114'; g.fillRect(300, 118, 200, 100); schrift(g, 'kV', 400, 262, 34, '#33363a', 600); schrift(g, 'HOCHSPANNUNGSNETZGERÄT', 400, 52, 30, '#33363a', 700); schrift(g, '0 … 10 kV  =', 400, 812, 28, '#33363a', 600); g.fillStyle = '#2b2d30'; g.beginPath(); g.moveTo(420, 372); g.lineTo(376, 470); g.lineTo(404, 470); g.lineTo(380, 560); g.lineTo(440, 446); g.lineTo(410, 446); g.lineTo(438, 372); g.fill();
    g.strokeStyle = '#55595e'; g.lineWidth = 3; g.beginPath(); g.moveTo(180, 640); g.lineTo(180, 590); g.lineTo(620, 590); g.lineTo(620, 640); g.stroke(); schrift(g, '−', 180, 756, 44, '#1d57a8', 700); schrift(g, '+', 620, 756, 44, '#b5232a', 700); g.fillStyle = '#c8362b'; for (const y of [300, 360]) { g.beginPath(); g.arc(120, y, 10, 0, 7); g.fill(); }
  }, { roughness: .55 }),
});
const kappe = (r, von, bis, n = 26) => reihe(n + 1).map(i => { const a = von + (bis - von) * i / n; return [Math.max(1e-4, r * sin(a)), -r * cos(a)]; }); // Kugelstück, a = 0 zeigt nach hinten
// Röhre mit der Achse längs z: Kugelmitte im Ursprung, der Schirm vorn bei +z, der Sockel hinten
export function beugungsrohr(s, schirm = true) {
  const { R, folie } = ROHR; drehteil(s, 'roehre', [[.0165, -.15], [.0165, -.078], [.019, -.068], [.026, -.0608], ...kappe(R, .43, PI)], 0, 0, 0, PI / 2, 0, 0, 52);
  if (schirm) s.dazu('roehrenschirm', new THREE.SphereGeometry(R - .0012, 44, 14, 0, 2 * PI, 0, ROHR.schirm), 0, 0, 0, PI / 2);
  // Strahlerzeuger: Kathode im Zylinder, davor die Anode mit dem Folienträger
  s.zyl('metall', .0085, .024, 0, 0, folie - .014, { ...tief, n: 26 }).zyl('messing', .0105, .003, 0, 0, folie - .001, { ...tief, n: 26 }).zyl('alublank', .0055, .03, 0, 0, folie - .043, { ...tief, n: 20 }).zyl('schwarz', .0034, .0006, 0, 0, folie + .0008, { ...tief, n: 18 }); for (const i of reihe(3)) { const a = i * 2 * PI / 3; s.zyl('metall', .0008, .075, cos(a) * .0115, sin(a) * .0115, folie - .036, { ...tief, n: 6 }); }
  drehteil(s, 'roehrensockel', [[.0001, -.186], [.021, -.186], [.0232, -.183], [.0236, -.144], [.0215, -.14], [.0165, -.1385]], 0, 0, 0, PI / 2, 0, 0, 44); for (const [x, y, r, m] of [[0, .0115, .0052, 'metall'], [-.004, -.0115, .0052, 'metall'], [.0115, -.0085, .0036, 'rot']]) s.zyl(m, r, .003, x, y, -.1865, { ...tief, n: 22 }).zyl('schwarz', r * .45, .0036, x, y, -.1865, { ...tief, n: 14 });
  s.zyl('roehre', .005, .014, 0, -.024, folie, { n: 16 }).zyl('metall', .0016, .024, 0, -.034, folie, { n: 10 }); // Anschluss der Anode, unten am Hals
}
// Blauer Halter: schwerer Fuß, Säule, Ring um den Sockel und eine Gabel, die den Kolben links und rechts stützt
export function roehrenfuss(s) {
  const A = ROHR.achse, zR = ROHR.z + ROHR.ring, f = new THREE.Shape(); f.moveTo(-.07, -.115); f.lineTo(.07, -.115); f.quadraticCurveTo(.08, -.115, .08, -.105); f.lineTo(.076, .12); f.quadraticCurveTo(.075, .13, .066, .13); f.lineTo(-.066, .13); f.quadraticCurveTo(-.075, .13, -.076, .12); f.lineTo(-.08, -.105); f.quadraticCurveTo(-.08, -.115, -.07, -.115);
  s.dazu('halterblau', new THREE.ExtrudeGeometry(f, { depth: .03, bevelSize: .004, bevelThickness: .006, bevelSegments: 3, curveSegments: 8 }), 0, .042, 0, PI / 2); for (const [x, z, m] of [[-.04, .02, 'schwarz'], [.02, .02, 'gruen'], [.045, .075, 'metall'], [-.02, .075, 'metall']]) s.zyl(m, .0055, .0014, x, .0485, z, { n: 18 });
  s.kasten('halterblau', .038, .1, .052, 0, .095, zR - .004).kasten('schwarz', .012, .085, .003, 0, .098, zR + .0235).kasten('halterblau', .03, A - .03, .026, 0, .045 + (A - .03) / 2, zR - .006).kasten('halterblau', .03, .07, .024, 0, A + .075, zR - .006);
  drehteil(s, 'halterblau', [[.0245, -.014], [.041, -.014], [.0435, -.008], [.0435, .01], [.041, .014], [.0245, .014], [.0245, -.014]], 0, A, zR, PI / 2, 0, 0, 52); ring(s, 'hellgrau', .0262, .0018, 0, A, zR - .0145);
  s.kasten('haltergrau', .19, .034, .02, 0, A, zR + .03); for (const v of seiten) s.kasten('haltergrau', .016, .03, ROHR.z - zR + .006, v * .087, A, (ROHR.z + zR) / 2 + .024).kasten('haltergrau', .02, .036, .024, v * .085, A, ROHR.z + .012).kasten('schwarz', .008, .024, .014, v * .0705, A, ROHR.z + .012).zyl('schwarz', .0075, .02, v * .104, A, ROHR.z + .012, { ...quer, n: 18 });
}
// Hochspannungsnetzgerät 0…10 kV; die Leuchtziffern malt der Versuch
export function hochspannung(s) {
  const { b, h, t } = HV, F = t / 2; s.kasten('hvhaus', b, h, t, 0, h / 2 + .008, 0); bild(s, 'hvfront10', b - .012, h - .012, 0, h / 2 + .008, F + .0008); for (const v of seiten) for (const w of seiten) s.zyl('schwarz', .009, .008, v * .078, .004, w * .095, { n: 16 });
  s.zyl('schwarz', .0075, .0125, .068, .172, F + .006, { ...tief, n: 26 }).kasten('orange', .014, .02, .004, -.07, .178, F + .002); buchse(s, 'blau', ...HV.blau, F); buchse(s, 'rot', ...HV.rot, F); buchse(s, 'gelb', 0, .045, F);
  s.rohr('schwarz', [[0, h + .006, .075], [0, h + .034, .06], [0, h + .042, 0], [0, h + .034, -.06], [0, h + .006, -.075]], .0065, 10);
}
// Aufbewahrt wird die Röhre in einem Styroporblock, der Sockel zeigt nach vorn
function styroporblock(s) {
  const B = .16, H = .118, form = r => { const f = new THREE.Shape(); f.moveTo(-B / 2, 0); f.lineTo(B / 2, 0); f.lineTo(B / 2, H); f.lineTo(r, H); f.absarc(0, H, r, 0, PI, true); f.lineTo(-B / 2, H); return f; }, teil = (r, z, d) => s.dazu('styro', new THREE.ExtrudeGeometry(form(r), { depth: d, bevelEnabled: false, curveSegments: 30 }), 0, 0, z); teil(.0255, .062, .078); teil(.0672, -.107, .169); s.kasten('styro', B, H, .025, 0, H / 2, -.1195).zyl('rot', .004, .03, .055, H + .004, .1, { ...quer, n: 14 }).zyl('metall', .002, .014, .034, H + .004, .1, { ...quer, n: 8 });
  lage(s, [0, H, -.04], [0, PI, 0], s => beugungsrohr(s));
}
MODELLE.beugungsstyropor = { baue: styroporblock, schatten: [.5] };
MODELLE.roehrenhalter = { baue: roehrenfuss, schatten: [.4] };
