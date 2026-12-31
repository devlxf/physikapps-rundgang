// Netzgerät Nr. 671 groß (72-P-21) nach den Fotos der Optikversuche und seinem Datenblatt: graues Stahlgehäuse mit
// Griff, oben geneigte schwarze Frontplatte, darunter neun Buchsen für 0 bis 24 V Wechselspannung und eine Steckdose.
// Der Schalter und die rote Kontrolllampe sitzen links unten, dort kommt auch die Netzleitung heraus.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, flaeche, tief, seiten, reihe } from './nachbau.js';
import { buchse } from './versuchsaufbau.js';

const { PI, sin, cos, atan2, hypot } = Math;
export const NG = { b: .235, h: .275, t: .215, knick: .118, zurueck: .052, volt: [0, 2, 4, 6, 8, 10, 12, 18, 24], reihe: .102, schritt: .0162, x0: -.066 };
const SCHRAEG = atan2(NG.zurueck, NG.h - NG.knick), LANG = hypot(NG.zurueck, NG.h - NG.knick);
neueMaterialien({
  hammergrau: { color: '#8c9193', roughness: .42, metalness: .25 }, bakelit: { color: '#15100f', roughness: .28 }, porzellan: { color: '#f0eee6', roughness: .3 },
  ngfront: flaeche(860, 480, '#14161c', (g, b, h) => {
    const W = '#c9ccd0'; g.strokeStyle = '#d9dcdd'; g.lineWidth = 6; g.strokeRect(3, 3, b - 6, h - 6); schrift(g, 'NETZGERÄT NR. 671', b / 2, 52, 24, W, 600); g.strokeStyle = W; g.lineWidth = 3; g.strokeRect(74, 48, 40, 230); g.beginPath(); g.arc(b / 2, 215, 60, 0, 7); g.stroke();
    for (const i of reihe(9)) { const a = (-130 + i * 32) * PI / 180; schrift(g, NG.volt[i], b / 2 + sin(a) * 100, 215 - cos(a) * 100, 21, W, 600); } schrift(g, '0 – 24 V =', 100, 372, 19, W, 600); schrift(g, '250 V =', b - 100, 372, 19, W, 600); schrift(g, '⚠', b - 100, 312, 30, '#e8b53a', 600); g.fillStyle = '#c9b98a'; g.fillRect(b - 190, 225, 176, 74); // Klebestreifen über dem Ausgang mit 250 V
    strich(g, 180, 428, b - 60, 428); for (const i of reihe(9)) schrift(g, i === 8 ? '24 V ~' : NG.volt[i], b / 2 + (NG.x0 + i * NG.schritt) / .205 * b, 454, 20, W, 600);
  }, { roughness: .35 }), ngnummer: flaeche(300, 60, '#8c9193', g => schrift(g, '72 P-21', 150, 32, 46, '#c22a2a', 600), { roughness: .42, metalness: .25 }),
});
export const ngBuchse = (volt, x = 0, z = 0) => [x + NG.x0 + NG.volt.indexOf(volt) * NG.schritt, NG.reihe, z + .0005]; // z: Vorderkante unten
export const ngNetz = (x = 0, z = 0) => [x - .088, .028, z + .004];
// Die Netzschnur kommt vorn heraus und läuft links am Gerät vorbei nach hinten. Dort übernimmt das Kabel zum Terminal
export const ngAnker = (x, z, ab = 0) => [x - .13, .021, z - NG.t - .02, ab];
export const ngSchnur = (s, x, z) => s.rohr('schwarz', [[x - .088, .028, z + .006], [x - .091, .021, z + .032], [x - .114, .007, z + .042], [x - .134, .0045, z + .014], [x - .137, .004, z - .08], [x - .136, .004, z - .17], [x - .13, .012, z - NG.t - .021]], .0036, 12, 8);
export function netz671(s, x = 0, z = 0) {
  const { b, h, t, knick, zurueck } = NG, f = new THREE.Shape(); f.moveTo(0, .008); f.lineTo(0, knick); f.lineTo(-zurueck, h); f.lineTo(-t, h); f.lineTo(-t, .008); f.closePath(); s.dazu('hammergrau', new THREE.ExtrudeGeometry(f, { depth: b - .006, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 2 }).rotateY(-PI / 2).translate(b / 2 - .003, 0, -.003), x, 0, z);
  const auf = (u, v, d = 0) => [x + u, knick + v * cos(SCHRAEG) + d * sin(SCHRAEG), z - v * sin(SCHRAEG) + d * cos(SCHRAEG)], L2 = { rx: -SCHRAEG }; // Punkt auf der schrägen Front: u quer, v hinauf
  s.dazu('ngfront', new THREE.PlaneGeometry(.205, .114), ...auf(0, LANG * .5 + .004, .0008), -SCHRAEG); const knopf = (m, u, v, r, d, m2) => { s.zyl(m, r, d, ...auf(u, v, d / 2), { rx: PI / 2 - SCHRAEG, n: 28 }); if (m2) s.zyl(m2, r * .7, .002, ...auf(u, v, d + .001), { rx: PI / 2 - SCHRAEG, n: 24 }); };
  knopf('bakelit', 0, LANG * .5 + .01, .0125, .016); s.kasten('papier', .0014, .011, .0006, ...auf(0, LANG * .5 + .015, .0164), -SCHRAEG); knopf('ledrot', .077, LANG * .5 + .029, .0072, .012); knopf('gummirot', -.077, LANG * .5 + .018, .0044, .006); for (const u of [-.084, -.07]) knopf('schwarz', u, LANG * .5 - .014, .0042, .004); for (const u of [.07, .084]) knopf('schwarz', u, LANG * .5 - .014, .0042, .004);
  for (const i of reihe(9)) buchse(s, 'schwarz', ...ngBuchse(NG.volt[i], x, z)); s.dazu('ngnummer', new THREE.PlaneGeometry(.05, .01), x - .02, .083, z + .0005);
  s.zyl('porzellan', .035, .006, x + .067, .049, z + .003, { ...tief, n: 48 }).zyl('porzellan', .0225, .0032, x + .067, .049, z + .0058, { ...tief, n: 40 }).zyl('spsweiss', .0195, .0012, x + .067, .049, z + .0062, { ...tief, n: 40 }); for (const v of seiten) s.zyl('schwarz', .0026, .0016, x + .067 + v * .0095, .049, z + .0066, { ...tief, n: 14 }).kasten('metall', .004, .0035, .002, x + .067, .049 + v * .0175, z + .0066);
  s.zyl('bakelit', .0092, .014, x - .083, .057, z + .007, { ...tief, n: 26 }).zyl('ledrot', .0082, .009, x - .054, .057, z + .0045, { ...tief, n: 26 }).zyl('chrom', .0062, .005, x - .028, .057, z + .0025, { ...tief, n: 22 }).zyl('chrom', .0024, .013, x - .028, .06, z + .009, { rx: 1.2, n: 12 }).zyl('schwarz', .0058, .006, ...ngNetz(x, z), { ...tief, n: 18 });
  for (const u of seiten) { for (const v of [.018, knick - .012]) s.zyl('metall', .0035, .0022, x + u * .108, v, z + .001, { ...tief, n: 14 }); s.zyl('metall', .0035, .0022, ...auf(u * .108, LANG - .012, .001), { rx: PI / 2 - SCHRAEG, n: 14 }); for (const w of [.02, t - .02]) s.zyl('schwarz', .009, .009, x + u * .09, .0045, z - w, { n: 18 }); s.zyl('chrom', .012, .003, x + u * .046, h + .0015, z - .125, { n: 24 }); }
  s.rohr('bakelit', [[x - .046, h + .004, z - .125], [x - .034, h + .022, z - .125], [x - .018, h + .031, z - .125], [x + .018, h + .031, z - .125], [x + .034, h + .022, z - .125], [x + .046, h + .004, z - .125]], .0068, 30, 12);
}
MODELLE.netz671 = { baue: s => netz671(s, 0, NG.t / 2), schatten: [.45] };
