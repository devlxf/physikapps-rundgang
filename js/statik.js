// Statikbaukasten aus dem Holzkoffer (Schrank A314-5, Fotos 121801 und Koffer offen): Teleskopstäbe, Knotenscheiben und
// zwei runde Kraftmesser für Zug und Druck. Dazu gehört das Tafelgerät, das in A313 auf dem Schrank steht. Darauf entstehen
// vier Konstruktionen: zwei Stäbe an der Schiene, ein Ausleger, eine Brücke und eine Werbetafel zwischen zwei Streben.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import * as lehr from './lehrmittel.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, tief, quer, ring, bild, reihe, seiten, kugel } from './nachbau.js';
import { Messplatz, knopf, tasten } from './messgeraete.js';
import { tabelle } from './bodenplatz.js';
import { stelle, rundeck } from './laborgeraete.js';
import { lage } from './mechanikteile.js';
import { werkbank, zahl, klemm } from './versuchsaufbau.js';
import { freistehend } from './freistehend.js';
import { kraefteplan, zerlege, abweichung } from './kraefteplan.js';
import { GERAEUSCH as Ton } from './ton.js';

const { PI, sin, cos, tan, abs, max, min, round, hypot, atan2 } = Math, GR = PI / 180, g0 = 9.81;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_statik.mjs benutzt)
export const ST = { schiene: .56, wand: -.3, strasse: .13, stab: .33, strebe: .38, aus: .3, voll: 60 };   // Höhen und Längen auf der Tafel in m; Vollausschlag der Kraftmesser in N
export const BAU = ['Stäbe an der Schiene', 'Ausleger', 'Brücke', 'Werbetafel'], [SCHIENE, AUSLEGER, BRUECKE, TAFEL] = [0, 1, 2, 3];
// Knoten K und die beiden Lager; w, u: Winkel in Grad
export function form(art, w, u) {
  const { schiene: S, wand: W, strasse: B, stab: L, strebe: D, aus: A } = ST; let K, P;
  if (art === SCHIENE) { K = [0, S - L * cos(w * GR)]; P = [[-L * sin(w * GR), S], [L * sin(w * GR), S]]; }
  else if (art === AUSLEGER) { K = [W + A, .49]; P = [[W, .49], [W, .49 - A * tan(w * GR)]]; }
  else if (art === BRUECKE) { K = [0, B + D * sin(w * GR)]; P = [[-D * cos(w * GR), B], [D * cos(w * GR), B]]; }
  else { K = [W + A + .02, .42]; P = [[W, .42 + (A + .02) * tan(w * GR)], [W, .42 - (A + .02) * tan(u * GR)]]; }
  const r = P.map(([x, y]) => atan2(y - K[1], x - K[0])); return { K, P, winkel: r, lang: P.map(([x, y]) => hypot(x - K[0], y - K[1])) };
}
export const kraefte = (art, m, w, u) => zerlege(m * g0, ...form(art, w, u).winkel);        // in N; Zug positiv, Druck negativ

// ---------------------------------------------------------------- Zeichnungen
const JE = 140 / ST.voll * GR, RU = .052;                           // Zeigerwinkel je Newton, Halbmesser eines Kraftmessers
function zifferblatt(g, x, y, R, wert = null) {
  g.fillStyle = '#5b7f98'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = '#f4f3ec'; g.beginPath(); g.arc(x, y, R * .9, 0, 7); g.fill(); g.strokeStyle = g.fillStyle = '#1b1e22'; g.lineWidth = R * .014; g.beginPath(); g.arc(x, y, R * .66, -PI / 2 - ST.voll * JE, -PI / 2 + ST.voll * JE); g.stroke();
  for (let i = -12; i <= 12; i++) { const a = i * 5 * JE, l = i % 4 ? i % 2 ? .07 : .11 : .15; g.lineWidth = R * (i % 4 ? .016 : .026); strich(g, x + sin(a) * R * .66, y - cos(a) * R * .66, x + sin(a) * R * (.66 - l), y - cos(a) * R * (.66 - l)); if (!(i % 4)) schrift(g, abs(i * 5), x + sin(a) * R * .785, y - cos(a) * R * .785, R * .17, '#1b1e22', 600); }
  const zeichen = (X, zug) => { const l = R * .075; g.lineWidth = R * .018; strich(g, X - R * .02, y + R * .08, X - R * .02 + .001, y + R * .24); for (const v of [-1, 1]) { const a = zug ? .03 : .19, e = zug ? .19 : .03; strich(g, X + v * a * R, y + R * .16, X + v * e * R, y + R * .16); g.beginPath(); g.moveTo(X + v * e * R + (zug ? v : -v) * l * .7, y + R * .16); for (const q of [-1, 1]) g.lineTo(X + v * e * R, y + R * .16 + q * l * .55); g.fill(); } }; zeichen(x + R * .34, true); zeichen(x - R * .34, false);
  schrift(g, 'N', x, y + R * .5, R * .17, '#1b1e22', 500); if (wert === null) return; const a = klemm(wert, -63, 63) * JE; g.lineWidth = R * .03; strich(g, x - sin(a) * R * .18, y + cos(a) * R * .18, x + sin(a) * R * .6, y - cos(a) * R * .6); g.beginPath(); g.arc(x, y, R * .06, 0, 7); g.fill();
}
const schild = (b, h, grund, rand, text, farbe, zeichne) => ({ map: () => leinwand(b, h, g => { g.fillStyle = rand; g.fillRect(0, 0, b, h); g.fillStyle = grund; g.beginPath(); g.roundRect(14, 14, b - 28, h - 28, 20); g.fill(); zeichne(g); schrift(g, text, b * .62, h * .7, 44, farbe, 700); }), roughness: .5 });
neueMaterialien({
  ststab: { map: () => leinwand(2000, 140, (g, b, h) => { g.fillStyle = '#dcb67c'; g.fillRect(0, 0, b, h); g.fillStyle = '#2a211a'; for (let i = 0; i <= 200; i++) g.fillRect(i * 10 - 1, h - (i % 10 ? 22 : 46), i % 10 ? 1.6 : 3, i % 10 ? 22 : 46); for (let i = 1; i < 20; i++) schrift(g, 100 - i * 5, i * 100, 48, i % 2 ? 34 : 46, '#2a211a', 700); }), roughness: .6 },
  statikblau: { color: '#5b7f98', roughness: .42 }, statikschiene: { color: '#22479a', roughness: .4 }, statikrot: { color: '#9c2a35', roughness: .5 }, statikgrau: { color: '#a9ada4', roughness: .55 }, statikcreme: { color: '#d9ceb4', roughness: .55 }, statikrohr: { color: '#c9c6bd', roughness: .3, metalness: .75 }, statikgelb: { color: '#e8c93b', roughness: .5 },
  statikgriff: { color: '#8f7c5e', roughness: .8 }, statikholz: { color: '#d2a469', roughness: .6 }, statikinnen: { color: '#b9824a', roughness: .75 }, strassengrau: { color: '#6d7880', roughness: .8 }, statikkugel: { color: '#cf2b2b', roughness: .25 },
  statikskala: { map: () => leinwand(512, 512, g => { g.fillStyle = '#5b7f98'; g.fillRect(0, 0, 512, 512); zifferblatt(g, 256, 256, 256); }), roughness: .4 },
  statikplatte: { map: () => leinwand(1320, 1000, (g, b, h) => { // Winkelbögen unten links und rechts, Strichskala neben der Mittelstange
    g.fillStyle = '#a9ada4'; g.fillRect(0, 0, b, h); g.strokeStyle = g.fillStyle = '#1c1f22'; for (let i = 0; i < 28; i++) { g.fillRect(b / 2 + 24, h * .46 + i * 13, i % 5 ? 20 : 30, 3); }
    for (const v of [-1, 1]) { const X = b / 2 + v * 190, Y = 560; for (let i = 0; i <= 12; i++) { const a = i * 5 * GR; g.lineWidth = i % 4 ? 3 : 5; strich(g, X + v * cos(a) * 300, Y + sin(a) * 300, X + v * cos(a) * (i % 4 ? 322 : 332), Y + sin(a) * (i % 4 ? 322 : 332)); if (!(i % 4)) schrift(g, i * 5 + (i ? '°' : ''), X + v * cos(a) * 366, Y + sin(a) * 366, 32, '#1c1f22', 600); } for (const [x, y] of [[330, 250], [370, 290], [330, 830], [370, 790]]) { g.fillStyle = '#7e837b'; g.beginPath(); g.arc(b / 2 + v * x, y, 9, 0, 7); g.fill(); g.fillStyle = '#1c1f22'; g.fillRect(b / 2 + v * x - 6, y - 1, 12, 2); } } }), roughness: .5 },
  statikwinkel: { map: () => leinwand(1280, 90, (g, b, h) => { g.fillStyle = '#22479a'; g.fillRect(0, 0, b, h); for (let i = -12; i <= 12; i++) { const x = b / 2 + sin(i * 5 * GR) * ST.stab / .64 * b; if (i % 4) { g.fillStyle = '#f2f4f8'; g.beginPath(); g.arc(x, 64, i % 2 ? 3 : 5, 0, 7); g.fill(); } else { schrift(g, abs(i * 5) + (i ? '°' : ''), x, 32, 40, '#f2f4f8', 700); g.fillStyle = '#f2f4f8'; g.beginPath(); g.arc(x, 68, 6, 0, 7); g.fill(); } } }), roughness: .4 },
  statikblatt: { map: () => leinwand(700, 500, (g, b, h) => { // Einlegeblatt im Deckel
    g.fillStyle = '#e9e4d2'; g.fillRect(0, 0, b, h); g.strokeStyle = '#4a4f55'; g.lineWidth = 2; g.strokeRect(12, 12, b - 24, h - 24); schrift(g, 'Statik-Lehrgerät', b / 2, 52, 34, '#2c3137', 700); schrift(g, 'Kräfte in Stäben, Trägern und Brücken', b / 2, 92, 19, '#4a4f55', 500); const n = 10, X = i => 90 + i * 52, O = i => 360 - 150 * sin(PI * i / n), U = 360; g.lineWidth = 4; for (let i = 0; i < n; i++) { strich(g, X(i), O(i), X(i + 1), O(i + 1)); strich(g, X(i), U, X(i + 1), U); g.lineWidth = 2.4; strich(g, X(i), i < n / 2 ? U : O(i), X(i + 1), i < n / 2 ? O(i + 1) : U); strich(g, X(i + 1), O(i + 1), X(i + 1), U); g.lineWidth = 4; } g.fillStyle = '#4a4f55'; for (const x of [X(0), X(n)]) { g.beginPath(); g.moveTo(x, U); g.lineTo(x - 16, U + 28); g.lineTo(x + 16, U + 28); g.fill(); } for (let i = 0; i < 3; i++) g.fillRect(90, 420 + i * 16, 520 - i * 90, 5); }), roughness: .8 },
  schildeck: schild(480, 280, '#fdf6df', '#4a2b22', 'Wilhelms-Eck', '#4a2b22', g => { g.fillStyle = '#f2a515'; g.fillRect(46, 74, 66, 104); g.strokeStyle = '#8c6a22'; g.lineWidth = 9; g.beginPath(); g.arc(118, 122, 26, -1.4, 1.4); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(38, 50, 82, 34, 14); g.fill(); }),
  schildmeer: schild(480, 280, '#1348a6', '#0d2f70', 'Poseidon', '#f4f7ff', g => { g.strokeStyle = '#e8c45a'; g.lineWidth = 9; g.beginPath(); g.moveTo(96, 220); g.lineTo(96, 60); g.stroke(); g.beginPath(); g.arc(96, 74, 36, 0, PI); g.stroke(); for (const x of [60, 132]) { g.beginPath(); g.moveTo(x, 76); g.lineTo(x, 52); g.stroke(); } }),
});

// ---------------------------------------------------------------- Teile
const TB = .66, TH = .5, TY = .1, ZT = -.1;                         // Tafel: Breite, Höhe, Unterkante, Ebene
function tafel(s) { // Grundplatte mit Alurändern, Schiene und zwei Füßen (Foto 122714 und neue Aufnahme)
  s.kasten('statikgrau', TB, TH, .008, 0, TY + TH / 2, ZT - .005); bild(s, 'statikplatte', TB - .012, TH - .004, 0, TY + TH / 2, ZT - .0008); for (const v of seiten) s.kasten('alu', .012, TH + .008, .016, v * TB / 2, TY + TH / 2, ZT - .004);
  s.kasten('statikschiene', .64, .044, .004, 0, ST.schiene + .028, ZT + .038).kasten('statikschiene', .64, .004, .046, 0, ST.schiene + .05, ZT + .016).kasten('statikschiene', .64, .004, .03, 0, ST.schiene + .006, ZT + .024); bild(s, 'statikwinkel', .64, .04, 0, ST.schiene + .028, ZT + .0403);
  s.zyl('statikrohr', .0032, .3, -.004, TY + .16, ZT + .012, { n: 16 }).kasten('schwarz', .022, .022, .022, -.004, TY + .015, ZT + .01);
  for (const v of seiten) { s.kasten('schwarz', .026, TY + .12, .012, v * .19, (TY + .12) / 2, ZT - .016).kasten('schwarz', .03, .016, .24, v * .19, .008, ZT + .0).zyl('metall', .005, .004, v * .19, TY + .09, ZT + .001, { ...tief, n: 14 }).zyl('metall', .005, .004, v * .19, TY + .03, ZT + .001, { ...tief, n: 14 }); } s.kasten('schwarz', .38, .016, .012, 0, .03, ZT - .016);
}
const dose = s => { s.zyl('statikblau', RU, .03, 0, 0, -.004, { ...tief, n: 60 }); s.dazu('statikblau', new THREE.TorusGeometry(RU - .002, .0026, 10, 60), 0, 0, .011); s.dazu('statikskala', new THREE.CircleGeometry(RU - .0025, 60), 0, 0, .0114); };
const anschluss = s => { for (const v of seiten) s.kasten('schwarz', .018, .016, .018, v * (RU + .004), 0, -.004); }; // Halter der Stäbe links und rechts am Gehäuse
const nadel = s => s.kasten('schwarz', .0021, RU * .8, .0009, 0, RU * .2, .0136).zyl('schwarz', .0045, .002, 0, 0, .0138, { ...tief, n: 18 });
const knoten = s => { s.zyl('statikcreme', .02, .007, 0, 0, .012, { ...tief, n: 40 }).zyl('statikcreme', .02, .007, 0, 0, -.012, { ...tief, n: 40 }).zyl('metall', .0035, .036, 0, 0, 0, { ...tief, n: 16 }); for (const [n, r] of [[14, .0165], [10, .0118]]) for (const i of reihe(n)) s.zyl('schwarz', .0013, .0074, cos(i / n * 2 * PI) * r, sin(i / n * 2 * PI) * r, .0121, { ...tief, n: 8 }); };
const lager = s => { s.kasten('statikblau', .012, .056, .034, -.012, 0, 0).kasten('statikblau', .02, .02, .008, 0, 0, .0).zyl('metall', .004, .03, 0, 0, 0, { ...tief, n: 14 }); s.kasten('schwarz', .02, .02, .05, -.014, 0, -.035).zyl('klemmschwarz', .008, .012, -.014, 0, -.066, { ...tief, n: 12 }); };
const gabel = s => { for (const v of seiten) s.kasten('statikrohr', .03, .012, .003, .012, 0, v * .006); s.zyl('statikrohr', .0062, .012, .03, 0, 0, { ...quer, n: 22 }); };
const DOSE = [[.12, .24], [.165, .245], [.2, .2], [.135, .25]];      // Abstand der Kraftmesser vom Knoten je Konstruktion, damit sie sich nicht berühren
const KB = .5, KT = .34, KH = .085, WAND = .009;
function kofferkasten(s, offen) { // Holzkoffer mit Messingscharnier, Schnappern und Griff; offen: mit Fächern und Deckel
  const y = KH / 2, k = (b, h, t, x, Y, z, m = 'statikholz') => s.kasten(m, b, h, t, x, Y, z); if (!offen) { k(KB, KH, KT, 0, y, 0); k(KB + .001, .0015, KT + .001, 0, KH * .62, 0, 'schwarz'); } else {
    k(KB, .006, KT, 0, .003, 0, 'statikinnen'); for (const v of seiten) k(WAND, KH, KT, v * (KB - WAND) / 2, y, 0).kasten('statikholz', KB, KH, WAND, 0, y, v * (KT - WAND) / 2);
    for (const z of [-.105, -.045]) k(KB - 2 * WAND, .07, .007, 0, .038, z); k(KB - 2 * WAND, .05, .006, 0, .03, -.02); k(.006, .055, .1, -.02, .032, .035); k(.2, .004, .086, -.125, .056, .035, 'statikinnen').kasten('statikholz', .03, .004, .008, -.04, .06, .035); k(KB - 2 * WAND, .055, .006, 0, .032, .09); k(.006, .055, .07, -.12, .032, .125);
    for (const [x, z, l, w] of [[-.1, -.135, .24, .04], [.12, -.128, .2, -.03], [.02, -.142, .3, .01]]) stelle(s, x, z, w, q => q.kasten('statikrohr', l, .008, .008, 0, .014, 0)); for (const [x, z, l, w] of [[-.17, -.074, .12, .35], [-.06, -.08, .13, -.12], [.05, -.068, .12, .3], [.13, -.082, .12, -.08]]) stelle(s, x, z, w, q => q.zyl('statikrohr', .0042, l, 0, .014, 0, { ...quer, n: 14 }).zyl('statikrohr', .007, .012, l / 2, .014, 0, { ...quer, n: 18 }).kasten('statikrohr', .014, .012, .012, -l / 2, .014, 0)); for (const z of [-.088, -.062]) s.zyl('chrom', .019, .008, .205, .026, z, { ...tief, n: 30 }).zyl('schwarz', .0195, .004, .205, .026, z, { ...tief, n: 30 });
    for (const x of [-.02, .13]) s.zyl('schwarz', .009, .1, x, .02, -.032, { ...quer, n: 18 }).zyl('weiss', .0096, .008, x + .02, .02, -.032, { ...quer, n: 18 }); for (const x of [.055, .165]) { s.kasten('statikblau', .07, .012, .008, x, .018, -.008).kasten('statikblau', .018, .006, .024, x, .012, .006); stelle(s, x, .034, 0, q => lage(q, [0, .013, 0], [-PI / 2, 0, 0], knoten)); }
    lage(s, [0, KH, -KT / 2], [-.22, 0, 0], q => { q.kasten('statikholz', KB, KT, .006, 0, KT / 2, -.03); for (const v of seiten) q.kasten('statikholz', WAND, KT, .03, v * (KB - WAND) / 2, KT / 2, -.015).kasten('statikholz', KB, WAND, .03, 0, v > 0 ? KT - WAND / 2 : WAND / 2, -.015); q.dazu('statikblatt', new THREE.PlaneGeometry(.4, .285), 0, KT / 2, -.0265); }); s.kasten('messing', KB - .03, .004, .014, 0, KH, -KT / 2 + .004);
  }
  for (const v of seiten) s.kasten('schwarz', .028, .034, .006, v * .17, KH * .62, KT / 2 + .003); s.rohr('statikgriff', [[-.12, KH * .4, KT / 2 + .004], [-.09, KH * .4, KT / 2 + .03], [0, KH * .4, KT / 2 + .038], [.09, KH * .4, KT / 2 + .03], [.12, KH * .4, KT / 2 + .004]], .007, 8);
}
MODELLE.statikkoffer = { baue: s => kofferkasten(s, false), schatten: [.4] };
MODELLE.dynamometer = { baue: s => { // so steht es oben auf dem Schrank: rote Schienen zu einem V gesteckt, Kraftmesser unten links und rechts
  tafel(s); const K = form(SCHIENE, 22).K; for (const v of seiten) { const w = v * 22 * GR; lage(s, [K[0], K[1], ZT + .045 + (v > 0 ? -.012 : 0)], [0, 0, -w], q => { q.kasten('statikrot', .034, .31, .004, 0, .155, .01).kasten('statikrot', .004, .31, .02, .015, .155, 0).kasten('statikrot', .004, .31, .02, -.015, .155, 0).zyl('metall', .005, .03, 0, .305, 0, { ...tief, n: 16 }); }); s.kasten('schwarz', .04, .034, .03, v * ST.stab * sin(22 * GR), ST.schiene - .004, ZT + .03).kasten('statikgelb', .006, .03, .003, v * ST.stab * sin(22 * GR) + .012, ST.schiene + .012, ZT + .046); }
  for (const [x, y, w] of [[-.13, .285, .12], [.17, .275, -.5]]) { lage(s, [x, y, ZT + .035], [0, 0, 0], q => { dose(q); lage(q, [0, 0, 0], [0, 0, x < 0 ? 2.6 : .4], nadel); }); lage(s, [x, y, ZT + .03], [0, 0, w], q => { anschluss(q); for (const v of seiten) q.zyl('statikrohr', .0034, .07, v * (RU + .04), 0, 0, { ...quer, n: 14 }).zyl('statikrohr', .0055, .012, v * (RU + .074), 0, 0, { ...quer, n: 16 }); }); }
  s.zyl('statikcreme', .026, .034, -.232, .272, ZT + .03, { ...tief, n: 40 }).zyl('schwarz', .008, .01, -.232, .272, ZT + .05, { ...tief, n: 18 }); lage(s, [-.232, .272, ZT + .054], [0, 0, .7], q => q.kasten('schwarz', .012, .05, .006, 0, -.02, 0)); s.kasten('statikgelb', .034, .005, .002, -.285, .258, ZT + .004, 0, 0, .3).kasten('statikgelb', .026, .005, .002, .262, .222, ZT + .004, 0, 0, -.5);
}, schatten: [.3] };
const XT = -.29, XK = .345, ZK = .0;                                // Mitte der Tafel und des offenen Koffers auf dem Tisch
// Zwei Schraubzwingen greifen unter die vordere Tischkante. Die Streben
// sitzen an der Längsschiene zwischen den Stativstangen.
function gestell(s){
  for(const v of seiten){
    const x=v*.30;
    s.zyl('statikrohr',.008,.602,x,.307,0,{n:24})
      .kasten('statikblau',.038,.023,.064,x,.012,0)
      .kasten('statikblau',.035,.10,.018,x,-.028,.041)
      .kasten('statikblau',.035,.018,.062,x,-.073,.018)
      .zyl('metall',.006,.074,x,-.08,.005)
      .zyl('schwarz',.014,.006,x,-.04,.005)
      .zyl('statikrot',.008,.07,x,-.11,.005,quer);
    for(const y of [.052,.58])s.kasten('schwarz',.026,.03,.03,x,y,0)
      .zyl('metall',.006,.034,x,y,0,tief);
  }
  s.kasten('statikschiene',.63,.023,.014,0,.58,0)
    .kasten('statikblau',.61,.015,.015,0,.052,0);
  bild(s,'statikwinkel',.6,.02,0,.58,.0073);
}
MODELLE.statikplatz = { baue: s => {
  // Maßstab auf dem Tisch hält den Ursprung für beide Varianten gleich.
  s.kasten('statikholz',.59,.004,.03,XT,.002,-.19);
  for(let i=0;i<59;i++)s.kasten('schwarz',.0009,.0004,i%5?.005:.012,XT-.29+i*.01,.0042,-.18);
   stelle(s, XK, ZK, 0, q => kofferkasten(q, true)); }, schatten: [.3] };

export class Statik extends Messplatz {
  titel = 'Kräfte in Konstruktionen';
  wissen = '<li><b>Zug oder Druck?</b> · Überlege vor dem Ablesen: Würde ein Seil anstelle des Stabs die Konstruktion auch halten? Dann ist es Zug. Rechts von der Null zeigt der Kraftmesser Zug an, links Druck.</li><li><b>Kräfteplan</b> · Trage die Gewichtskraft nach unten ab und stelle beide Pfeile so ein, dass die Diagonale genau in den roten Ring zeigt. Ein negativer Wert dreht den Pfeil um: Der Stab drückt.</li><li><b>Selbst ziehen</b> · Fasse die Last mit der Maus und ziehe nach unten oder hebe sie an. Beide Zeiger folgen deiner Hand. Welcher ändert sich stärker?</li><li><b>Ablesen</b> · Die Skalen reichen bis 60 N, ein Teilstrich sind 5 N. Zum Vergleich: Eine Last von 1 kg wiegt 9,81 N.</li><li><b>Winkel</b> · Beobachte, wie die Kräfte wachsen, wenn die Stäbe flacher stehen. Warum haben Brücken und Ausleger möglichst steile Streben?</li><li>Das Eigengewicht der Stäbe ist hier abgeglichen: Ohne Last stehen beide Zeiger auf null.</li>';
  constructor(app) {
    freistehend(app, { modell: 'dynamometer', name: 'Tafelgerät mit zwei Kraftmessern zum Statikbaukasten', raum: 'A313', ort: [13.34, 2.055, .33], u: ['statik'] });
    super(); const koffer = t => /^Statikbaukasten/.test(t.n) && !t.geraet, brett = t => t.modell === 'dynamometer', einer = lehr.teile.find(koffer);
    this.richteEin(app, { name: 'Statikbaukasten', kurz: 'Statikversuch', modell: 'statikplatz', mass: [1.26, .64, .44], stamm: ['A314', 1.55, 4.25], leiste: [0, 0, 0], teile: t => koffer(t) || brett(t), einzeln: t => t === einer });
    this.koffer=einer;
    this.brett=lehr.teile.find(brett);
    this.t.stellmass=this.t.mass.clone();
    this.t.griffmass=[1.24,.63,.54]; this.t.u = ['statik']; this.beginne(); const nur = (f, ...a) => ({ ...f, wenn: () => a.includes(this.art) });
    this.felder = [
      this.wahl('Konstruktion', 'art', BAU, i => this.wechsle(i)), { ...this.regler('Last', 'm', 0, 5, .5, 'kg', 1), sprung: .5 },
      nur(this.regler('Stäbe gegen die Senkrechte', 'w0', 20, 60, 5, '°'), SCHIENE), nur(this.regler('Strebe gegen die Waagrechte', 'w1', 30, 50, 5, '°'), AUSLEGER), nur(this.regler('Streben gegen die Straße', 'w2', 30, 60, 5, '°'), BRUECKE), nur(this.regler('Strebe 1 steigt zur Wand um α', 'w3', 0, 20, 5, '°'), TAFEL), nur(this.regler('Strebe 2 fällt zur Wand um β', 'u3', 15, 40, 5, '°'), TAFEL),
      { art: 'bild', name: 'Die beiden Kraftmesser', b: 340, h: 176, zeichne: (g, b, h) => { g.fillStyle = '#16222c'; g.fillRect(0, 0, b, h); [0, 1].forEach(i => { zifferblatt(g, 86 + i * 168, 78, 74, this.z[i]); schrift(g, this.namen[i], 86 + i * 168, 164, 12.5, ['#8db8f2', '#8fd6ab'][i], 700); }); } },
      { art: 'bild', name: 'Dein Kräfteplan', b: 340, h: 280, zeichne: (g, b, h) => kraefteplan(g, b, h, { G: this.m * g0, winkel: this.F_.winkel, F: [this.p1, this.p2], gross: max(this.m * g0, ...this.F.map(abs)), hin: this.namen }) },
      { ...this.regler('Pfeil F₁', 'p1', -80, 80, .5, 'N', 1), sprung: 1 }, { ...this.regler('Pfeil F₂', 'p2', -80, 80, .5, 'N', 1), sprung: 1 },
      tasten(knopf('Messwert eintragen', () => { const [a, b] = this.F; this.liste.push([['Schiene', 'Ausleger', 'Brücke', 'Tafel'][this.art], zahl(this.m, 1), this.art === TAFEL ? this.w3 + '/' + this.u3 : '' + this['w' + this.art], ...[a, b].map(f => (abs(f) < .5 ? '0' : zahl(abs(f)) + (f > 0 ? ' Zug' : ' Druck')))]); if (this.liste.length > 8) this.liste.shift(); Ton.riegel(); }, true, () => !this.m || this.zuviel), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['Bau', 38], ['m / kg', 98], ['Winkel / °', 158], ['F₁ / N', 228], ['F₂ / N', 300]], this.liste), wenn: () => this.liste.length > 0 },
    ];
  }
  verbinde() {} zieheKabel() { return false; }                     // braucht keinen Strom
  baueAuf(teil){
    const direkt=teil?.modell==='dynamometer';
    if(this.steht&&this.raum!==this.app.steuerung.raum)this.abbauen();
    this.montage(direkt);
    return super.baueAuf(teil);
  }
  montage(mitTafel){
    this.mitTafel=mitTafel;
    this.einzeln=[this.koffer,...(mitTafel?[this.brett]:[])].filter(Boolean);
    if(this.steht){
      lehr.verwende([this.brett],mitTafel,true);
      this.zeige();
      if(this.app.geraeteplatz.geraet===this)this.app.geraeteplatz.passe(true);
    }
  }
  raeumeEin(){super.raeumeEin();this.montage(false);}
  stelleAuf(ort,...rest){
    this.kante=(ort.rt?.t||.65)/2-.032;
    return super.stelleAuf(ort,...rest);
  }
  beginne() { Object.assign(this, { art: AUSLEGER, m: 2, w0: 40, w1: 45, w2: 45, w3: 15, u3: 30, p1: 0, p2: 0, hand: 0, z: [0, 0], liste: [] }); }
  wechsle(i) { this.art = i; this.p1 = this.p2 = 0; Ton.plopp(.4); if (this.offen) this.app.geraeteplatz.passe(true); this.app.unruhe(1200); }
  get offen() { return this.app.geraeteplatz?.geraet === this; }
  get F_() { return form(this.art, this['w' + this.art], this.u3); }
  get F() { return kraefte(this.art, this.m + this.hand / g0, this['w' + this.art], this.u3); } // hand: So stark zieht man gerade zusätzlich nach unten, in N
  get zuviel() { return this.F.some(f => abs(f) > ST.voll + .2); }
  get namen() { return [['Stab links', 'Stab rechts'], ['Ausleger', 'Strebe'], ['Strebe links', 'Strebe rechts'], ['Strebe 1 (oben)', 'Strebe 2 (unten)']][this.art]; }
  tipp() {
    if (this.zuviel) return 'Ein Kraftmesser ist am Anschlag. Nimm weniger Last oder stelle die Stäbe steiler.'; if (!this.m) return 'Hänge eine Last an und beobachte, in welche Richtung die Zeiger ausschlagen.';
    const G = this.m * g0, d = abweichung(G, [this.p1, this.p2], ...this.F_.winkel); return !this.p1 && !this.p2 ? 'Konstruiere zuerst: Stelle die Pfeile F₁ und F₂ so ein, dass die Diagonale im roten Ring endet.' : d < .04 ? 'Dein Parallelogramm passt. Lies jetzt die Kraftmesser ab und vergleiche sie mit deinen Pfeilen.' : 'Noch zeigt die Diagonale nicht in den roten Ring. Ändere die Pfeile, auch negative Werte sind erlaubt.';
  }
  blick() { return { mitte: this.welt(-.2, .28, this.mitTafel ? ZT+.04 : this.kante+.026), w: this.t.ort.g, a: .12, b: .16, breite: 1.06, hoch: .87, von: .5, bis: 2 }; }

  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, leer = (x, y, z, ziel = g) => { const G = new THREE.Group(); G.position.set(x, y, z); ziel.add(G); return G; }; T.alles = leer(XT, 0, ZT + .055);
    T.tafel=W.gruppe(tafel,XT,0,0);
    T.stativ=W.gruppe(gestell,XT,0,this.kante);
    T.brueckenlager=seiten.map(v=>W.gruppe(s=>s.kasten('statikblau',.04,.018,.038,0,0,0),0,0,0,T.alles));
    T.stab = [0, 1].map(() => { const G = leer(0, 0, 0, T.alles), innen = W.gruppe(s => s.zyl('statikrohr', .0034, 1, .5, 0, 0, { ...quer, n: 16 }), 0, 0, 0, G); W.gruppe(gabel, 0, 0, 0, G); const A = leer(0, 0, 0, G), M = leer(0, 0, 0, A); W.gruppe(anschluss, 0, 0, 0, A); W.gruppe(dose, 0, 0, 0, M); const Z = W.gruppe(nadel, 0, 0, 0, M), aussen = W.gruppe(s => s.zyl('statikrohr', .0048, 1, .5, 0, 0, { ...quer, n: 18 }), 0, 0, 0, G), huelse = W.gruppe(s => s.zyl('statikrohr', .0074, .014, 0, 0, 0, { ...quer, n: 22 }), 0, 0, 0, G); return { G, A, M, Z, innen, aussen, huelse }; });
    T.knoten = W.gruppe(knoten, 0, 0, 0, T.alles); T.lager = [0, 1].map(() => W.gruppe(lager, 0, 0, 0, T.alles)); T.reiter = [0, 1].map(() => W.gruppe(s => s.kasten('schwarz', .036, .03, .034, 0, .002, -.02).zyl('metall', .004, .03, 0, 0, -.004, { ...tief, n: 14 }).kasten('statikgelb', .004, .036, .002, 0, .026, -.0125), 0, 0, 0, T.alles));
    T.strasse = W.gruppe(s => { s.kasten('strassengrau', .68, .016, .06, 0, ST.strasse - .034, 0); for (const i of reihe(9)) s.kasten('weiss', .04, .0008, .005, (i - 4) * .074, ST.strasse - .0258, .012); for (const v of seiten) s.kasten('statikblau', .02, ST.strasse - .04, .05, v * .33, (ST.strasse - .04) / 2, 0); }, 0, 0, 0, T.alles); T.fuss = [0, 1].map(() => W.gruppe(s => s.kasten('statikblau', .034, .012, .036, 0, -.02, 0).kasten('statikblau', .012, .02, .03, 0, -.008, 0).zyl('metall', .004, .036, 0, 0, 0, { ...tief, n: 14 }), 0, 0, 0, T.alles));
    const haken = (s, l) => { s.zyl('schnurweiss', .0012, l, 0, -l / 2, 0, { n: 8 }); }, brett = (s, m) => { for (const v of seiten) s.rohr('schnurweiss', [[0, -.02, .012], [v * .05, -.052, .014]], .0009, 5, false); s.kasten('statikholz', .15, .084, .008, 0, -.094, .014); bild(s, m, .144, .08, 0, -.094, .0184); };
    T.last = [s => { haken(s, .06); ring(s, 'metall', .006, .0014, 0, -.062, 0); s.zyl('metall', .003, .012, 0, -.072, 0, { n: 12 }); }, s => brett(s, 'schildeck'), s => { haken(s, .07); kugel(s, 'statikkugel', .036, 0, -.106, 0, 44); s.zyl('metall', .006, .006, 0, -.071, 0, { n: 16 }); }, s => brett(s, 'schildmeer')].map(f => W.gruppe(f, 0, 0, .012, T.alles)); T.scheiben = reihe(10).map(i => W.gruppe(s => s.zyl('messing', .026, .0105, 0, -.083 - i * .0112, 0, { n: 40 }).kasten('schwarz', .004, .0106, .026, 0, -.083 - i * .0112, .014), 0, 0, .012, T.alles));
    this.ziehgriff(T.alles, [.62, .34, .05], [0, .33, 0], () => 'an der Last ziehen · Klick: halbes Kilogramm mehr', { entlang: [0, -1, 0], zieh: d => { this.hand = klemm(d * 400, -this.m * g0, 45); }, lass: () => { this.hand = 0; } }, () => { this.m = this.m >= 5 ? 0 : this.m + .5; Ton.riegel(); }); this.griff(g, [KB, .12, KT], [XK, .06, ZK], () => 'andere Konstruktion bauen', () => this.wechsle((this.art + 1) % 4)); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T) return; const { K, P, winkel, lang } = this.F_, a = this.art, an = (n, ja) => { n.visible = !!ja; };
    T.tafel.visible=!!this.mitTafel;
    T.stativ.visible=!this.mitTafel;
    T.alles.position.z=this.mitTafel?ZT+.055:this.kante+.026;
    T.brueckenlager.forEach((g,i)=>{
      g.visible=!this.mitTafel&&a===BRUECKE;g.position.set(P[i][0],ST.strasse-.024,0);
    });
    T.stab.forEach((q, i) => { const d = DOSE[a][i], ab = d + RU; q.G.position.set(K[0], K[1], 0); q.G.rotation.z = winkel[i]; q.A.position.x = d; q.innen.scale.x = d - RU; q.M.rotation.z = -winkel[i]; q.Z.rotation.z = -klemm(this.z[i], -63, 63) * JE; q.aussen.position.x = ab; q.aussen.scale.x = max(.001, lang[i] - ab); q.huelse.position.x = ab + .02; }); T.knoten.position.set(K[0], K[1], 0);
    P.forEach(([x, y], i) => { T.lager[i].position.set(x, y, 0); an(T.lager[i], a === AUSLEGER || a === TAFEL); T.reiter[i].position.set(x, y, 0); an(T.reiter[i], a === SCHIENE); T.fuss[i].position.set(x, y, 0); an(T.fuss[i], a === BRUECKE); }); an(T.strasse, a === BRUECKE); T.last.forEach((q, i) => { an(q, i === a && this.m > 0); q.position.set(K[0], K[1], .012); }); T.scheiben.forEach((q, i) => { an(q, a === SCHIENE && i < this.m * 2); q.position.set(K[0], K[1], .012); });
  }
  aktualisiere(dt) { let regt = false; this.F.forEach((f, i) => { const d = klemm(f, -62.5, 62.5) - this.z[i]; this.z[i] += d * min(1, dt * 7); if (abs(d) > .04) regt = true; else this.z[i] += d; }); this.zeige(); return regt; }
}
