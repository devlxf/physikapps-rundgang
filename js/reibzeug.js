// A313-3: Reibzeug und der Inhalt der Sichtkästen nach dem Foto der geöffneten Kästen (026, 141559) und der Schrankfotos 122113 und 122116.
// Das Fell besteht aus vielen Lagen übereinander: Jede Lage zeigt nur die Haare, die so hoch reichen. So sieht man einzelne Haare,
// und die Grafikkarte kann sie bewegen (js/material.js, Angabe „haar“).
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien, leinwand, fellbewegung, zufall } from './material.js';
import { kugel, ring, bild, seiten, reihe, tief, quer, schrift } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { rundkasten } from './moebel.js';
import * as lehr from './lehrmittel.js';
import { GERAEUSCH } from './ton.js';

const { PI, sin, cos, abs, exp, min, max, hypot, atan2, sqrt } = Math, flach = PI / 2, LAGEN = 15, LANG = .017;
// Flecken wie beim Original: weiß mit braunen und schwarzbraunen Inseln
const FLECKEN = [[.16, .3, .13, 0], [.24, .75, .1, 1], [.42, .22, .12, 1], [.47, .62, .15, 0], [.66, .36, .1, 0], [.74, .78, .12, 1], [.9, .4, .07, 0]];
const fellfarbe = () => leinwand(1024, 512, (g, b, h) => {
  g.fillStyle = '#e6ddca'; g.fillRect(0, 0, b, h); const z = zufall(23);
  for (const [x, y, r, f] of FLECKEN) for (let i = 0; i < 9; i++) { const X = (x + (z() - .5) * r * 1.3) * b, Y = (y + (z() - .5) * r * 2) * h, R = r * b * (.35 + z() * .35), l = g.createRadialGradient(X, Y, 0, X, Y, R), c = f ? '96,66,42' : '58,41,30'; l.addColorStop(0, `rgba(${c},.8)`); l.addColorStop(.6, `rgba(${c},.5)`); l.addColorStop(1, `rgba(${c},0)`); g.fillStyle = l; g.fillRect(X - R, Y - R, 2 * R, 2 * R); }
  for (let i = 0; i < 9000; i++) { g.strokeStyle = z() < .5 ? `rgba(255,248,232,${z() * .3})` : `rgba(44,30,20,${z() * .28})`; g.lineWidth = 1 + z(); const x = z() * b, y = z() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5 + z() * 9, y + (z() - .5) * 6); g.stroke(); }
}, { wiederholen: true });
const fellhoehe = () => { const t = leinwand(1024, 512, (g, b, h) => { g.fillStyle = '#1c1c1c'; g.fillRect(0, 0, b, h); const z = zufall(5), art = Array.from({ length: 40 }, () => [z() * b, z() * h, .55 + z() * .45]); for (let i = 0; i < 30000; i++) { const x = z() * b, y = z() * h; let d = 1e9, k = 1; if (i % 3 === 0) for (const [X, Y, f] of art) { const e = (X - x) ** 2 + (Y - y) ** 2; if (e < d) { d = e; k = f; } } const w = Math.round(255 * min(1, (.35 + z() * .65) * k)); g.fillStyle = `rgb(${w},${w},${w})`; g.beginPath(); g.ellipse(x, y, 1.9 + z() * 1.2, 1.2 + z() * .7, 0, 0, 7); g.fill(); } }, { wiederholen: true }); t.colorSpace = THREE.NoColorSpace; return t; };
neueMaterialien({
  fellhaar: { map: fellfarbe, haar: fellhoehe, roughness: .82, side: THREE.DoubleSide },
  rzPappe: { color: '#b89f74', roughness: .9 }, rzRot: { color: '#b3282c', roughness: .4 }, rzWatte: { color: '#f3f5f8', roughness: 1 }, rzLametta: { color: '#c9c43a', roughness: .5 }, rzPapier: { color: '#efece0', roughness: .85, side: THREE.DoubleSide }, rzLeder: { color: '#e3cc97', roughness: .85, side: THREE.DoubleSide }, rzTuch: { color: '#ece9df', roughness: .95, side: THREE.DoubleSide },
  rzTuete: { color: '#eef3f6', roughness: .12, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide, spiegelstaerke: 1.4, glasrand: .5, glanz: true }, rzPvc: { color: '#33302f', roughness: .35 }, rzKupfer: { color: '#5d3b2c', roughness: .4, metalness: .35 }, rzKork: { color: '#a77a4c', roughness: .9 }, rzSpaene: { color: '#6c6660', roughness: .95 }, rzGruen: { color: '#1f5558', roughness: .4 }, rzKabelgelb: { color: '#d8d64a', roughness: .5 },
  rzSchild: { map: () => leinwand(300, 60, (g, b, h) => { g.fillStyle = '#17393d'; g.fillRect(0, 0, b, h); schrift(g, 'REIBZEUG', b / 2, h / 2 + 2, 42, '#e9efe9', 700); }), roughness: .4 },
  rzLoch: { map: () => leinwand(256, 256, (g, b, h) => { g.fillStyle = '#e4dbc2'; g.fillRect(0, 0, b, h); g.fillStyle = '#a98f66'; for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(14 + i * 21 + (j % 2) * 10, 12 + j * 21, 3.4, 0, 7); g.fill(); } }), roughness: .5 },
  rzHinweis: { map: () => leinwand(220, 180, (g, b, h) => { g.fillStyle = '#f2efe6'; g.fillRect(0, 0, b, h); g.fillStyle = '#c23335'; g.fillRect(0, 0, 90, h); g.fillStyle = '#26282a'; g.beginPath(); g.arc(46, 60, 30, 0, 7); g.fill(); for (let i = 0; i < 9; i++) g.fillRect(104, 20 + i * 17, 60 + (i * 37) % 44, 6); }), roughness: .6 },
});

// Umriss eines Fellstücks: l lang, b breit; schwanz: Anteil am rechten Ende, der schmal ausläuft. frisch: diese Haare folgen dem Reiben
export function fell(s, { l = .24, b = .125, schwanz = 0, stab = 0, frisch = false, haar = LANG, x = 0, y = 0, z = 0, dreh = 0, neig = 0, knick = 0 } = {}) {
  const n = 34, m = 18, P = [], N = [], U = [], I = [], breit = u => { const t = (u + 1) / 2; if (schwanz && t > 1 - schwanz) { const q = (t - 1 + schwanz) / schwanz; return .2 + .22 * exp(-q * 7) - .12 * q ** 6; } const e = schwanz ? min(1, (1 - schwanz - t) * 9 + .42) : sqrt(max(0, 1 - max(0, u) ** 6)); return max(.12, sqrt(max(0, 1 - min(0, u) ** 6)) * e * (.86 + .1 * sin(u * 5.2 + 1) + .07 * sin(u * 11))); };
  const boden = (u, v) => { const X = u * l / 2, w = breit(u), Z = v * w * b / 2 + .012 * sin(u * 3.1) * b * 4 * (schwanz ? 1 : .3) + knick * X * X * 8, rand = 1 - (1 - min(1, (1 - abs(v)) * 3)) ** 2, h = .0015 + rand * (.006 + .003 * sin(u * 7 + v * 2) + .0025 * sin(v * 5 - u * 4)) + stab * exp(-((Z / .017) ** 2)); return [X, h, Z]; };
  for (let k = 0; k < LAGEN; k++) { const h = k / (LAGEN - 1), start = P.length / 3; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
    const u = i / n * 2 - 1, v = j / m * 2 - 1, [X, Y, Z] = boden(u, v), e = .02, [ax, ay, az] = boden(min(1, u + e), v), [bx, by, bz] = boden(u, min(1, v + e)), [cx, cy, cz] = boden(max(-1, u - e), v), [dx, dy, dz] = boden(u, max(-1, v - e));
    const T = [ax - cx, ay - cy, az - cz], B = [bx - dx, by - dy, bz - dz]; let g = [B[1] * T[2] - B[2] * T[1], B[2] * T[0] - B[0] * T[2], B[0] * T[1] - B[1] * T[0]]; const L = hypot(...g) || 1; g = g.map(q => q / L); if (g[1] < 0) g = g.map(q => -q); const auss = [abs(u) ** 5 * Math.sign(u) * .9, 0, abs(v) ** 4 * Math.sign(v) * .9]; g = g.map((q, c) => q + auss[c]); const q = hypot(...g); g = g.map(c => c / q);
    const wirbel = sin(u * 6 + v * 3) * .4, w = haar * (.75 + .35 * sin(u * 9 + v * 6) ** 2), hh = h * h; P.push(X + g[0] * w * h + haar * .62 * hh, max(.0004, Y + g[1] * w * h - haar * .3 * hh), Z + g[2] * w * h + haar * wirbel * hh); N.push(...g); U.push((i / n) * .999 + k, (j / m) * .998 + .001 + (frisch ? 2 : 0));
    if (i < n && j < m) { const a = start + j * (n + 1) + i; I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); s.dazu('fellhaar', g, x, y, z, neig, dreh, 0); return s;
}
MODELLE.katzenfell = { baue: (s, stufe, o = {}) => {
  if (o.klein) return fell(s, { l: .11, b: .07, haar: .013 });
  if (o.imKasten) { fell(s, { l: .15, b: .085 }); return fell(s, { l: .1, b: .07, x: .02, y: .012, z: .01, dreh: 2.4 }); } // zusammengelegt
  if (!stufe) return fell(s, { l: .34, b: .135, schwanz: .3 });
  s.zyl('rzPvc', .0075, .36, 0, .0085, 0, { ...quer, n: 26 }); fell(s, { l: .15, b: .13, stab: .0165, frisch: true }); // das Fell liegt als Falte über dem Stab
}, stufen: ['Fell ausbreiten', 'Stab mit dem Fell reiben'], schatten: [.35], blick: .5 };
// Fensterleder: weiches Tuch mit Falten
const lappen = (s, m, l, b, f = 1, x = 0, y = 0, z = 0, dreh = 0) => { const g = new THREE.PlaneGeometry(l, b, 22, 16).rotateX(-flach), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i); p.setXYZ(i, X + .006 * sin(Z * 70), .006 * f + f * (.005 * sin(X * 95 + Z * 30) + .004 * sin(Z * 120 - X * 44) + .003 * sin(X * 210)), Z + .007 * sin(X * 60)); } g.computeVertexNormals(); s.dazu(m, g, x, y, z, 0, dreh, 0); return s; };
MODELLE.reibleder = { baue: s => { lappen(s, 'rzLeder', .15, .12, 1); lappen(s, 'rzLeder', .1, .06, 1.2, .012, .009, .008, .5); }, schatten: [.35] };

// ---------------------------------------------------------------- Kleinteile in den Kästen
const schale = (s, m, x, z, b, t, h, y = 0, w = .0022) => { s.kasten(m, b, w, t, x, y + w / 2, z); for (const a of seiten) s.kasten(m, w, h, t, x + a * (b - w) / 2, y + h / 2, z).kasten(m, b, h, w, x, y + h / 2, z + a * (t - w) / 2); };
const watte = (s, x, y, z, r) => { for (const i of reihe(9)) { const a = i * 2.4, q = r * .52 * sqrt(i / 9); const g = new THREE.SphereGeometry(r * (.62 - .03 * i), 18, 12), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const f = 1 + .13 * sin(p.getX(k) * 900 / r * .02 + i) * sin(p.getY(k) * 700 / r * .02 + 2 * i) + .06 * sin(p.getZ(k) * 1700 / r * .02); p.setXYZ(k, p.getX(k) * f, p.getY(k) * f * .85, p.getZ(k) * f); } g.computeVertexNormals(); s.dazu('rzWatte', g, x + cos(a) * q, y + r * .5 + (i % 3) * r * .14, z + sin(a) * q); } };
const tuete = (s, x, y, z, b, t, h, dreh = 0, inhalt = null) => lage(s, [x, y, z], [0, dreh, 0], q => { const form = (f, m) => { const g = new THREE.SphereGeometry(1, 30, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k = (Math.abs(X) ** 6 + Math.abs(Z) ** 6) ** (1 / 6) || 1, e = hypot(X, Z) / k, r = 1 + .06 * sin(X * 9 + Z * 7) * sin(Z * 11 - Y * 5); p.setXYZ(i, X * e * b / 2 * f * r, h / 2 + Y * h / 2 * f * (1 + .22 * sin(X * 8 + 1) * sin(Z * 6)), Z * e * t / 2 * f * r); } g.computeVertexNormals(); q.dazu(m, g); }; if (inhalt) form(.82, inhalt); form(1, 'rzTuete'); q.kasten('rot', b * .94, .0008, .0016, 0, h * .52, -t * .485); });
const streifen = (s, x, y, z, b, t, n, m = 'rzPapier', dick = .0055, l = .09) => { const f = zufall(31); for (const i of reihe(n)) { const g = new THREE.PlaneGeometry(dick, l, 1, 12).rotateX(-flach), p = g.attributes.position, a = f() * 5, k = 14 + f() * 26, hh = .006 + f() * .012; for (let j = 0; j < p.count; j++) { const Z = p.getZ(j); p.setXYZ(j, p.getX(j) + .012 * sin(Z * k + a), hh * (1 + sin(Z * k * 1.4 + a)), Z * .85); } g.computeVertexNormals(); s.dazu(m, g, x + (f() - .5) * b, y + f() * .022, z + (f() - .5) * t, 0, f() * 6.3, 0); } };
const banane = (s, m, x, y, z, w) => lage(s, [x, y, z], [0, w, 0], q => q.zyl(m, .0043, .026, 0, 0, 0, { ...tief, n: 14 }).zyl('chrom', .0019, .015, 0, 0, .02, { ...tief, n: 10 }));
const klemme = (s, x, y, z, w) => lage(s, [x, y, z], [0, w, .2], q => { q.kasten('chrom', .008, .009, .036, 0, .006, 0, .1, 0, 0).kasten('chrom', .008, .003, .022, 0, .013, -.012, -.35, 0, 0).zyl('chrom', .0045, .009, 0, .008, -.002, { ...quer, n: 14 }).zyl('metall', .003, .012, 0, .004, .024, { ...tief, n: 12 }); });
const kabelring = (s, m, x, y, z, r, n = 4, d = .0014) => { for (const i of reihe(n)) ring(s, m, r * (1 - .05 * i), d, x + .003 * sin(i * 2), y + i * d * 1.4, z + .003 * cos(i * 3), flach + .06 * sin(i * 2), .05 * cos(i), 0); };
const stab = (s, m, r, l, x, y, z, w, n = 16) => s.zyl(m, r, l, x, y, z, { rx: flach, rz: w, n });

// Was fest im Kasten liegt; die herausnehmbaren Geräte setzt js/elektrostatik.js dazu
export function kastenfuellung(s, platz, B, T) {
  if (platz === 12) {
    schale(s, 'rzPappe', -.075, -.108, .14, .108, .046, .006); tuete(s, -.08, .01, -.108, .115, .085, .034, .06, 'rzSpaene'); s.kasten('papier', .034, .0008, .05, -.03, .046, -.104, .1, .1, 0);
    schale(s, 'rzPappe', .078, -.112, .146, .1, .046, .006); watte(s, .062, .012, -.108, .036); s.rohr('rzKabelgelb', [[.05, .056, -.09], [.07, .06, -.1], [.1, .03, -.09], [.12, .012, -.12]], .0009, 14, 6);
    s.zyl('chrom', .002, .15, -.135, .055, -.055, { rx: flach - .25, n: 12 }).zyl('rot', .003, .02, -.135, .076, -.13, { rx: flach - .25, n: 12 }); streifen(s, -.08, .012, -.028, .06, .04, 46, 'rzLametta', .0022, .05);
    schale(s, 'rzRot', .055, -.012, .17, .088, .052, .006, .003); kugel(s, 'chrom', .0135, .118, .045, -.005, 26); s.kasten('leiste', .055, .012, .018, .02, .016, .012, 0, .1, 0).zyl('hfWeiss', .006, .03, .0, .03, -.022, { ...quer, n: 18 });
    schale(s, 'rzPappe', -.092, .088, .118, .155, .05, .006); fell(s, { l: .1, b: .08, haar: .013, x: -.09, y: .012, z: .11, dreh: .7 }); streifen(s, -.092, .024, .08, .085, .1, 34);
    schale(s, 'rzPappe', .075, .066, .13, .058, .046, .006); fell(s, { l: .085, b: .045, haar: .012, x: .07, y: .022, z: .066, dreh: .2 }); lappen(s, 'rzTuch', .07, .04, 1, .1, .034, .06, .3);
    s.dazu('rzRot', rundkasten(.045, .05, .1, .004, 3), -.006, .032, .066); bild(s, 'rzHinweis', .036, .03, -.006, .0575, .066, -flach, 0, 0); s.dazu('grau', rundkasten(.04, .055, .06, .004, 3), -.004, .034, .14); s.zyl('schwarz', .008, .006, -.004, .064, .14, { n: 18 });
    for (const [x, m] of [[.056, 'rzRot'], [.115, 'papier']]) { s.dazu('rzTuete', rundkasten(.052, .05, .056, .003, 3), x, .045, .128).kasten(m, .055, .012, .058, x, .014, .128); for (const v of seiten) s.zyl('chrom', .0026, .022, x + v * .012, .078, .128, { n: 12 }); kugel(s, 'chrom', .0045, x, .034, .13, 14); }
  } else if (platz === 14) {
    for (const [x, z, w] of [[-.036, .13, .4], [-.008, .124, -.5], [.026, .132, .2], [.047, .11, 1.1]]) klemme(s, x, .01, z, w);
    for (const [x, z, h] of [[-.045, .02, .03], [-.012, .045, .034]]) s.zyl('rzKork', .015, h, x, .011 + h / 2, z, { n: 26, r2: .0135 }).zyl('chrom', .0035, .03, x, .018 + h, z, { n: 14 });
    s.zyl('rzKork', .013, .036, .02, .022, .06, { rx: flach, rz: .7, n: 24 }).dazu('rzPvc', rundkasten(.052, .042, .06, .003, 4), .04, .031, -.05).kasten('chrom', .06, .0016, .05, .036, .06, -.03, .25, .3, .2); s.zyl('chrom', .021, .008, -.045, .04, -.055, { rx: flach - .5, n: 36 }).zyl('chrom', .0165, .012, -.016, .024, -.028, { rx: .5, n: 32 });
    for (const [i, m] of ['rot', 'schwarz', 'blau', 'rot'].entries()) banane(s, m, -.05 + i * .02, .016, .085 - (i % 2) * .012, i * .9); for (const i of reihe(15)) ring(s, 'chrom', .0032, .0007, -.052 + .004 * sin(i * .9), .013 + (i % 2) * .001, -.14 + i * .0052, i % 2 ? flach : 0, i % 2 ? 0 : flach, 0); kabelring(s, 'schwarz', .03, .014, -.118, .026, 5);
  } else if (platz === 15) {
    for (const i of reihe(2)) s.kasten('esKlar', .165, .003, .034, 0, .072 + i * .005, -.045 + i * .003, .03, 0, 0); tuete(s, .02, .008, -.115, .12, .08, .045, .2, 'rzTuch');
    schale(s, 'rzPappe', -.022, .04, .13, .14, .05, .006); s.kasten('rzPappe', .0022, .044, .136, -.014, .03, .04); kabelring(s, 'papier', -.052, .02, .05, .025, 6, .0013); s.zyl('papier', .016, .014, -.045, .03, .005, { rx: .4, n: 28 }).zyl('chrom', .003, .02, -.045, .036, .005, { rx: .4, n: 12 }); for (const [x, z, w] of [[-.066, .0, 1.2], [-.05, .085, 1.9], [-.03, .072, .6]]) banane(s, 'rot', x, .03, z, w);
    lage(s, [.043, .056, .108], [.42, 0, -.18], q => { q.zyl('chrom', .05, .006, 0, -.004, 0, { n: 60 }).zyl('rzLoch', .042, .0068, 0, -.004, 0, { n: 50 }); ring(q, 'chrom', .046, .0045, 0, .001, 0, flach); q.dazu('rzTuete', new THREE.CylinderGeometry(.044, .044, .02, 44, 1, true), 0, .009, 0).zyl('chrom', .0032, .016, 0, .006, 0, { n: 16 }); for (const i of reihe(4)) q.zyl('chrom', .003, .003, .046 * cos(i * flach + .6), .0055, .046 * sin(i * flach + .6), { n: 14 }); q.zyl('chrom', .0026, .05, .052, .004, -.024, { ...quer, n: 12 }); });
  } else if (platz === 16) {
    for (const [i, m, r, l] of [[0, 'rzPvc', .0055, .29], [1, 'rzPvc', .004, .26], [2, 'chrom', .0042, .27], [3, 'esKlar', .0055, .3], [4, 'esKlar', .0042, .28], [5, 'esKlar', .006, .27], [6, 'esKlar', .004, .3]]) stab(s, m, r, l, -.054 + i * .0175, .0125 + (i % 2) * .008, -.012 + (i % 3) * .008, (i - 3) * .014);
    s.kasten('rzPappe', .036, .003, .06, -.04, .03, -.02, .1, .1, 0).kasten('rzPappe', .04, .003, .05, .034, .032, .115, .12, -.1, 0); kabelring(s, 'rot', .034, .036, .115, .013, 3, .0007); watte(s, -.014, .022, .1, .021); s.zyl('metall', .0014, .12, -.012, .045, .05, { rx: flach + .16, rz: .3, n: 8 });
    for (const [x, z, w] of [[-.055, -.128, .4], [-.03, -.13, 1.2]]) klemme(s, x, .012, z, w); tuete(s, .012, .026, .02, .1, .13, .02, -.15);
  } else if (platz === 17) {
    stab(s, 'esKlar', .0048, .23, -.05, .013, .02, .18); stab(s, 'esKlar', .0048, .2, .062, .012, -.02, -.1); s.dazu('rzKupfer', new THREE.SphereGeometry(.018, 30, 14, 0, 2 * PI, 0, flach), .03, .03, -.125, 2.3, 0, 0); stab(s, 'esKlar', .0045, .19, .046, .02, -.03, .16); tuete(s, -.004, .012, .118, .13, .075, .022, .05, 'rzPvc');
  } else if (platz === 18) {
    lappen(s, 'rzLeder', .075, .07, 1.1, -.004, .02, .058, .5); lappen(s, 'rzTuch', .07, .06, 1, .008, .034, .05, -.3); lappen(s, 'rzLeder', .055, .05, 1, -.01, .046, .065, .9); tuete(s, 0, .012, -.045, .085, .085, .055, .2, 'rzTuch'); s.kasten('esKlar', .05, .0012, .06, .012, .06, .045, .35, .3, .1);
  }
}

// ---------------------------------------------------------------- Bewegung
let gerieben = null, uhr = 0, laut = 0; const alt = { da: false, w: 0, n: 0, p: new THREE.Vector3() }, tempo = new THREE.Vector3(), blick = new THREE.Vector3();
const winkelweg = d => atan2(sin(d), cos(d));
export function fellSchritt(dt, app) {
  const B = fellbewegung, wind = B.fellWind.value, t = lehr.hand?.modell === 'katzenfell' ? lehr.hand : null, r = lehr.teile.find(q => q.modell === 'katzenfell' && q.draussen && q.stufe === 1 && !q.versuch); let an = false; dt = min(dt, .05);
  // In der Hand schwingen die Haare der Drehung und dem Gehen hinterher
  if (t) { const k = app.kamera; k.getWorldDirection(blick); const w = atan2(blick.x, blick.z), n = Math.asin(max(-1, min(1, blick.y))); if (alt.da && dt) { const dreh = winkelweg(w - alt.w) / dt, nick = (n - alt.n) / dt, geh = alt.p.distanceTo(k.position) / dt; tempo.x += max(-3, min(3, dreh)) * dt * 9; tempo.y -= max(-3, min(3, nick)) * dt * 6; if (geh > .05) { tempo.z += min(2, geh) * dt * 5; tempo.y += sin(B.fellZeit.value * 9) * min(1.4, geh) * dt * 9; } } alt.da = true; alt.w = w; alt.n = n; alt.p.copy(k.position); } else alt.da = false;
  if (wind.lengthSq() + tempo.lengthSq() > 1e-5) { tempo.addScaledVector(wind, -70 * dt).multiplyScalar(exp(-5 * dt)); wind.addScaledVector(tempo, dt); wind.clampLength(0, 1); an = true; } else { wind.set(0, 0, 0); tempo.set(0, 0, 0); }
  // Reiben: Das Fell fährt den Stab entlang, danach stehen die Haare ab
  if (r !== gerieben) { gerieben = r; uhr = 0; laut = 0; B.fellStraeub.value = 0; B.fellSchub.value = 0; }
  if (r && uhr < 4) { uhr += dt; const a = min(1, uhr * 3) * min(1, max(0, (3 - uhr) * 2.5)), ph = uhr * 2 * PI * 1.35; B.fellSchub.value = .088 * sin(ph) * a; wind.x = -cos(ph) * a * .9; B.fellStraeub.value = min(1, max(0, uhr - .5) / 2.6); if (uhr < 2.8 && uhr >= laut) { laut += .74; GERAEUSCH.reibt(); } if (uhr >= 3.1 && uhr - dt < 3.1) app.melde?.('Der Kunststoffstab nimmt Elektronen auf und ist jetzt negativ geladen, das Fell positiv. Die Haare stoßen einander ab.', 6500); an = true; }
  if (an) { B.fellZeit.value += dt; app.unruhe?.(120); } return an;
}
