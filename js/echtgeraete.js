// Netz- und Messgeräte, die wirklich in unseren Schränken stehen, als fertige Bausteine für die Versuchsplätze:
//   sps            VOLTCRAFT SPS 1540PFC, weiß, 3 bis 15 V / 40 A (A315-1)
//   doppelnetz     VOLTCRAFT PS-2403D, zwei Ausgänge je 0 bis 40 V / 3 A (A314)
//   multimeter     VOLTCRAFT VC272 auf seinem Klappständer (A314-5)
//   leuchtanzeige  Universelles Messinstrument Physik von Leybold mit Sensorstecker (A315)
//   tesla          Teslameter U33110 mit Hallsonde (A315)
//   cassyanzeige   Mobile-CASSY 2 (A315-2, A314-5)
//   stoppuhr       elektronische Stoppuhr Timer 2-1 (A314-4)
//   energiezaehler Energiemesser für die Steckdose (A315)
//   zange          Stromzange TACKLIFE (A313-4)
//   widerstand     Schiebewiderstände 11 bis 4200 Ω (A313), der Schieber lässt sich ziehen
//   messkette      Elektrometer-Verstärker von Leybold und Demonstrations-Multimeter von Phywe (A313-2)
//   digitalwaage   KERN EMB (A315), die Schale liegt 4 cm hinter der Mitte
// Jede Buchse ist ein Punkt [x, y, z] mit steck(s, farbe): So zeichnet A.legen den Laborstecker in der Farbe des Kabels mit.
import * as THREE from 'three';
import { FRONT } from './fronten.js';
import { leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, tief } from './nachbau.js';
import { klemm, leuchten } from './versuchsaufbau.js';
import { sieben } from './roehre.js';
import { ps2403, psAnzeige, psBuchse, sps1540 } from './laborgeraete.js';
import { vc272, vcAnzeige, VC } from './vc272.js';
import { universalmess, energiemesser } from './bohrmaschine.js';
import { schiebewiderstand, laeufer, LAUF } from './sammlung.js';
import { stromzange } from './magnetteile.js';
import { timer, timerort, TB, TH } from './timer.js';
import { teslameter } from './feldspulen.js';
import { ausruesten } from './schrankplatz.js';
import { FG } from './generatorgeraete.js';

const { PI, sin, cos, abs, max } = Math;
export const wert = t => t === '' || t === undefined || t === null ? null : typeof t === 'number' ? t : t === 'OL' ? 1e9 : +String(t).replace('−', '-').replace(',', '.');
// Punkt mit Stecker: a Buchse, n Richtung des Steckers, lang seine Länge
export function steckpunkt(a, n, lang = .034, r = .0044) {
  const q = f => a.map((v, i) => v + n[i] * f), P = q(.004);
  P.steck = (s, m) => { s.rohr(m, [q(0), q(lang * .35), q(lang * .7)], r, 14).rohr(m, [q(lang * .68), q(lang * .85), q(lang)], r * .68, 12); return [q(lang), [q(lang + .016)[0], q(lang + .016)[1] - (n[1] > .3 ? 0 : .004), q(lang + .016)[2]]]; };
  P.auf = (k = 1) => steckpunkt(q(.03 * k), n, lang, r); // zweiter Stecker, auf den ersten gesteckt
  return P;
}
const drehe = (x, z, w) => { const c = cos(w), s = sin(w); return (u, y, v) => [x + u * c + v * s, y, z - u * s + v * c]; }, vorn = w => [sin(w), 0, cos(w)];
const unter = (A, g) => ({ ...A.W, eben: (geo, m, x, y, z) => A.eben(geo, m, x, y, z, g), gruppe: (fn, x, y, z) => A.gruppe(fn, x, y, z, g) });

// ---------------------------------------------------------------- VOLTCRAFT SPS 1540PFC, wirkliche Größe 200 × 90 × 215 mm. zeige(U, I), aus: zeige(null)
const SF = .69;
export function sps(A, x, z, w = 0, y = 0) {
  const g = A.gruppe(s => sps1540(s), x, y, z); g.rotation.y = w; g.scale.setScalar(SF); const tex = leinwand(560, 120, () => {}); A.eben(new THREE.PlaneGeometry(.093, .02), leuchten({ map: tex }), -.0085, .1015, .1356, g); let alt = null;
  const ort = drehe(x, z, w), f = (U, I = 0) => { const t = U === null ? '' : max(0, U).toFixed(1).padStart(4, ' ') + '|' + abs(I).toFixed(1).padStart(4, ' '); if (t === alt) return; alt = t; const h = tex.image.getContext('2d'); h.fillStyle = '#14201a'; h.fillRect(0, 0, 560, 120); if (t) t.split('|').forEach((q, i) => sieben(h, q, i ? 310 : 24, 104, 86, '#a8ff3a', null)); tex.needsUpdate = true; };
  f(null); f.buchse = a => steckpunkt(ort(((a > 0 ? .53 : .4) - .5) * .274 * SF, y + .0321 * SF, .1365 * SF), vorn(w)); f.g = g; f.hinten = [x - sin(w) * .097, z - cos(w) * .097]; f.oben = y + .0925; return f;
}
// ---------------------------------------------------------------- VOLTCRAFT PS-2403D. z ist die Lage der Frontplatte. zeige([UA, IA], [UB, IB]), aus: zeige(null)
export function doppelnetz(A, x, z, w = 0, y = 0) {
  const g = A.gruppe(s => ps2403(s, 0, 0, { ohne: [0] }), x, y, z); g.rotation.y = w; const q = psAnzeige(unter(A, g), A.W.raum), ort = drehe(x, z, w);
  const f = (a, b = [0, 0]) => { const an = a !== null; q.zeige(an, an ? a[0] : 0, an ? a[1] : 0, true, b); }; f(null);
  f.buchse = (aus, a) => { const [u, v] = psBuchse(aus ? 'B' : 'A', a > 0 ? 'plus' : 'minus'); return steckpunkt(ort(u, y + v, .005), vorn(w)); }; f.g = g; f.hinten = [x - sin(w) * .26, z - cos(w) * .26]; f.oben = y + .13; return f;
}
// ---------------------------------------------------------------- VOLTCRAFT VC272, aufgestellt. art: 'V', 'mV', 'mA', 'uA', 'A', 'ohm', 'grad'; zeige(Text oder Zahl in der angezeigten Einheit)
const NEIG = .6, FAKTOR = { mV: 1e-3, mA: 1e-3, uA: 1e-6 };
export function multimeter(A, art, x, z, w = 0, wechsel = false, neig = NEIG) {
  const W0 = A.gruppe(() => {}, x, 0, z); W0.rotation.y = w; const hub = VC.l / 2 * sin(neig), K = A.gruppe(s => vc272(s, 0, 0, art), 0, hub, 0, W0); K.rotation.x = neig;
  if (neig > .1) A.gruppe(s => { const oy = hub + .035 * sin(neig) + .002, oz = -.035 * cos(neig), b = .05, l = Math.hypot(oy, b); s.kasten('vcschwarz', .05, l, .003, 0, oy / 2, oz - b / 2, Math.atan2(b, oy)); }, 0, 0, 0, W0);
  const lies = vcAnzeige(unter(A, K), 0, 0, { art, wechsel }), ort = drehe(x, z, w), c = cos(neig), s = sin(neig), n0 = ort(0, 0, s), n = [n0[0] - x, c, n0[2] - z];
  const f = t => { const v = wert(t); lies(v === null ? 0 : v * (v >= 1e9 ? 1 : FAKTOR[art] || 1), v !== null, wechsel); };
  f.buchse = (a, h = 0) => { const [u, v] = VC.buchsen[a <= 0 ? 'COM' : art === 'A' ? 'zehn' : art === 'mA' || art === 'uA' ? 'mA' : 'V'], y = VC.h + .001 + h * .03; return steckpunkt(ort(u, hub + y * c - v * s, y * s + v * c), n); }; f.g = W0; f(''); return f;
}
// ---------------------------------------------------------------- Universelles Messinstrument Physik: rote Ziffern und Einheit. steck: 'uV' (µV-Sensor S mit zwei Buchsen)
export function leuchtanzeige(A, einheit, x, z, w = 0) {
  const g = A.gruppe(s => { universalmess(s); }, x, 0, z); g.rotation.y = w; const tex = leinwand(712, 200, () => {}), h = tex.image.getContext('2d'); let alt = null; const zahl = new THREE.PlaneGeometry(.1196, .046), eh = new THREE.PlaneGeometry(.0442, .046);
  for (const [geo, a, b] of [[zahl, 0, 520], [eh, 520, 712]]) { const t = geo.attributes.uv; for (let i = 0; i < 4; i++) t.setX(i, (a + t.getX(i) * (b - a)) / 712); } A.eben(zahl, leuchten({ map: tex }), -.0245, .167, .1088, g); A.eben(eh, leuchten({ map: tex }), .0621, .167, .1088, g);
  // Der µV-Sensor S steckt vorn im Sensoranschluss
  A.gruppe(s => MODELLE.ggMikrovolt.baue(s, 0), -.024, .052, .1455, g); const ort = drehe(x, z, w);
  const f = t => { if (t === alt) return; alt = t; h.fillStyle = '#0f0c10'; h.fillRect(0, 0, 712, 200); if (t !== '') { sieben(h, String(t).replace('−', '-').replace(',', '.').padStart(String(t).includes(',') ? 6 : 5, ' '), 6, 160, 118, '#ff3b46', '#22090d'); schrift(h, einheit, 616, 110, einheit.length > 2 ? 66 : 92, '#ff3b46', 700); } tex.needsUpdate = true; };
  f.buchse = a => steckpunkt(ort(-.024 + a * .011, .064, .184), vorn(w)); f.g = g; f(''); return f;
}
// ---------------------------------------------------------------- Teslameter U33110, Front bei z. sonde: Punkt der Sensorbuchse
export function tesla(A, x, z, w = 0, y = 0) {
  const g = A.gruppe(s => teslameter(s), x, y, z); g.rotation.y = w; const tex = leinwand(512, 120, () => {}), h = tex.image.getContext('2d'); let alt = null; A.eben(new THREE.PlaneGeometry(.052, .0125), leuchten({ map: tex }), -.0535, .0615, .0074, g);
  const f = t => { if (t === alt) return; alt = t; h.fillStyle = '#93a08a'; h.fillRect(0, 0, 512, 120); if (t !== '') { sieben(h, String(t).replace('−', '-').replace(',', '.').padStart(6, ' '), 30, 100, 78, '#1b211a', null); schrift(h, 'mT', 440, 74, 52, '#1b211a', 700); } tex.needsUpdate = true; }, ort = drehe(x, z, w);
  f.sonde = ort((430 / 1500 - .5) * .197, y + .054 + (.5 - 500 / 640) * .078, .02); f.g = g; f(''); return f;
}
// ---------------------------------------------------------------- Mobile-CASSY 2, liegend, Schmalseite mit den Buchsen hinten. zeile: [Größe, Einheit]
export function cassyanzeige(A, groesse, einheit, x, z, w = 0, neig = .32) {
  const W0 = A.gruppe(() => {}, x, 0, z); W0.rotation.y = w; const hub = .093 * sin(neig), K = A.gruppe(s => MODELLE.mobilcassy.baue(s, 0), 0, hub, 0, W0); K.rotation.x = neig; if (neig > .1) A.gruppe(s => s.kasten('cassygummi', .05, .05, .012, 0, .025, -.07), 0, 0, 0, W0);
  const tex = leinwand(420, 300, () => {}), h = tex.image.getContext('2d'); let alt = null; A.eben(new THREE.PlaneGeometry(.055, .0395).rotateX(-PI / 2), leuchten({ map: tex }), 0, .0397 + .0012, -.032, K);
  const f = t => { if (t === alt) return; alt = t; h.fillStyle = t === '' ? '#59646c' : '#dfe8ee'; h.fillRect(0, 0, 420, 300); if (t !== '') { h.fillStyle = '#2b5fa8'; h.fillRect(0, 0, 420, 52); schrift(h, groesse, 16, 27, 30, '#ffffff', 700, 'left'); schrift(h, String(t), 290, 176, String(t).length > 5 ? 96 : 118, '#1d242b', 800, 'right'); schrift(h, einheit, 306, 186, 58, '#1d242b', 700, 'left'); } tex.needsUpdate = true; };
  const ort = drehe(x, z, w), y0 = .026, v0 = -.094; f.buchse = a => steckpunkt(ort(a * .008 - .016, hub + y0 * cos(neig) - v0 * sin(neig), y0 * sin(neig) + v0 * cos(neig)), [-sin(w), .3, -cos(w)]); f.fuehler = ort(.016, hub + y0 * cos(neig) - v0 * sin(neig), y0 * sin(neig) + v0 * cos(neig)); f.g = W0; f(''); return f;
}
// ---------------------------------------------------------------- Timer 2-1: rote Ziffern links oben, darunter die Buchsen
export function stoppuhr(A, x, z, w = 0) {
  const g = A.gruppe(s => timer(s, false, true), x, 0, z); g.rotation.y = w; const tex = leinwand(420, 134, () => {}), h = tex.image.getContext('2d'); let alt = null; A.eben(new THREE.PlaneGeometry(TB * .42, TH * .27), leuchten({ map: tex }), ...timerort(.315, .335, .0549), g);
  const f = t => { if (t === alt) return; alt = t; h.fillStyle = '#160505'; h.fillRect(0, 0, 420, 134); if (t !== '') sieben(h, String(t).replace(',', '.').padStart(6, ' '), 12, 116, 92, '#ff4a35', '#2c0a08'); tex.needsUpdate = true; }; f.g = g; f.hinten = drehe(x, z, w)(0, 0, -.064); f('0.000'); return f;
}
// Energiemesser: steht auf dem Tisch, das Gerät steckt vorn in seiner Steckdose. dose: Punkt für das Ende der Netzleitung
export function energiezaehler(A, x, z, w = 0) {
  const g = A.gruppe(s => { energiemesser(s, true); s.kasten('schwarz', .042, .042, .036, 0, .036, -.053); }, x, 0, z); g.rotation.y = w; const tex = leinwand(300, 380, () => {}), h = tex.image.getContext('2d'), ort = drehe(x, z, w); let alt = null; A.eben(new THREE.PlaneGeometry(.0305, .0386), leuchten({ map: tex }), 0, .094, .0186, g);
  const f = (t, P) => { const q = t + '|' + P; if (q === alt) return; alt = q; h.fillStyle = '#aab8a4'; h.fillRect(0, 0, 300, 380); sieben(h, String(t).replace(',', '.').padStart(5, ' '), 14, 150, 92, '#1b211a', null); schrift(h, 'A', 268, 184, 44, '#1b211a', 700); sieben(h, String(P).padStart(5, ' '), 14, 318, 92, '#1b211a', null); schrift(h, 'W', 268, 352, 44, '#1b211a', 700); tex.needsUpdate = true; };
  f.dose = ort(0, .034, .048); f.hinten = ort(0, .03, -.07); f.g = g; f('0.00', 0); return f;
}
// Stromzange, wie sie flach auf dem Tisch liegt. Die Gruppe g darf danach gedreht und verschoben werden, der Leiter läuft durch den Punkt (0, .018, −.07)
export function zange(A, x, y, z) {
  const g = A.gruppe(s => stromzange(s), x, y, z), tex = leinwand(400, 210, () => {}), h = tex.image.getContext('2d'); let alt = null; A.eben(new THREE.PlaneGeometry(.04, .021).rotateX(-PI / 2), leuchten({ map: tex }), 0, .0345, .0314, g);
  const f = t => { if (t === alt) return; alt = t; h.fillStyle = '#aebfae'; h.fillRect(0, 0, 400, 210); if (t !== '') { sieben(h, String(t).replace(',', '.').padStart(5, ' '), 16, 170, 124, '#1c241c', null); schrift(h, 'A~', 352, 44, 40, '#1c241c', 700); } tex.needsUpdate = true; }; f.g = g; f(''); return f;
}
// Schiebewiderstand Nummer i (0 bis 7: 11, 30, 42, 110, 230, 320, 1000, 4200 Ω), längs z, um w gedreht. lies(), stelle(q): Lage des Schiebers von 0 bis 1.
// ende(a, k): die beiden Buchsen unten an der Seite a, stange(a): rote Buchse des Schiebers. setze(q) verschiebt ihn. Der eingeschaltete Teil liegt zwischen ende(−1) und stange
export function widerstand(A, i, x, z, w, lies, stelle, name = 'Schiebewiderstand verstellen') {
  const g = A.gruppe(s => schiebewiderstand(s, i), x, 0, z); g.rotation.y = w; const L = A.gruppe(laeufer, 0, 0, 0, g), ort = drehe(x, z, w), n = a => [a * sin(w), 0, a * cos(w)];
  if (lies) A.zieh([.05, .07, .06], [0, .165, 0], name, { entlang: [sin(w), 0, cos(w)], beginn: lies, zieh: (d, q) => stelle(klemm(q + d / (2 * LAUF), 0, 1)) }, L);
  return { g, setze: q => { L.position.z = -LAUF + 2 * LAUF * klemm(q, 0, 1); }, ende: (a, k = 1) => steckpunkt(ort(k * .026, .02, a * .197), n(a)), stange: a => steckpunkt(ort(0, .174, a * .197), n(a)) };
}
// ---------------------------------------------------------------- Kleine Ströme und Ladungen: Elektrometer-Verstärker, sein Ausgang zeigt am Demonstrations-Multimeter. zeige(Anteil vom Vollausschlag)
export function messkette(A, [xm, zm, wm = 0], [xd, zd, wd = 0], zahlen, einheit, wahl = 0) {
  const M = geraetefront(A, 'vsMessrot', xm, zm, wm), D = geraetefront(A, 'vsDemoMV', xd, zd, wd), sk = D.skala([16, 19, 203, 166], zahlen, einheit, { teil: 5, px: 13, grund: '#eef0e6', tiefe: 1, bogen: .62, weit: 46 }), B = M.zeiger(70, 66, 7.5); B(wahl);
  const m = (a, b) => a.map((v, i) => (v + b[i]) / 2), a = M.buchse(118, 105), b = M.buchse(118, 118), c = D.buchse(113, 319), d = D.buchse(130, 319), v = (p, y, z) => [p[0], y, p[2] + z]; A.kabel('rot', a, [v(m(a, c), .03, .07)], c, .0019); A.kabel('blau', b, [v(m(b, d), .012, .09)], d, .0019);
  const f = q => sk(klemm(q, -.02, 1.04)); f.ein = M.buchse(25, 97); f.masse = M.buchse(32, 120); f.hinten = M.hinten; f.bereich = B; return f;
}
// ---------------------------------------------------------------- Geräte mit Frontplatte aus fronten.js: Buchse mit Stecker und Knopf, der sich mitdreht
export function geraetefront(A, name, x, z, w = 0, y = 0) {
  if (!A.ausgeruestet) ausruesten(A); const m = FRONT[name], G = A.geraet(name, x, z, w, y); return { ...G, hinten: [x - sin(w) * m.t / 2000, z - cos(w) * m.t / 2000], buchse: (mx, my) => steckpunkt(G.ort(mx, my, .004), vorn(w)) };
}
const kranz = (von, bis, a) => -(von + (bis - von) * klemm(a, 0, 1)) * PI / 180;
// Röhren-Netzgerät von Leybold (A313-2): Anodenspannung 0 bis 300 V, der Drehknopf zeigt den Wert auf seiner Skala
export function roehrennetz(A, x, z, w = 0, y = 0) { const G = geraetefront(A, 'vsRoehrennetz', x, z, w, y), k = [G.zeiger(52, 60, 7.5), G.zeiger(103, 60, 7.5)]; k[0](kranz(-100, 100, 0)); return { ...G, zeige: U => k[1](kranz(-110, 110, abs(U || 0) / 300)), anode: a => G.buchse(a > 0 ? 113 : 93, 106), heizung: a => G.buchse(131, a > 0 ? 107 : 120), gitter: a => G.buchse(a > 0 ? 64 : 44, 106) }; }
// Stabilisiertes Netzgerät NEVA 5224 (A313-2): Anode 0 bis 250 V am Instrument, Gitter und Platten 0 bis −60 V am Knopf, Heizung 6 V~
export function neva(A, x, z, w = 0, y = 0) { const G = geraetefront(A, 'vsNeva5224', x, z, w, y), U = G.skala([59, 37, 56, 34], ['0', '50', '100', '150', '200', '250'], 'V', { teil: 5, px: 4 }), k = [G.zeiger(76, 129, 9), G.zeiger(120, 129, 9)]; return { ...G, zeige: (ua, ug) => { U(ua / 250); k[1](kranz(-130, 130, ua / 250)); k[0](kranz(-130, 130, abs(ug) / 60)); }, anode: a => G.buchse(a > 0 ? 125 : 111, 171), platten: a => G.buchse(a > 0 ? 83 : 69, 171), heizung: a => G.buchse(a > 0 ? 41 : 27, 171) }; }
// Stelltrafo mit Gleichrichter von Phywe (A313-2): 0 bis 25 V Wechselspannung, höchstens 12 A
export function stelltrafo(A, x, z, w = 0, y = 0) { const G = geraetefront(A, 'vsStelltrafo', x, z, w, y), k = G.zeiger(93, 78, 22, 'schwarz'); return { ...G, zeige: U => k((U / 25 - .5) * -196 * PI / 180), buchse: a => G.buchse(124, a > 0 ? 144 : 159) }; }
// ---------------------------------------------------------------- Netzgeräte eines Versuchs, nach Aufgabe benannt. zeige[i](Text) stellt den i-ten Ausgang ein, buchse(i, ±1) ist sein Anschluss
const vorsetzen = (x, z, w, d) => [x + sin(w) * d, z + cos(w) * d], an = t => wert(t) !== null;
const strom = R => (A, x, z, w) => { const N = sps(A, ...vorsetzen(x, z, w, -.012), w); return { zeige: [t => { const I = wert(t); I === null ? N(null) : N(I ? max(3, R * abs(I)) : 3, I); }], buchse: (i, a) => N.buchse(a), hinten: N.hinten, oben: N.oben }; };
// Zwei Ausgänge des PS-2403D. art[i]: 'V' stellt eine Spannung ein (mit Last R), 'A' einen Strom
const beide = (...art) => (A, x, z, w) => { const N = doppelnetz(A, ...vorsetzen(x, z, w, .085), w), Q = [null, null], male = () => N(Q.every(q => q === null) ? null : Q[0] || [0, 0], Q[1] || [0, 0]); return { zeige: art.map(([e, R], i) => t => { const v = wert(t); Q[i] = v === null ? null : e === 'V' ? [abs(v), abs(v) / R] : [abs(v) * R, abs(v)]; male(); }), buchse: (i, a) => N.buchse(i, a), hinten: N.hinten, oben: N.oben }; };
const NETZE = {
  quer: strom(.35), magnet: strom(1.15), spulenpaar: strom(8), helmholtz: strom(4.2),
  // Torsionswaage: zwei weiße Netzgeräte übereinander, unten die Spule, oben der Drahtwinkel
  waage: (A, x, z, w) => { const P = vorsetzen(x, z, w, -.012), N = [sps(A, ...P, w), sps(A, ...P, w, .093)], R = [1.4, .9]; return { zeige: N.map((q, i) => t => { const I = wert(t); I === null ? q(null) : q(I ? max(3, R[i] * abs(I)) : 3, I); }), buchse: (i, a) => N[i].buchse(a), hinten: N[0].hinten }; },
  kristall: beide(['V', 400], ['V', 14]),
  // Elektronenröhren: unten PS-2403D für Heizung und Gitter, darauf das Röhren-Netzgerät für die Anode
  diode: (A, x, z, w) => { const N = beide(['V', 5], ['V', 1e5])(A, x, z, w), R = roehrennetz(A, ...vorsetzen(x, z, w, -.034), w, .13); return { zeige: [N.zeige[0], t => { R.zeige(an(t) ? wert(t) : 0); }], buchse: (i, a) => i ? R.anode(a) : N.buchse(0, a), hinten: N.hinten, zweites: R.hinten }; },
  triode: (A, x, z, w) => { const N = beide(['V', 5], ['V', 1e5])(A, x, z, w), R = roehrennetz(A, ...vorsetzen(x, z, w, -.034), w, .13); return { zeige: [N.zeige[0], N.zeige[1], t => { R.zeige(an(t) ? wert(t) : 0); }], buchse: (i, a) => i === 2 ? R.anode(a) : N.buchse(i, a), hinten: N.hinten, zweites: R.hinten }; },
  // Lehroszilloskop: NEVA 5224 für Anode und Platten, darunter PS-2403D für die Spulen
  oszi: (A, x, z, w) => { const N = beide(['A', 6])(A, x, z, w), G = neva(A, ...vorsetzen(x, z, w, -.024), w, .13), q = [0, 0], male = () => G.zeige(...q); return { zeige: [t => { q[0] = abs(wert(t) || 0); male(); }, t => { q[1] = abs(wert(t) || 0); male(); }, N.zeige[0]], buchse: (i, a) => i === 2 ? N.buchse(0, a) : i ? G.platten(a) : G.anode(a), heizung: G.heizung, hinten: N.hinten, zweites: G.hinten }; },
  wechsel: (A, x, z, w) => { const N = stelltrafo(A, ...vorsetzen(x, z, w, -.03), w); return { zeige: [t => N.zeige(an(t) ? wert(t) : 0)], buchse: (i, a) => N.buchse(a), hinten: N.hinten }; },
};
export const quelle = (A, x, z, id, w = 0) => NETZE[id](A, x, z, w);
// Funktionsgenerator VOLTCRAFT 7202 (A315). Am Ausgang OUT steckt ein Übergang von BNC auf zwei Laborbuchsen. zeige(Text)
export function generator(A, x, z, w = 0) {
  A.teil('vorFunktion', x, 0, z, w); const g = A.gruppe(s => { s.zyl('chrom', .0065, .014, FG.aus[0], FG.aus[1], FG.vorn + .012, { ...tief, n: 20 }).kasten('schwarz', .034, .02, .026, FG.aus[0], FG.aus[1], FG.vorn + .031); }, x, 0, z), ort = drehe(x, z, w); g.rotation.y = w;
  return { zeige: A.screen(FG.fenster[0], FG.fenster[1], FG.vorn + .0012, .052, .017, '#c8f23a', 0, g), buchse: a => steckpunkt(ort(FG.aus[0] + a * .0095, FG.aus[1], FG.vorn + .04), vorn(w)), hinten: ort(0, 0, -.124) };
}
// Zwei Leitungen, deren Stecker am Netzgerät getauscht werden, sobald der Strom negativ ist. L: [Farbe, Weg, Ziel], b: die beiden Buchsen
export function umpolkabel(A, L, b, r = .0021) { const G = [0, 1].map(t => A.gruppe(s => L.forEach(([m, weg, ziel], i) => A.legen(s, m, b[t ? 1 - i : i], weg, ziel, r)))); return v => { G[0].visible = v >= 0; G[1].visible = v < 0; }; }
// Digitalwaage KERN EMB: f(Text) schreibt die Masse in Gramm, f.y ist die Höhe der Schale, f.mitte ihr Mittelpunkt
export function digitalwaage(A, x, z, w = 0) {
  const g = A.gruppe(s => MODELLE.kernwaage.baue(s), x, 0, z); g.rotation.y = w; const K = A.gruppe(() => {}, 0, .0365, .078, g); K.rotation.x = .09;
  const tex = leinwand(400, 232, () => {}), h = tex.image.getContext('2d'); let alt = null; A.eben(new THREE.PlaneGeometry(.0453, .0263).rotateX(-PI / 2), leuchten({ map: tex }), -.0321, .0029, -.0008, K);
  const f = t => { t = String(t); if (t === alt) return; alt = t; h.fillStyle = '#9fae98'; h.fillRect(0, 0, 400, 232); if (t) { sieben(h, t.replace(',', '.').padStart(6, ' '), 10, 172, 88, '#161c17', null); schrift(h, 'g', 374, 156, 50, '#161c17', 700); } tex.needsUpdate = true; };
  f.y = .047; f.mitte = drehe(x, z, w)(0, .047, -.04); f.g = g; f(''); return f;
}
