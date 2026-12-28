// Womit die Drehversuche aus A316, Schrank 1, wirklich betrieben werden (Anleitungen vom Besitzer der Sammlung):
//   motorgehaeuse, motorfutter  Experimentiermotor mit Getriebe 1021806: Gleichstrommotor für 1,5 bis 18 V, rote und blaue
//                               Sicherheitsbuchse, orangefarbener Drehmomentring, schwarzes Spannfutter. Laut Hersteller
//                               dreht er etwa 36-mal je Minute und Volt, bei 18 V rund 650-mal je Minute.
//   gabelzaehler                Gabellichtschranke mit Zähler 11207.08: 70 mm Gabelweite, vierstellige Anzeige im linken Schenkel,
//                               RESET-Taste, Schalter für drei Betriebsarten, Anschluss an 5 V
// Der Motor steht auf dem Gehäuse, das Futter zeigt nach oben; der Ursprung liegt in der Mitte der Futteroberkante.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { quer, reihe, schrift, seiten, strich, tief } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { rundkasten } from './moebel.js';

const { PI, sin, cos, min, max } = Math;
export const MO = { jeVolt: .6, start: .3, uMax: 18, boden: -.19, rohr: -.105 };             // Umläufe je Sekunde und Volt; darunter bleibt er stehen (angenommen)
export const motorfrequenz = U => U < MO.start ? 0 : MO.jeVolt * min(MO.uMax, U);
export const motorstrom = U => U < MO.start ? U * 1.6 : 1 + .045 * U;                         // Leerlaufstrom laut Anleitung 1 bis 2 A
export const GZ = { b: .145, h: .12, t: .026, weite: .07, sohle: .045, strahl: .1, fuss: .03 }; // Breite, Höhe, Tiefe; lichte Weite, Höhe des Stegs, Lichtstrahl über der Unterkante, Fußhöhe
neueMaterialien({
  dmsilber: { color: '#c9cccd', roughness: .38, metalness: .45 }, dmschwarz: { color: '#1d1e20', roughness: .55 }, dmgabel: { color: '#26272a', roughness: .62 },
  dmring: { map: () => leinwand(1024, 60, (g, b, h) => { g.fillStyle = '#ee5a24'; g.fillRect(0, 0, b, h); for (let i = 0; i < 16; i++) { const x = (i + .5) * b / 16; schrift(g, i < 15 ? String(i % 8 + 1) : '•', x, h / 2 + 2, 40, '#1b1412', 800); } }), roughness: .5 },
  dmschild: { map: () => leinwand(420, 600, (g, b, h) => {
    g.fillStyle = '#ced1d2'; g.fillRect(0, 0, b, h); schrift(g, 'Experimentiermotor', b / 2, 70, 34, '#22262a', 700); schrift(g, 'mit Getriebe', b / 2, 108, 30, '#22262a', 600); schrift(g, '1,5 – 18 V Gleichspannung', b / 2, 168, 27, '#22262a', 600); schrift(g, 'höchstens 5 A', b / 2, 204, 27, '#22262a', 600);
    [[95, 320], [210, 320], [325, 320]].forEach(([x, y], i) => { g.lineWidth = 9; g.strokeStyle = '#c4122c'; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 42, 0, 7); g.fill(); g.fillStyle = '#17181a'; g.beginPath(); if (i === 0) { g.ellipse(x, y - 4, 13, 20, 0, 0, 7); g.rect(x - 17, y, 7, 26); g.rect(x + 10, y, 7, 26); } else if (i === 1) { g.moveTo(x - 7, y - 24); g.lineTo(x + 7, y - 24); g.lineTo(x + 10, y + 14); g.lineTo(x, y + 27); g.lineTo(x - 10, y + 14); } else for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI; g.moveTo(x + 21 * cos(a) + 4, y + 21 * sin(a)); g.arc(x + 21 * cos(a), y + 21 * sin(a), 4, 0, 7); } g.fill(); g.beginPath(); g.arc(x, y, 42, 0, 7); g.stroke(); strich(g, x - 30, y - 30, x + 30, y + 30); });
    g.fillStyle = '#f2b60f'; g.strokeStyle = '#17181a'; g.lineWidth = 7; g.beginPath(); g.moveTo(b / 2, 410); g.lineTo(b / 2 + 52, 500); g.lineTo(b / 2 - 52, 500); g.closePath(); g.fill(); g.stroke(); schrift(g, '!', b / 2, 470, 62, '#17181a', 800); }), roughness: .5 },
  dmgabelfront: { map: () => leinwand(1450, 1200, (g, b) => { // Aufdruck der Vorderseite; 1 cm sind 100 Bildpunkte
    const w = '#e9ebec', X = m => b / 2 + m * 1e4, Y = m => 1200 - m * 1e4; schrift(g, '11207.08', X(-.054), Y(.107), 46, w, 600); g.fillStyle = '#1b0d0f'; g.fillRect(X(-.0705), Y(.0655), 330, 130); schrift(g, 'RESET', X(-.056), Y(.0075), 44, w, 700); g.strokeStyle = w; g.lineWidth = 6; schrift(g, 'count', X(.031), Y(.032), 42, w, 600);
    const p = (x, y, auf) => { g.beginPath(); g.moveTo(X(x), Y(y) - (auf ? 16 : -16)); g.lineTo(X(x) - 12, Y(y) + (auf ? 6 : -6)); g.lineTo(X(x) + 12, Y(y) + (auf ? 6 : -6)); g.fillStyle = w; g.fill(); }; g.beginPath(); g.moveTo(X(.0415), Y(.029)); g.lineTo(X(.044), Y(.029)); g.lineTo(X(.044), Y(.035)); g.lineTo(X(.0485), Y(.035)); g.lineTo(X(.0485), Y(.029)); g.lineTo(X(.051), Y(.029)); g.stroke(); p(.044, .032, true); p(.0485, .032, false); g.beginPath(); g.moveTo(X(.055), Y(.029)); g.lineTo(X(.0575), Y(.029)); g.lineTo(X(.0575), Y(.035)); g.lineTo(X(.0605), Y(.035)); g.lineTo(X(.0605), Y(.029)); g.lineTo(X(.065), Y(.029)); g.lineTo(X(.065), Y(.035)); g.lineTo(X(.068), Y(.035)); g.stroke(); p(.0575, .032, true); p(.065, .032, true); }), transparent: true, alphaTest: .15, roughness: .5 },
});
// ---------------------------------------------------------------- Motor
export function motorfutter(s) { // dreht sich: Konterring und Spannfutter
  s.zyl('metall', .0075, .004, 0, -.002, 0, { n: 24 }).zyl('dmschwarz', .0215, .026, 0, -.017, 0, { r2: .0105, n: 44 }).zyl('dmschwarz', .0225, .022, 0, -.041, 0, { n: 44 }).zyl('dmschwarz', .0205, .003, 0, -.0535, 0, { n: 40 }).zyl('dmschwarz', .024, .013, 0, -.0615, 0, { n: 44 }); s.zyl('schwarz', .0052, .0044, 0, -.002, 0, { n: 20 });
  for (const i of reihe(18)) lage(s, [0, 0, 0], [0, i * PI / 9, 0], s => { s.kasten('schwarz', .0016, .019, .0028, .0224, -.041, 0); if (i % 3 === 0) s.kasten('schwarz', .0014, .018, .0034, .0165, -.0165, 0, 0, 0, .4); if (i % 2) s.kasten('schwarz', .0012, .01, .004, .0239, -.0615, 0); });
}
export function motorgehaeuse(s, seite = -1) { // seite: auf welcher Seite (±x) die Buchsen sitzen; Stativstab nach hinten (−z)
  s.zyl('dmschwarz', .0255, .01, 0, -.073, 0, { n: 44 }).zyl('dmring', .0275, .011, 0, -.0835, 0, { n: 52 }).kasten('dmschwarz', .054, .003, .054, 0, -.0895, 0); s.dazu('dmsilber', rundkasten(.056, .099, .056, .0015), 0, -.1405, 0).dazu('dmschild', new THREE.PlaneGeometry(.05, .0714), 0, -.139, .02845);
  for (const v of seiten) for (const u of seiten) s.zyl('metall', .0026, .0008, seite * .0283, -.14 + v * .04, u * .021, { ...quer, n: 16 }); for (const [m, z] of [['rot', -.0085], ['blau', .0085]]) s.zyl(m, .0062, .004, seite * .0295, MO.boden + .024, z, { ...quer, n: 24 }).zyl('schwarz', .0028, .0044, seite * .0296, MO.boden + .024, z, { ...quer, n: 14 });
  s.zyl('dmsilber', .011, .012, 0, MO.rohr, -.034, { ...tief, n: 26 }).zyl('edelstahl', .005, .075, 0, MO.rohr, -.073, { ...tief, n: 20 }).zyl('dmschwarz', .007, .012, .017, MO.rohr, -.034, { ...quer, n: 18 }); for (const i of reihe(3)) lage(s, [.026, MO.rohr, -.034], [i * 2 * PI / 3, 0, 0], s => s.kasten('dmschwarz', .009, .019, .008, 0, .009, 0).zyl('dmschwarz', .0052, .009, 0, .019, 0, { ...quer, n: 14 }));
}
export const motorbuchse = (pol, seite = -1) => [seite * .031, MO.boden + .024, pol === 'plus' ? -.0085 : .0085]; // gegen den Ursprung des Motors
MODELLE.getriebemotor = { baue: s => lage(s, [0, .06, 0], [PI / 2, 0, 0], s => lage(s, [0, .1, 0], [0, 0, 0], s => { motorgehaeuse(s); motorfutter(s); })), schatten: [.4] };
// ---------------------------------------------------------------- Gabellichtschranke mit Zähler, Unterkante bei y = 0
export function gabelrahmen(s) {
  const { b, h, t, weite, sohle } = GZ, f = new THREE.Shape(), x = b / 2, w = weite / 2, r = .004, a = .003; f.moveTo(-x + r, 0); f.lineTo(x - r, 0); f.quadraticCurveTo(x, 0, x, r); f.lineTo(x, h - r); f.quadraticCurveTo(x, h, x - r, h); f.lineTo(w + a, h); f.quadraticCurveTo(w, h, w, h - a); f.lineTo(w, sohle); f.lineTo(-w, sohle); f.lineTo(-w, h - a); f.quadraticCurveTo(-w, h, -w - a, h); f.lineTo(-x + r, h); f.quadraticCurveTo(-x, h, -x, h - r); f.lineTo(-x, r); f.quadraticCurveTo(-x, 0, -x + r, 0);
  s.dazu('dmgabel', new THREE.ExtrudeGeometry(f, { depth: t - .002, bevelEnabled: true, bevelSize: .0007, bevelThickness: .001, bevelSegments: 2, curveSegments: 4 }), 0, 0, -t / 2 + .001).dazu('dmgabelfront', new THREE.PlaneGeometry(b, h), 0, h / 2, t / 2 + .0004);
  s.zyl('papier', .0052, .004, -.056, .018, t / 2 + .002, { ...tief, n: 26 }).kasten('schwarz', .016, .006, .001, .048, .02, t / 2 + .0006); for (const v of seiten) s.zyl('schwarz', .0032, .0008, v * w, GZ.strahl, 0, { ...quer, n: 18 }).zyl('metall', .003, .0012, v * (x + .0003), .06, 0, { ...quer, n: 14 }); // Bohrungen für Sender und Empfänger, Gewinde für den Stiel
  for (const [m, X] of [['rot', .02], ['schwarz', .034], ['gelb', .048]]) s.zyl(m, .0055, .004, -X, .02, -t / 2 - .002, { ...tief, n: 20 }).zyl('schwarz', .0024, .0044, -X, .02, -t / 2 - .0021, { ...tief, n: 12 }); s.zyl('metall', .0055, .008, .012, .022, -t / 2 - .004, { ...tief, n: 20 }); // Rückseite: 5 V, Masse, Ausgang, Buchse „Trigger in“
}
export const gabelfuss = s => s.zyl('muffengrau', .034, .014, 0, .007, 0, { r2: .03, n: 40 }).zyl('edelstahl', .005, GZ.fuss, 0, GZ.fuss / 2 + .002, 0, { n: 18 }); // Tonnenfuß mit kurzem Stiel
export const gabelzaehler = s => { gabelfuss(s); lage(s, [0, GZ.fuss, 0], [0, 0, 0], gabelrahmen); };
export const schieber = s => s.kasten('hellgrau', .004, .0048, .003, 0, 0, .0015); // Schalter: x = .0428, .048, .0532 für die drei Betriebsarten, y = .02
MODELLE.gabelzaehler = { baue: s => { gabelrahmen(s); lage(s, [.048, .02, GZ.t / 2], [0, 0, 0], schieber); }, schatten: [.35] };
// Rechnet wie das Gerät. arten: 0 zählen, 1 Zeit während der Abschattung (summiert), 2 Zeit zwischen zwei Abschattungen (neu erst nach RESET)
export class Gabelzaehler {
  art = 2; reset() { this.n = 0; this.dunkel = 0; this.beginn = null; this.dauer = null; } constructor() { this.reset(); }
  puls(t, dunkel = 0) { this.n = min(9999, this.n + 1); this.dunkel = min(9.999, this.dunkel + dunkel); if (this.beginn === null) this.beginn = t; else if (this.dauer === null) this.dauer = min(9.999, Math.round((t - this.beginn) * 1000) / 1000); }
  anzeige(t) { return this.art === 0 ? String(this.n) : (this.art === 1 ? this.dunkel : this.dauer ?? (this.beginn === null ? 0 : max(0, min(9.999, t - this.beginn)))).toFixed(3); }
}
