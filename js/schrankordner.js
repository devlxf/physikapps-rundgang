// Schrank über dem Bücherregal in A315 (Foto 120830), ganz aus Körpern: oben zwei Bücher, Tastatur und Router, unten ein grauer Karton,
// die Bahnhofsuhr als Tischmodell, ein Stoß Hefte mit dem Grafikrechner und sieben Ordner. Folie, Teller, Tasche, Masken, Kabel und lose
// Zettel vom Foto sind weggeräumt. Maße aus dem Foto geschätzt, Ordner und Hefte nach DIN A4. Vorn ist +z, unten y = 0.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { bild, ring, reihe, seiten, tief, schrift, drehteil } from './nachbau.js';
import { rundkasten, tastatur } from './moebel.js';
import { front } from './versuchsaufbau.js';

const { PI, sin, cos } = Math, OH = .318, OT = .288; // Ordner: Höhe und Tiefe
// Rücken der Ordner. senkrecht: Schrift läuft von unten nach oben
const senkrecht = (g, t, x, y, gr, f, d = 700, a = 'left') => { g.save(); g.translate(x, y); g.rotate(-PI / 2); schrift(g, t, 0, 0, gr, f, d, a); g.restore(); };
const konzept = (...zeilen) => front(200, 1060, '#f3f2ee', [], (g, b, h) => {
  const u = h * .54; g.fillStyle = '#cf2a32'; g.fillRect(0, u, b, h - u); g.save(); g.beginPath(); g.rect(0, u + 26, b * .46, h); g.clip(); g.fillStyle = '#f3f2ee'; for (let i = 0; i < 9; i++) { const y = u + 20 + i * 74; g.beginPath(); g.moveTo(0, y + 46); g.lineTo(b * .46, y); g.lineTo(b * .46, y + 34); g.lineTo(0, y + 80); g.fill(); } g.restore();
  senkrecht(g, 'Unterrichts-Konzepte', 70, u - 24, 45, '#cf2a32', 800); zeilen.forEach((z, i) => senkrecht(g, z, 116 + i * 38, u - 24, 31, '#2a2a2c', 700)); g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(0, 0, 6, h); g.fillRect(b - 6, 0, 6, h);
});
const rad = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); for (let i = 0; i < 9; i++) { const a = i * PI / 9; g.beginPath(); g.moveTo(x - r * cos(a), y - r * sin(a)); g.lineTo(x + r * cos(a), y + r * sin(a)); g.stroke(); } };
// Bahnhofsuhr: zeigt die richtige Zeit, solange der Rundgang läuft
let zifferblatt = null;
function maleUhr(g, b) {
  const m = b / 2, d = new Date(), strich = (w, a, e, l, f = '#17181a') => { g.strokeStyle = f; g.lineWidth = l; g.beginPath(); g.moveTo(m + sin(w) * a, m - cos(w) * a); g.lineTo(m + sin(w) * e, m - cos(w) * e); g.stroke(); };
  g.fillStyle = '#f7f7f3'; g.fillRect(0, 0, b, b); for (let i = 0; i < 60; i++) strich(i * PI / 30, m * (i % 5 ? .87 : i % 15 ? .74 : .68), m * .94, i % 5 ? 5 : 15); const n = d.getMinutes(); strich((d.getHours() % 12 + n / 60) * PI / 6, -m * .16, m * .56, 26); strich(n * PI / 30, -m * .18, m * .86, 19); g.fillStyle = '#17181a'; g.beginPath(); g.arc(m, m, 15, 0, 7); g.fill();
}
neueMaterialien({
  ogelb: { color: '#ecdc1d', roughness: .5 }, oweiss: { color: '#eceae4', roughness: .5 }, orueckgelb: front(230, 1060, '#eedd1e', [], (g, b, h) => { g.fillStyle = '#17181a'; g.fillRect(18, 60, b - 36, 5); g.fillRect(18, 650, b - 36, 5); g.fillRect(18, 60, 5, 595); g.fillRect(b - 23, 60, 5, 595); g.globalAlpha = .5; for (let i = 1; i < 6; i++) g.fillRect(18, 60 + i * 99, b - 36, 3); g.globalAlpha = 1; }),
  orueckrad: front(230, 1060, '#e4e6e6', [], (g, b, h) => { g.strokeStyle = '#8d979f'; g.lineWidth = 5; rad(g, 60, 420, 118); rad(g, 200, 760, 128); g.strokeStyle = '#6f7b86'; g.lineWidth = 13; g.beginPath(); g.moveTo(60, 420); g.lineTo(190, 300); g.lineTo(120, 610); g.lineTo(60, 420); g.moveTo(120, 610); g.lineTo(200, 760); g.lineTo(190, 300); g.stroke(); for (const [t, x, y] of [['3', 176, 150], ['5', 52, 830]]) schrift(g, t, x, y, 84, '#9aa3aa', 400); }),
  orueckweiss: front(230, 1060, '#efeee9', [], (g, b) => { g.fillStyle = '#fbfbf8'; g.fillRect(34, 70, b - 68, 430); g.strokeStyle = '#a9adaf'; g.lineWidth = 3; g.strokeRect(34, 70, b - 68, 430); g.fillRect(70, 540, 90, 40); g.strokeStyle = '#5a6478'; g.lineWidth = 5; for (const [x, l] of [[92, 300], [128, 210]]) { g.beginPath(); for (let i = 0; i <= l; i += 6) g.lineTo(x + 9 * sin(i * .21) * cos(i * .05), 470 - i); g.stroke(); } /* unleserlich beschriftet */ }),
  orueckschwarz: front(200, 1060, '#1c1d20', [], (g, b) => { g.fillStyle = '#eceae3'; g.fillRect(22, 40, b - 44, 590); g.fillStyle = '#c9c7c0'; for (let i = 1; i < 5; i++) g.fillRect(22, 40 + i * 118, b - 44, 3); g.fillStyle = '#b9343a'; g.fillRect(60, 520, 80, 64); }),
  orueck1: konzept('Wahrscheinlichkeitsrechnung', 'und Statistik'), orueck2: konzept('Analytische Geometrie'), orueck3: konzept('Analysis'),
  srgrau: { color: '#6a6e74', roughness: .6 }, srgrauvorn: front(420, 1060, '#6d7177', [], (g, b) => { g.fillStyle = '#53575d'; g.fillRect(b * .7, 0, b * .3, 1060); }), srblau: { color: '#22347f', roughness: .45 }, srrot: { color: '#b63a2c', roughness: .6 }, srhimmel: { color: '#3b7cb4', roughness: .55 },
  srkarton: front(760, 200, '#22347f', [['COLOR POWER GRAPHIC', 380, 92, 56, '#f4f5f8', 800], ['CFX-9850GC PLUS', 380, 150, 34, '#dfe4f2', 700]], (g, b) => { g.fillStyle = '#e8eaf2'; for (let i = 0; i < 26; i++) g.fillRect(20 + i * 12, 20, 6, 6); }), sralu: { color: '#c3c6c8', roughness: .3, metalness: .85 },
  sruhr: { map: () => { zifferblatt ||= leinwand(512, 512, maleUhr); setInterval(() => { maleUhr(zifferblatt.image.getContext('2d'), 512); zifferblatt.needsUpdate = true; }, 15000); return zifferblatt; }, roughness: .5 },
  gtrschale: { color: '#d9d8d0', roughness: .55 }, gtrfront: { map: () => leinwand(500, 1090, (g, b, h) => {
    g.fillStyle = '#dcdbd3'; g.fillRect(0, 0, b, h); g.fillStyle = '#33383f'; g.beginPath(); g.roundRect(26, 44, b - 52, 372, 26); g.fill(); g.fillStyle = '#b7c3a4'; g.fillRect(66, 84, b - 132, 270); g.lineWidth = 5; for (const [f, k] of [['#2c4a9a', x => .5 - .42 * sin(x * 6.3)], ['#c0622a', x => .92 - 1.1 * x * (1 - x) * 2.6]]) { g.strokeStyle = f; g.beginPath(); for (let i = 0; i <= 60; i++) g.lineTo(66 + i / 60 * (b - 132), 84 + 270 * Math.min(.98, Math.max(.02, k(i / 60)))); g.stroke(); } g.strokeStyle = '#46503f'; g.lineWidth = 2; g.strokeRect(66, 218, b - 132, .1); g.strokeRect(b / 2, 84, .1, 270);
    schrift(g, 'CFX-9850GC PLUS', b / 2, 390, 26, '#d5d8d9', 600); const taste = (x, y, B, H, f, t, c = '#eef0f0') => { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.roundRect(x, y + 4, B, H, 9); g.fill(); g.fillStyle = f; g.beginPath(); g.roundRect(x, y, B, H, 9); g.fill(); if (t) schrift(g, t, x + B / 2, y + H / 2 + 1, 23, c, 600); };
    for (let i = 0; i < 6; i++) taste(34 + i * 73, 444, 62, 34, '#3f4650', 'F' + (i + 1)); const T = [['SHIFT', 'OPTN', 'VARS', 'MENU', '', ''], ['ALPHA', 'x²', '^', 'EXIT', '', ''], ['X,θ,T', 'log', 'ln', 'sin', 'cos', 'tan'], ['a b/c', 'F↔D', '(', ')', ',', '→']]; T.forEach((z, r) => z.forEach((t, i) => { if (t) taste(34 + i * 73, 504 + r * 62, 62, 40, i === 0 && r === 0 ? '#c98a2a' : i === 0 && r === 1 ? '#a8372f' : '#3f4650', t); }));
    g.fillStyle = '#3f4650'; g.beginPath(); g.ellipse(394, 560, 74, 58, 0, 0, 7); g.fill(); g.fillStyle = '#dcdbd3'; g.beginPath(); g.ellipse(394, 560, 20, 16, 0, 0, 7); g.fill(); [['7', '8', '9', 'DEL', 'AC'], ['4', '5', '6', '×', '÷'], ['1', '2', '3', '+', '–'], ['0', '.', 'EXP', '(–)', 'EXE']].forEach((z, r) => z.forEach((t, i) => taste(34 + i * 88, 764 + r * 76, 74, 52, i > 2 && !r ? '#9c4438' : '#f3f2ec', t, i > 2 && !r ? '#fff' : '#22262b')));
  }), roughness: .55 }, srleuchte: { color: '#4fbf6a', roughness: .4 },
});
const M = (name, baue, mehr = {}) => { MODELLE[name] = { baue, schatten: [.35], ...mehr }; };
// Ordner mit Rücken nach vorn; loch: Griffloch mit Metallring
M('aktenordner', (s, _, { b = .07, ruecken = 'orueckweiss', m = 'oweiss', loch = 1 } = {}) => {
  s.kasten(m, b, OH, .003, 0, OH / 2, OT / 2 - .0015); for (const v of seiten) s.kasten(m, .0026, OH, OT, v * (b / 2 - .0013), OH / 2, 0); s.kasten('papier', b * .72, .296, .21, -b * .06, .152, .012).kasten('metall', b * .7, .002, .006, 0, .16, OT / 2 - .012); bild(s, ruecken, b - .001, OH - .001, 0, OH / 2, OT / 2 + .0004);
  if (loch) { s.dazu('schwarz', new THREE.CircleGeometry(.0125, 32), 0, .088, OT / 2 + .0008); ring(s, 'metall', .0132, .0016, 0, .088, OT / 2 + .0008); }
}, { blick: .3 });
M('srbuecher', s => { for (const [m, b, t, h, y, w] of [['srrot', .24, .3, .013, 0, .03], ['srhimmel', .21, .275, .017, .0132, -.05]]) { const c = cos(w), d = sin(w), an = (M, B, H, T, x, Y, z) => s.kasten(M, B, H, T, x * c + z * d, y + Y, -x * d + z * c, 0, w); an(m, b, .0022, t, 0, .0011, 0); an(m, b, .0022, t, 0, h - .0011, 0); an(m, .0025, h, t, -b / 2 + .0012, h / 2, 0); an('papier', b - .008, h - .0044, t - .008, .001, h / 2, 0); } }, { blick: .8 });
M('srtastatur', s => { tastatur(s, 0, 0, .02); s.rohr('schwarz', [[.1, .012, -.055], [.09, .012, -.085], [.02, .004, -.1], [-.09, .004, -.098], [-.12, .004, -.085], [-.09, .004, -.074], [.02, .004, -.076], [.05, .004, -.088], [-.02, .008, -.092], [-.1, .008, -.088]], .0019, 7).kasten('schwarz', .034, .008, .013, -.12, .012, -.084).kasten('metall', .016, .005, .012, -.142, .012, -.084); }, { blick: .9 });
M('srrouter', s => { s.dazu('hellgrau', rundkasten(.165, .022, .125, .006), 0, .012, 0).dazu('weiss', rundkasten(.165, .026, .125, .006), 0, .036, 0); for (const i of reihe(5)) s.zyl('srleuchte', .0015, .001, -.055 + i * .013, .03, .0627, { ...tief, n: 10 }); for (const i of reihe(11)) s.kasten('hellgrau', .0022, .0006, .05, -.05 + i * .01, .0492, -.02); for (const i of reihe(4)) s.kasten('schwarz', .012, .009, .001, -.045 + i * .017, .014, -.0626); }, { blick: .7 });
M('srkarton', s => { s.kasten('srgrau', .115, .29, .19, 0, .145, 0); bild(s, 'srgrauvorn', .1145, .2895, 0, .145, .0953); s.kasten('srgrau', .1156, .0012, .1906, 0, .262, 0); }, { blick: .4 });
// Bahnhofsuhr als Tischmodell: Trommel auf dünner Säule, Trichterfuß, alles gebürstetes Aluminium
M('bahnhofsuhrtisch', s => {
  drehteil(s, 'sralu', [[0, 0], [.052, 0], [.0525, .003], [.03, .013], [.012, .024], [.0062, .036], [.006, .16], [0, .16]], 0, 0, 0, 0, 0, 0, 48); const y = .197, R = .047; s.zyl('sralu', R, .052, 0, y, 0, { ...tief, n: 56 }); ring(s, 'sralu', R - .0015, .0022, 0, y, .0268); ring(s, 'schwarz', R - .005, .0009, 0, y, .0268); s.dazu('sruhr', new THREE.CircleGeometry(R - .0045, 56), 0, y, .0265).zyl('glas', R - .004, .0008, 0, y, .0278, { ...tief, n: 48 });
}, { blick: .3 });
M('gtrschachtel', s => { s.kasten('srblau', .205, .05, .15, 0, .025, 0); bild(s, 'srkarton', .204, .049, 0, .025, .0753); bild(s, 'gtrfront', .05, .109, -.05, .0503, 0, -PI / 2); s.kasten('srblau', .2054, .001, .1504, 0, .036, 0); }, { blick: .6 });
M('grafikrechner', s => { s.dazu('gtrschale', rundkasten(.0835, .019, .184, .006), 0, .0098, 0); bild(s, 'gtrfront', .0815, .178, 0, .0195, 0, -PI / 2); }, { blick: 1 });

// Was davon mit welchem Rücken im Fach steht: [Platz auf dem Foto, Name, Ausstattung, x]
export const ORDNER = [[13, 'Ordner, gelb', { ruecken: 'orueckgelb', m: 'ogelb' }, .638], [12, 'Ordner mit Fahrrad auf dem Rücken', { b: .072, ruecken: 'orueckrad', loch: 0 }, .712], [11, 'Ordner, weiß', {}, .786], [9, 'Ordner, schwarz', { b: .062, ruecken: 'orueckschwarz', m: 'schwarz' }, .856], [10, 'Unterrichts-Konzepte: Wahrscheinlichkeitsrechnung und Statistik', { b: .059, ruecken: 'orueck1', loch: 0 }, .92], [8, 'Unterrichts-Konzepte: Analytische Geometrie', { b: .056, ruecken: 'orueck2', loch: 0 }, .98], [7, 'Unterrichts-Konzepte: Analysis', { b: .056, ruecken: 'orueck3', loch: 0 }, 1.039]];
