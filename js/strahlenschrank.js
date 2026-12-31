// Strahlenschutzschrank in A315 (Foto 121008): Glas mit dem Americium-Präparat auf einer mit schwarzem Stoff bezogenen Platte,
// zwei alte Wecker, Bleiklotz, Röllchen und Papiere. Das Präparat ist ein Stift von 50 mm Länge und 10 mm Durchmesser mit
// 4-mm-Stecker am kegeligen Ende (Datenblatt). Es hängt im Glas am Deckel und zeigt mit der strahlenden Fläche nach unten.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { kugel, ring, reihe, seiten, tief, schrift, drehteil } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { rundkasten } from './moebel.js';

const { PI, sin, cos } = Math;
// Warnzeichen: drei Flügel um einen Punkt
export function fluegelrad(g, x, y, r, f = '#141414') { g.fillStyle = f; g.beginPath(); g.arc(x, y, r * .2, 0, 7); g.fill(); for (let i = 0; i < 3; i++) { const a = PI / 2 + i * 2 * PI / 3 - PI / 6 - PI / 3 + PI / 3; g.beginPath(); g.arc(x, y, r, a, a + PI / 3); g.arc(x, y, r * .3, a + PI / 3, a, true); g.fill(); } }
const zifferblatt = (dunkel) => () => leinwand(512, 512, (g, b) => {
  const m = b / 2; g.fillStyle = dunkel ? '#e9e7dc' : '#efece2'; g.fillRect(0, 0, b, b); if (dunkel) { g.strokeStyle = '#3b2c28'; g.lineWidth = 66; g.beginPath(); g.arc(m, m, m - 34, 0, 7); g.stroke(); }
  for (let i = 0; i < 60; i++) { const a = i * PI / 30, r = dunkel ? m - 74 : m - 26, l = i % 5 ? 8 : 16; g.strokeStyle = '#4b463f'; g.lineWidth = i % 5 ? 2 : 4; g.beginPath(); g.moveTo(m + r * sin(a), m - r * cos(a)); g.lineTo(m + (r - l) * sin(a), m - (r - l) * cos(a)); g.stroke(); }
  for (let i = 1; i <= 12; i++) { const a = i * PI / 6, r = dunkel ? m - 34 : m - 66; if (dunkel && i % 3) { g.save(); g.translate(m + r * sin(a), m - r * cos(a)); g.rotate(a); g.fillStyle = '#eef0d8'; g.beginPath(); g.moveTo(-9, -20); g.lineTo(9, -20); g.lineTo(0, 22); g.fill(); g.restore(); } else schrift(g, i, m + r * sin(a), m - r * cos(a) + 2, dunkel ? 50 : 36, dunkel ? '#eef0d8' : '#8b8066', 600); }
  if (!dunkel) for (const y of [m - 108, m + 108]) { g.strokeStyle = '#8b8066'; g.lineWidth = 2; g.beginPath(); g.arc(m, y, 38, 0, 7); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(m, y); g.lineTo(m + (y < m ? -22 : -18), y + (y < m ? -20 : 26)); g.stroke(); }
});
neueMaterialien({
  amdeckel: { color: '#c9a64c', roughness: .32, metalness: .85 }, amstift: { color: '#c8a052', roughness: .38, metalness: .75 }, amgold: { color: '#e8bf4a', roughness: .2, metalness: .95 }, amboden: { color: '#4a4c4b', roughness: .8 }, samtschwarz: { color: '#120e10', roughness: 1 }, kupferbraun: { color: '#a5674a', roughness: .5, metalness: .3 },
  weckercreme: { color: '#e4ddc6', roughness: .35 }, weckergruen: { color: '#a9bcae', roughness: .4 }, weckergold: { color: '#bda565', roughness: .3, metalness: .8 }, weckerblatt: { map: zifferblatt(false), roughness: .5 }, weckerblattgruen: { map: zifferblatt(true), roughness: .5 }, weckerzeiger: { color: '#4c4030', roughness: .5 }, bleigrau: { color: '#80858a', roughness: .75, metalness: .2 }, amtuete: { color: '#cfd8d2', roughness: .4, transparent: true, opacity: .75 }, slheftgruen: { color: '#9ca79a', roughness: .8 },
  amschild: { map: () => leinwand(512, 700, (g, b, h) => { // steht auf dem Kopf, so wie das Glas im Schrank: Eigentlich steht es auf dem Deckel
    g.fillStyle = '#f0d318'; g.fillRect(0, 0, b, h); g.translate(b, h); g.rotate(PI); fluegelrad(g, 100, 96, 70); schrift(g, 'RADIOAKTIV', 330, 74, 46, '#141414', 700); schrift(g, 'Am-241', 330, 130, 52, '#141414', 700); g.fillStyle = '#141414'; g.fillRect(28, 186, b - 56, 4);
    ['333 kBq · α', 'umschlossenes', 'Präparat'].forEach((s, i) => schrift(g, s, 34, 230 + i * 50, 40, '#141414', 600, 'left')); ['Nur mit der Pinzette', 'anfassen. Nicht an', 'Schüler ausgeben.', 'Von den Augen', 'fernhalten.'].forEach((s, i) => schrift(g, s, 34, 412 + i * 48, 36, '#141414', 500, 'left')); }), roughness: .6 },
});
// Stift, Mitte der strahlenden Fläche im Ursprung, sie zeigt nach unten; der Stecker ragt nach oben
export const STIFT = .05;
export function stift(s) { s.zyl('amstift', .005, .034, 0, .017, 0, { n: 32 }).zyl('amstift', .005, .008, 0, .038, 0, { r2: .0028, n: 32 }).zyl('chrom', .002, .016, 0, .05, 0, { n: 16 }).zyl('schwarz', .0032, .0006, 0, -.0001, 0, { n: 24 }).zyl('amgold', .0009, .0004, 0, -.0004, 0, { n: 16 }); ring(s, 'amstift', .0041, .0009, 0, 0, 0, PI / 2); }
const deckel = s => { s.zyl('amdeckel', .047, .013, 0, .0075, 0, { n: 72 }).zyl('amdeckel', .043, .0012, 0, .0146, 0, { n: 60 }); for (const y of [.003, .0075, .012]) s.dazu('amdeckel', new THREE.TorusGeometry(.0474, .0011, 8, 72).rotateX(PI / 2), 0, y, 0); s.zyl('amdeckel', .0052, .006, 0, -.002, 0, { n: 20 }); };
MODELLE.amglas = { stufen: ['Deckel aufschrauben', 'Deckel abnehmen'], blick: .35, schatten: [.4], baue: (s, stufe, { leer = false } = {}) => {
  const R = .0465, h = .112; drehteil(s, 'beckenglas', [[0, .003], [R * .93, .002], [R, .009], [R, h - .016], [R * .93, h - .006], [R * .93, h]], 0, 0, 0, 0, 0, 0, 60); for (const [r, y, d] of [[R * .94, .0025, .0018], [R * .95, h - .008, .0012]]) s.dazu('beckenkante', new THREE.TorusGeometry(r, d, 8, 60).rotateX(PI / 2), 0, y, 0); s.zyl('amboden', R * .92, .002, 0, .005, 0, { n: 48 });
  s.dazu('amschild', new THREE.CylinderGeometry(R + .0006, R + .0006, .074, 30, 1, true, .15, 1.15), 0, .055, 0);
  if (stufe) lage(s, [.105, .0135, .02], [PI, 0, 0], q => { deckel(q); if (!leer) lage(q, [0, -.006 - STIFT - .007, 0], [0, 0, 0], stift); }); else { lage(s, [0, h - .001, 0], [0, 0, 0], deckel); lage(s, [0, h - .006 - STIFT - .007, 0], [0, 0, 0], stift); }
} };
MODELLE.amstift = { baue: s => lage(s, [0, .005, 0], [0, 0, -PI / 2], q => lage(q, [0, -.025, 0], [0, 0, 0], stift)), blick: .7, schatten: [.3] };
MODELLE.samtplatte = { baue: s => { s.kasten('kupferbraun', .165, .012, .125, 0, .008, 0); s.dazu('samtschwarz', rundkasten(.168, .005, .128, .002), 0, .0165, 0).kasten('samtschwarz', .002, .014, .126, -.0835, .0085, 0).kasten('samtschwarz', .002, .014, .126, .0835, .0085, 0).kasten('samtschwarz', .166, .0024, .126, 0, .0012, 0); }, schatten: [.45] };
MODELLE.wecker = { blick: .15, schatten: [.4], baue: (s, _, { m = 'weckercreme' } = {}) => {
  const gruen = m === 'weckergruen', R = gruen ? .055 : .0545, y = R + .012, r = gruen ? 'weckergruen' : 'weckergold'; s.zyl(m, R - .001, .042, 0, y, -.006, { ...tief, r2: R - .004, n: 60 }); ring(s, r, R - .001, .0034, 0, y, .017, 0, 0, 0); s.dazu(gruen ? 'weckerblattgruen' : 'weckerblatt', new THREE.CircleGeometry(R - .004, 56), 0, y, .0154);
  for (const [w, l, b] of gruen ? [[-.23, .036, .0018], [1.12, .025, .0024]] : [[2.68, .04, .0018], [-1.65, .028, .0024]]) lage(s, [0, y, .0166], [0, 0, -w], q => q.kasten('weckerzeiger', b, l, .0006, 0, l * .42, 0)); s.zyl('weckergold', .0032, .003, 0, y, .0172, { ...tief, n: 20 }).zyl('glas', R - .004, .001, 0, y, .0205, { ...tief, n: 48 });
  for (const v of seiten) lage(s, [v * .028, .014, .008], [0, 0, v * .5], q => { q.zyl('weckergold', .0028, .022, 0, -.004, 0, { n: 14 }); kugel(q, 'weckergold', .0044, 0, -.0125, 0, 14); }); s.zyl('weckergold', .003, .022, 0, .008, -.018, { n: 14 });
  if (gruen) s.dazu('schwarz', rundkasten(.024, .006, .014, .002), 0, y + R + .001, -.004); else s.rohr('weckergold', [[-.02, y + R - .006, -.002], [-.016, y + R + .005, -.002], [.016, y + R + .005, -.002], [.02, y + R - .006, -.002]], .0024, 10); for (const [x, q] of [[-.018, .008], [.016, -.012]]) s.zyl('weckergold', .006, .008, x, y + q, -.031, { ...tief, n: 20 });
} };
MODELLE.bleiklotz = { baue: s => { s.kasten('bleigrau', .05, .075, .026, 0, .0375, 0).kasten('bleigrau', .046, .03, .024, .002, .09, -.002); }, schatten: [.4] };
MODELLE.glasroellchen = { baue: s => { lage(s, [0, .0135, 0], [0, 0, PI / 2 - .1], q => { drehteil(q, 'beckenglas', [[.0001, -.026], [.011, -.026], [.0125, -.023], [.0125, .02], [.009, .026]], 0, 0, 0, 0, 0, 0, 30); for (const y of [-.024, .02]) q.dazu('beckenkante', new THREE.TorusGeometry(.0122, .0012, 8, 30).rotateX(PI / 2), 0, y, 0); }); }, schatten: [.2] };
MODELLE.papiertuete = { baue: s => { s.dazu('amtuete', rundkasten(.105, .006, .15, .002), 0, .0035, 0).kasten('papier', .08, .0012, .12, 0, .0075, .004, 0, .05, 0).kasten('schwarz', .022, .009, .01, .046, .008, .05); }, blick: 1, schatten: [.3] };
MODELLE.papierblaetter = { baue: s => { for (const i of reihe(4)) s.kasten(i === 1 ? 'slheftgruen' : 'papier', .15, .0011, .19, .006 * sin(i * 2.4), .001 + i * .0013, .004 * cos(i * 3), 0, .07 * sin(i * 1.7), 0); }, blick: 1.1, schatten: [.3] };
