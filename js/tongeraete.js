// Tongenerator, Schallkopf und Stativmaterial für die Versuche mit Schall (kundt.js, quincke.js, federwellen.js):
// blauer Tonfrequenzgenerator und Schallköpfe aus A315, nach den eigenen Fotos vom Versuch mit dem Kundtschen Rohr.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { kugel, reihe, seiten, quer, tief, schrift, strich, drehteil } from './nachbau.js';
import { stelle } from './laborgeraete.js';
import { lage, doppelmuffe } from './mechanikteile.js';
import { rundkasten } from './moebel.js';
import { buchse, front, leitung, stecker } from './versuchsaufbau.js';
import { handy } from './handyversuche.js';
import * as lehr from './lehrmittel.js';

const { PI, sin, cos, log10 } = Math;
// ---------------------------------------------------------------- Tongenerator: große runde Skala von 20 bis 200, dazu ein Stufenschalter × 1, × 10, × 100
export const TG = { b: .28, h: .21, t: .17, y: .012, dreh: [-.005, 0] }; // Maße; dreh: Drehpunkt der Skala auf der Front
TG.w = f => -2.2 + 4.4 * log10(f / 20);                                  // Winkel zum Skalenwert 20 … 200 (0 = oben, rechtsherum)
export const teile = f => { const k = f >= 2000 ? 2 : f >= 200 ? 1 : 0; return [f / 10 ** k, k]; }; // Frequenz in Hz → Skalenwert und Stufe
neueMaterialien({
  tgkasten: { color: '#8f979d', roughness: .5, metalness: .3 }, tgknopf: { color: '#efeee6', roughness: .4 }, tgoliv: { color: '#8a8660', roughness: .55 }, tgolivdunkel: { color: '#5d5a40', roughness: .6 }, tgblock: { color: '#8d8f8c', roughness: .6 }, tgklar: { color: '#e8f0f4', roughness: .1, transparent: true, opacity: .5, depthWrite: false },
  tgfront: front(1120, 840, '#2f5590', [['Tonfrequenzgenerator', 300, 792, 28, '#eef2f6', 600], ['Hz', 545, 560, 34, '#eef2f6', 700], ['× 1', 300, 640, 24, '#eef2f6', 600], ['× 10', 372, 604, 24, '#eef2f6', 600], ['× 100', 455, 640, 24, '#eef2f6', 600], ['Lautstärke', 700, 610, 24, '#eef2f6', 600]], (g) => {
    g.save(); g.translate(540, 300); g.strokeStyle = '#c9303a'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 170, -PI / 2 - 2.2, -PI / 2 + 2.2); g.stroke(); g.strokeStyle = '#eef2f6';
    for (let v = 20; v <= 200; v += v < 100 ? 2 : 5) { const gross = v % (v < 100 ? 10 : 20) === 0; g.save(); g.rotate(-2.2 + 4.4 * log10(v / 20)); g.lineWidth = gross ? 4 : 2; strich(g, 0, -178, 0, gross ? -206 : -194); if (gross && ![70, 90].includes(v)) schrift(g, String(v), 0, -228, 25, '#eef2f6', 600); g.restore(); } g.restore(); }),
});
export function tongenerator(s) { // ohne die drehbare Skala
  const { b, h, t, y } = TG; s.dazu('tgkasten', rundkasten(b, h, t, .008), 0, y + h / 2, 0).dazu('tgfront', new THREE.PlaneGeometry(b - .012, h - .012), 0, y + h / 2, t / 2 + .0006); for (const u of seiten) for (const v of seiten) s.zyl('schwarz', .009, .014, u * (b / 2 - .025), .007, v * (t / 2 - .025), { n: 16 });
  s.rohr('metall', [[-.055, y + h, 0], [-.05, y + h + .02, 0], [.05, y + h + .02, 0], [.055, y + h, 0]], .0042, 10, 6); buchse(s, 'rot', TG.aus[0][0], TG.aus[0][1], t / 2); buchse(s, 'blau', TG.aus[1][0], TG.aus[1][1], t / 2); for (const v of [.158, .186]) buchse(s, 'gelb', .118, v, t / 2);
  for (const [x, w] of [[-.047, 0], [.036, .8]]) s.zyl('tgknopf', .0155, .012, x, .054, t / 2 + .007, { ...tief, n: 32 }).kasten('tgknopf', .006, .03, .008, x, .054, t / 2 + .015, 0, 0, w); s.kasten('ledrot', .012, .02, .006, -.11, .054, t / 2 + .003);
}
TG.aus = [[.118, .088], [.118, .066]];                              // Ausgang zum Schallkopf: rote und blaue Buchse
export const drehzeiger = s => s.zyl('tgknopf', .021, .016, 0, 0, .012, { ...tief, n: 40 }).zyl('tgklar', .036, .0016, 0, 0, .0025, { ...tief, n: 40 }).kasten('tgklar', .014, .05, .0016, 0, .032, .0025).kasten('rot', .0008, .036, .0004, 0, .036, .0036); // sitzt auf dem Drehpunkt
MODELLE.tongenerator = { baue: (s, stufe, { f = 100 } = {}) => { tongenerator(s); lage(s, [TG.dreh[0], TG.y + TG.h / 2 + .0283, TG.t / 2 + .001], [0, 0, -TG.w(f)], drehzeiger); }, schatten: [.45] };
TG.dreh[1] = TG.y + TG.h / 2 + .0283;

// ---------------------------------------------------------------- Schallkopf: olivgrüne Dose mit rundem Gitter, am Stiel in einem Klotz
export function schallkopf(s) { // Gitter zeigt nach +x, Mitte bei 0/0/0
  s.zyl('tgoliv', .036, .02, -.014, 0, 0, { ...quer, n: 44 }).zyl('tgolivdunkel', .031, .002, -.003, 0, 0, { ...quer, n: 40 }); s.dazu('tgoliv', new THREE.TorusGeometry(.0345, .004, 10, 48), -.004, 0, 0, 0, PI / 2, 0); for (const r of [.011, .022]) s.dazu('tgoliv', new THREE.TorusGeometry(r, .0016, 6, 36), -.001, 0, 0, 0, PI / 2, 0);
  for (const i of reihe(8)) lage(s, [-.001, 0, 0], [i * PI / 4, 0, 0], s => s.kasten('tgoliv', .003, .03, .0022, 0, .017, 0)); s.zyl('tgoliv', .006, .004, -.0005, 0, 0, { ...quer, n: 20 }); drehteil(s, 'tgoliv', [[.036, 0], [.026, .012], [.012, .02], [0, .021]], -.024, 0, 0, 0, 0, PI / 2);
}
export const klotzfuss = (s, h) => { s.dazu('tgblock', rundkasten(.055, .042, .06, .003), 0, .021, 0).zyl('edelstahl', .005, h - .042, 0, (h + .042) / 2, 0, { n: 18 }).zyl('metall', .003, .02, .034, .03, 0, { ...quer, n: 10 }).zyl('schwarz', .009, .011, .046, .03, 0, { ...quer, n: 18 }); };
export const kopfaufklotz = (s, h) => { klotzfuss(s, h - .034); s.zyl('tgoliv', .0075, .024, 0, h - .042, 0, { n: 20 }); lage(s, [.014, h, 0], [0, 0, 0], schallkopf); };

// ---------------------------------------------------------------- Stativ: grauer Dreifuß, Stange, Klemmen
export function dreifuss(s, m = 'muffengrau') { for (const w of [PI / 2, PI * 7 / 6, -PI / 6]) lage(s, [0, 0, 0], [0, w, 0], s => s.kasten(m, .115, .018, .024, .06, .018, 0, 0, 0, -.06).zyl(m, .016, .022, .115, .013, 0, { n: 22 }).zyl('schwarz', .01, .004, .115, .002, 0, { n: 16 })); s.zyl(m, .02, .045, 0, .032, 0, { r2: .014, n: 26 }).zyl('metall', .003, .02, .02, .042, 0, { ...quer, n: 10 }).zyl('schwarz', .008, .01, .034, .042, 0, { ...quer, n: 16 }); }
export const stativ = (s, h, r = .006) => { dreifuss(s); s.zyl('edelstahl', r, h - .02, 0, h / 2 + .01, 0, { n: 22 }); };
export function rohrklemme(s, R) { // zwei Backen um ein Rohr entlang x (Mitte 0/0/0), der Stiel geht nach hinten zur Stange
  for (const v of seiten) s.dazu('muffengrau', new THREE.TorusGeometry(R + .003, .0032, 8, 22, PI * .72), 0, 0, 0, 0, PI / 2, v > 0 ? PI * .14 : PI * 1.14).dazu('muffengrau', new THREE.CylinderGeometry(R + .004, R + .004, .026, 26, 1, true, v > 0 ? -.75 : PI - .75, 1.5), 0, 0, 0, 0, 0, PI / 2); s.kasten('muffengrau', .016, .012, .03, 0, 0, -R - .016).zyl('metall', .0042, .07, 0, 0, -R - .06, { ...tief, n: 14 }).zyl('metall', .0022, .05, 0, R * .4, -R - .012, { n: 10 }).kasten('metall', .02, .004, .005, 0, R * .4 + .026, -R - .012);
}
// Zwei Leitungen vom Generator (bei gx, gz) zu zwei Buchsen eines Geräts; ziele: Punkte, über denen die Stecker sitzen
export function zuleitung(s, gx, gz, mitte, ziele) { ['rot', 'blau'].forEach((m, i) => leitung(s, m, stecker(s, m, gx + TG.aus[i][0], TG.aus[i][1], gz + TG.t / 2), mitte.map(([x, y, z]) => [x + i * .008, y, z + i * .012]), ziele[i])); }

// ---------------------------------------------------------------- Handy mit Tonanalyse: zeigt Frequenz und Pegel, wie es Apps mit dem Mikrofon tun
export function tonhandy(W, x, y, z, rx = -PI / 2, w = 0, unten = 'Hz') { // Ort der Unterkante; Rückgabe: Funktion (Frequenz oder null, Pegel in dB)
  const O = new THREE.Group(), H = new THREE.Group(); O.position.set(x, y, z); O.rotation.y = w; H.rotation.x = rx; O.add(H); W.g.add(O); W.gruppe(handy, 0, .0775, 0, H); const tex = leinwand(414, 882, () => {}), g = tex.image.getContext('2d'), n = W.eben(new THREE.PlaneGeometry(.069, .147), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0, .0104, H); n.position.y = .0775; let alt;
  return (f, dB) => { const a = f ? (f < 1000 ? f.toFixed(1) : f.toFixed(0)).replace('.', ',') : '– –', b = Math.round(dB), k = a + b; if (k === alt) return; alt = k; g.fillStyle = '#10151b'; g.fillRect(0, 0, 414, 882); schrift(g, 'Tonanalyse', 207, 70, 40, '#9fb4c6', 600); schrift(g, 'Grundfrequenz', 207, 200, 32, '#7f93a5', 500); schrift(g, a, 207, 300, 104, '#ffffff', 700); schrift(g, unten, 207, 385, 44, '#9fb4c6', 600); schrift(g, 'Schallpegel', 207, 520, 32, '#7f93a5', 500); schrift(g, b + ' dB', 207, 600, 76, '#ffd05a', 700); g.fillStyle = '#26323d'; g.fillRect(40, 680, 334, 34); g.fillStyle = '#4cc38a'; g.fillRect(40, 680, 334 * Math.min(1, Math.max(0, (b - 30) / 60)), 34); tex.needsUpdate = true; };
}

// Geräte aus A315, die der Aufbau braucht: Sie fehlen dort, solange der Versuch steht
export const ausA315 = t => lehr.teile.indexOf(t) >= 0 && t.bogen?.bild === '120638' && t.platz === 0, koepfe = t => t.bogen?.bild === '120616' && t.platz === 0;
export { doppelmuffe, kugel, stelle };
