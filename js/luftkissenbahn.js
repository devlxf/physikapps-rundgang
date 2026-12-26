// Luftkissenbahn PHYWE 11202.88 mit Schlitten, Steckelementen, Gebläse 11206.93 und
// Druckschlauch, nachgebaut nach der Bedienungsanleitung und den Fotos aus A315.
// Die Bahn: Vierkantrohr 63 × 63 mm, 2 m lang, auf der Kante liegend, zwei Lochreihen je
// Gleitfläche und zwei gegenläufige Maßstäbe. In A315 steht sie hochkant neben dem
// Hängeschrank; impulsversuch.js baut sie in A314 über zwei Tische auf.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, seiten, reihe, tief, quer, ring, bild } from './nachbau.js';
import { drehknopf } from './versuchsaufbau.js';
import { timerort, timer } from './timer.js';
import { freistehend } from './freistehend.js';
import * as lehr from './lehrmittel.js';
import { lage, stecker4, gummigabel, scheibe } from './mechanikteile.js';

const PI = Math.PI, R2 = Math.SQRT1_2;
export const ROHR = .063, MITTE = .0955, FIRST = MITTE + ROHR * R2;   // Rohrmitte und Oberkante über dem Tisch
export const STECK = FIRST + .0105;                                   // Höhe der 4-mm-Buchsen in der Firstleiste

const skala = m => ({ roughness: .34, metalness: .55, map: () => leinwand(4096, 256, (g, b, h) => {
  g.fillStyle = '#c6cacd'; g.fillRect(0, 0, b, h); g.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 60; i++) g.fillRect(0, (i * 97) % h, b, 1); const px = b / 1000;
  g.fillStyle = '#17191c'; for (let i = 0; i < 1000; i++) { const l = i % 10 ? i % 5 ? 13 : 19 : 27; g.fillRect(i * px - .6, h - 26 - l, i % 10 ? 1.2 : 1.8, l); } for (let i = m ? 0 : 1; i < 100; i++) schrift(g, m * 100 + i, i * 10 * px + (i ? 0 : 14), h - 66, 17, '#17191c', 600);
  for (const [y, v] of [[78, 0], [132, .5]]) for (let i = 0; i < 50; i++) { const x = (i + .25 + v) * 20 * px; g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(x, y + 1.6, 3.4, 0, 7); g.fill(); g.fillStyle = '#0b0c0d'; g.beginPath(); g.arc(x, y, 2.7, 0, 7); g.fill(); }
}) });
neueMaterialien({
  lkskala0: skala(0), lkskala1: skala(1), schlittenschwarz: { color: '#1d1f22', roughness: .36, metalness: .5 }, schlauchgrau: { color: '#7d868c', roughness: .55 }, muffegrau: { color: '#8f989d', roughness: .5 },
  geblaesegrau: { color: '#cfd1cc', roughness: .5 }, spulenblau: { color: '#26365f', roughness: .45 }, eisen: { color: '#6d7176', roughness: .42, metalness: .8 }, kastencreme: { color: '#e9e4d2', roughness: .5 },
  geblaesefront: { roughness: .48, map: () => leinwand(900, 860, (g, b, h) => { g.fillStyle = '#d3d5d0'; g.fillRect(0, 0, b, h); schrift(g, 'Gebläse', 62, 78, 34, '#1c1f22', 600, 'left'); schrift(g, '11206.93', b - 62, 78, 30, '#1c1f22', 600, 'right'); g.strokeStyle = '#1c1f22'; g.lineWidth = 5; for (let i = 0; i <= 6; i++) { const a = (-135 + i * 45) * PI / 180, x = 450 + Math.sin(a) * 100, y = 335 - Math.cos(a) * 100; strich(g, x, y, 450 + Math.sin(a) * 122, 335 - Math.cos(a) * 122); schrift(g, i, 450 + Math.sin(a) * 158, 335 - Math.cos(a) * 158, 40, '#1c1f22', 600); } }) },
  spulentext: { roughness: .5, map: () => leinwand(256, 256, g => { g.fillStyle = '#26365f'; g.fillRect(0, 0, 256, 256); schrift(g, '400 Wdg.', 128, 128, 46, '#e8ebf0', 700); }) },
  schlittennr1: { roughness: .5, map: () => leinwand(128, 128, g => { g.fillStyle = '#d63a2f'; g.fillRect(0, 0, 128, 128); schrift(g, 1, 64, 70, 104, '#ffffff', 800); }) }, schlittennr2: { roughness: .5, map: () => leinwand(128, 128, g => { g.fillStyle = '#2b6fc4'; g.fillRect(0, 0, 128, 128); schrift(g, 2, 64, 70, 104, '#ffffff', 800); }) },
});

// ---------------------------------------------------------------- Bahn: längs x, Mitte bei x = 0, Füße auf y = 0
export const BAND = { links: -.949, rechts: .9495 };                  // Ruhelage der Gummibänder an den Enden
export function bahn(s, { spule = true, band = true, fuesse = true } = {}) {
  s.kasten('alu', 2.08, .003, .06, 0, .0515, 0); for (const v of seiten) s.kasten('alu', 2.08, .028, .003, 0, .064, v * .0285); s.kasten('alublank', 2, ROHR, ROHR, 0, MITTE, 0, PI / 4);
  for (const v of seiten) for (const m of [0, 1]) { const g = new THREE.PlaneGeometry(1, .0615).rotateX(-PI / 4); if (v < 0) g.rotateY(PI); const d = ROHR / 2 * R2 + .0002; s.dazu('lkskala' + m, g, v * (m - .5), MITTE + d, v * d); }
  s.zyl('schwarz', .02, .001, -1.0004, MITTE, 0, { ...quer, n: 34 }).kasten('alublank', .003, ROHR, ROHR, 1.0015, MITTE, 0, PI / 4); for (const i of reihe(7)) { s.zyl('metall', .005, .004, -.96 + i * .32, .049, 0, { n: 18 }); for (const v of seiten) s.zyl('schwarz', .0042, .0012, -.96 + i * .32, .064, v * .0304, { rx: PI / 2, n: 16 }); }
  // Dreipunktauflage: links zwei Stellschrauben, rechts ein fester Fuß
  if (fuesse) s.kasten('alu', .034, .012, .18, -.82, .044, 0).zyl('schwarz', .013, .038, .82, .0195, 0, { n: 26 }).kasten('alu', .034, .012, .05, .82, .044, 0); if (fuesse) for (const v of seiten) s.zyl('metall', .004, .05, -.82, .026, v * .078, { n: 14 }).zyl('schwarz', .014, .01, -.82, .056, v * .078, { n: 10 }).zyl('schwarz', .011, .006, -.82, .003, v * .078, { n: 24 });
  // Reiter am Anfang mit Eisenkern der Startvorrichtung, am Ende mit Anschlag; beide tragen eine Gabel mit Gummiband
  for (const [x, v] of [[-.988, 1], [.989, -1]]) { s.kasten('alu', .016, .034, .03, x, FIRST + .009, 0); for (const w of seiten) s.kasten('alu', .016, .004, .04, x, FIRST - .013, w * .017, w * PI / 4).zyl('metall', .003, .012, x, FIRST - .022, w * .034, { rx: w * PI / 4, n: 12 }); gummigabel(s, x + v * .0125, STECK, v, band); }
  s.zyl('eisen', .009, .1, -1.04, STECK, 0, { ...quer, n: 26 }); if (spule) spulenkoerper(s, -1.052, STECK - .034);
}
export function spulenkoerper(s, x = 0, y = 0, z = 0) { // 400 Windungen, auf den Eisenkern geschoben
  for (const v of seiten) s.kasten('spulenblau', .004, .068, .068, x + v * .026, y + .034, z); s.kasten('kupfer', .048, .056, .056, x, y + .034, z).kasten('spulenblau', .05, .012, .068, x, y + .066, z); bild(s, 'spulentext', .036, .036, x, y + .034, z + .0286); for (const v of seiten) s.zyl(v < 0 ? 'blau' : 'rot', .005, .008, x + v * .014, y + .075, z, { n: 18 });
}

// ---------------------------------------------------------------- Steckelemente: x = Stirnseite des Schlittens, v = Richtung nach außen
export const element = {
  halter(s, x, y, v) { stecker4(s, x + v * .003, y, -v); s.kasten('eisen', .004, .032, .012, x + v * .005, y, 0); for (const w of seiten) s.kasten('eisen', .009, .007, .012, x + v * .0095, y + w * .0125, 0); },
  gabel(s, x, y, v) { gummigabel(s, x + v * .004, y, v, false); },
  platte(s, x, y, v) { stecker4(s, x + v * .002, y, -v); s.kasten('alublank', .002, .026, .026, x + v * .0035, y, 0); },
  nadel(s, x, y, v) { stecker4(s, x + v * .003, y, -v); s.dazu('metall', new THREE.ConeGeometry(.0016, .026, 14), x + v * .017, y, 0, 0, 0, -v * PI / 2); },
  roehrchen(s, x, y, v) { stecker4(s, x + v * .003, y, -v); s.zyl('alublank', .0058, .017, x + v * .0128, y, 0, { ...quer, n: 26 }).zyl('knete', .0049, .0012, x + v * .0214, y, 0, { ...quer, n: 24 }); },
};
// Schlitten 11202.02: Dach aus schwarzem Aluminium, 130 mm lang, Firstleiste mit drei Buchsen, zwei Stifte für Schlitzgewichte.
// y = 0 ist die Oberkante der Bahn
export function schlitten(s, { nr = 0, blende = 0, gewichte = 0, links, rechts } = {}) {
  for (const v of seiten) { s.kasten('schlittenschwarz', .13, .0028, .062, 0, (-.031 + .0026) * R2, v * (.031 + .0026) * R2, v * PI / 4).kasten('schlittenschwarz', .13, .005, .005, 0, -.0405, v * .046, v * PI / 4); lage(s, [0, (-.031 + .004) * R2, v * (.031 + .004) * R2], [v * PI / 4, 0, 0], q => { q.zyl('metall', .0019, .024, 0, .012, 0, { n: 12 }); for (const i of reihe(gewichte)) scheibe(q, 50, .0008 + i * .0077, i * 2 + v); }); }
  s.kasten('schlittenschwarz', .13, .016, .013, 0, .0085, 0); const y = STECK - FIRST; for (const v of seiten) s.zyl('metall', .0036, .0006, v * .0651, y, 0, { ...quer, n: 18 }).zyl('schwarz', .002, .0008, v * .0652, y, 0, { ...quer, n: 12 }); s.zyl('metall', .0036, .0006, 0, .0166, 0, { n: 18 });
  if (blende) s.zyl('metall', .002, .01, 0, .02, 0, { n: 12 }).kasten('blende', .022, .007, .01, 0, .0205, 0).kasten('blende', blende, .05, .0012, 0, .047, 0);
  if (nr) { const g = new THREE.PlaneGeometry(.02, .02).rotateX(-PI / 4); s.dazu('schlittennr' + nr, g, -.048, (-.02 + .0042) * R2, (.02 + .0042) * R2); }
  if (links) element[links](s, -.065, y, -1); if (rechts) element[rechts](s, .065, y, 1);
}

// ---------------------------------------------------------------- Gebläse, Schlauch, Lichtschranke auf Stativ, Zeitmesser
export const GEBLAESE = { b: .225, h: .214, t: .225, knopf: [0, .131], aus: [.004, .052], schalter: [-.084, .063] };
export function geblaese(s, x = 0, z = 0, stand = false) {
  const { b, h, t, aus, schalter } = GEBLAESE, y = .008, f = z + t / 2; s.kasten('geblaesegrau', b, h - .034, t - .006, x, y + (h - .034) / 2, z - .003).kasten('schwarz', b - .008, .026, t - .02, x, y + h - .021, z - .004).kasten('geblaesegrau', .004, h, t, x - b / 2 + .002, y + h / 2, z).kasten('geblaesegrau', .004, h, t, x + b / 2 - .002, y + h / 2, z); for (const i of reihe(14)) s.kasten('anthrazit', b - .05, .002, .004, x, y + h - .0075, z - .08 + i * .012);
  bild(s, 'geblaesefront', b, b * 860 / 900, x, y + h / 2, f + .0004); for (const v of seiten) for (const w of seiten) s.zyl('schwarz', .009, .008, x + v * .09, .004, z + w * .09, { n: 20 });
  s.zyl('metall', .0168, .03, x + aus[0], y + aus[1], f + .014, { ...tief, n: 34, offen: true }).zyl('schwarz', .0162, .002, x + aus[0], y + aus[1], f + .004, { ...tief, n: 30 }).kasten('schwarz', .027, .021, .003, x + schalter[0], y + schalter[1], f + .001).kasten('rot', .022, .016, .006, x + schalter[0], y + schalter[1], f + .003, 0, .16);
  if (!stand) drehknopf(s, x + GEBLAESE.knopf[0], y + GEBLAESE.knopf[1], f, .017, 'hellgrau');
}
// Geriffelter Schlauch entlang der Punkte p
export function wellschlauch(p, r = .0185, dr = .0021, teilung = .0062) {
  const c = new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q)), false, 'centripetal'), l = c.getLength(), n = Math.round(l / teilung) * 4, m = 18, F = c.computeFrenetFrames(n, false), pos = [], nor = [], ix = [], P = new THREE.Vector3(), N = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { c.getPointAt(i / n, P); const k = [1, .3, -1, .3][i % 4], R = r + dr * k * .5; for (let j = 0; j < m; j++) { const a = j / m * 2 * PI; N.copy(F.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(F.binormals[i], Math.sin(a)); pos.push(P.x + N.x * R, P.y + N.y * R, P.z + N.z * R); nor.push(N.x, N.y, N.z); if (i < n) { const q = i * m + j, w = i * m + (j + 1) % m; ix.push(q, w, q + m, w, w + m, q + m); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
// Gabellichtschranke, Öffnung nach unten, an einem Stativ hinter der Bahn; x = 0 ist der Lichtstrahl, s/z = 0 die Bahnmitte
export const STRAHL = FIRST + .043;
export function schranke(s, nr) {
  const y = STRAHL + .028; lage(s, [0, y, -.041], [0, -PI / 2, 0], a => lage(a, [0, 0, 0], [0, 0, -PI / 2], q => MODELLE.m_gabel.baue(q, 0, {}))); s.dazu('schlittennr' + nr, new THREE.PlaneGeometry(.014, .014), 0, y + .012, .0383);
  s.zyl('kunstschwarz', .034, .034, 0, .017, -.165, { n: 44 }).zyl('schwarz', .036, .004, 0, .002, -.165, { n: 44 }).zyl('chrom', .005, .285, 0, .16, -.165, { n: 22 }).kasten('muffengrau', .026, .026, .028, 0, y + .012, -.165).zyl('klemmschwarz', .008, .01, .022, y + .012, -.165, { ...quer, n: 8 }).zyl('chrom', .0045, .115, 0, y + .012, -.103, { ...tief, n: 18 }).kasten('klemmschwarz', .018, .018, .012, 0, y + .012, -.047);
}
export const ZEITMESSER = { hoch: .058, vorn: .0545 };
export { timerort, timer };

// ---------------------------------------------------------------- Einzeln zum Ansehen und Abstellen
const M = (name, baue, mehr = {}) => { MODELLE[name] = { baue, schatten: [.36], ...mehr }; }, AUF = .0465;
// Zeitmesser aus A314-4: ein einzelner und zwei aufeinander (im Schrank stehen sie gestapelt)
M('timer21', s => timer(s, false, true), { schatten: [.45] }); M('timer21paar', s => { timer(s, false, true); lage(s, [.004, .13, -.003], [0, .02, 0], q => timer(q, false, true)); }, { schatten: [.45] });
M('lkbahn', s => bahn(s, { spule: false }), { laengs: true, heim: { hoch: 1.04, z: PI / 2 }, schatten: [.4] });
// Hochkant wie auf dem Foto: Der First zeigt zur Tür, das U-Profil zum Schrank. Unten ein Holzklotz (Annahme),
// die Füße sind abgeschraubt, sonst steckten sie im Schrank
export const KLOTZ = .2; M('lkbahnhoch', s => { s.kasten('holzhell', .11, KLOTZ, .11, MITTE, KLOTZ / 2, 0); lage(s, [0, KLOTZ + 1.04, 0], [0, 0, -PI / 2], q => bahn(q, { spule: false, band: false, fuesse: false })); });
M('lkschlitten', (s, _, o) => lage(s, [0, AUF, 0], [0, 0, 0], q => schlitten(q, o))); M('lkhalter', s => element.halter(s, 0, .016, 1)); M('lkblende25', s => s.kasten('blende', .025, .05, .0012, 0, .031, 0).kasten('blende', .02, .006, .012, 0, .004, 0).zyl('metall', .0018, .01, 0, .003, 0, { n: 10 })); M('lkspule', s => spulenkoerper(s));
M('lkgeblaese', s => geblaese(s), { schatten: [.5] });
M('lkschlauch', s => { const p = reihe(64).map(i => { const a = i / 63 * 4.4 * PI, r = .125 + .012 * Math.sin(i * .9); return [r * Math.cos(a), .021 + i / 63 * .062 + .006 * Math.sin(i * 1.7), r * .8 * Math.sin(a)]; }); s.dazu('schlauchgrau', wellschlauch(p), 0, 0, 0); for (const [i, k] of [[0, 1], [63, 62]]) { const a = new THREE.Vector3(...p[i]), b = new THREE.Vector3(...p[k]).sub(a).normalize().multiplyScalar(-.05).add(a); s.rohr('muffegrau', [p[i], [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2], b.toArray()], .0205, 24); } }, { schatten: [.4] });

// ---------------------------------------------------------------- A315: Bahn hochkant neben dem Hängeschrank, Gebläse und Schlauch darin
export function stelleBahnAuf(app) {
  const u = ['luftkissen', 'luftkissen2'];
  const t = freistehend(app, { modell: 'lkbahn', daheim: 'lkbahnhoch', name: 'Luftkissenbahn PHYWE 11202.88', raum: 'A315', ort: [6.955, 0, 14.485], u, lkbahn: true });
  const nimm = (platz, modell) => { const q = lehr.teile.find(t => t.bogen.bild === '120736' && t.platz === platz); if (q) { if (modell) q.modell = modell; q.lkbahn = true; } }; nimm(9, 'lkgeblaese'); nimm(8, 'lkschlauch'); nimm(0); return t;
}
