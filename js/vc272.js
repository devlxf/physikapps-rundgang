// Digitalmultimeter VC272 (A314, Schrank 5) nach den eigenen Fotos und dem Datenblatt: 190 × 90 × 43 mm,
// 6000 Messpunkte, Effektivwert, der Bereich stellt sich selbst ein. Es liegt mit der Anzeige nach oben.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, flaeche } from './nachbau.js';
import { rundeck } from './laborgeraete.js';
import { sieben } from './roehre.js';
import { leuchten } from './versuchsaufbau.js';

const { PI, sin, cos, abs } = Math, B = .09, L = .19, H = .04, PX = 7; // PX: Bildpunkte je Millimeter
export const VC = { b: B, l: L, h: H, buchsen: { zehn: [-.0285, .07], mA: [-.0093, .07], COM: [.0101, .07], V: [.0295, .07] }, knopf: [0, .034], anzeige: [.0005, -.0405, .06, .0525] };
const STELLUNG = { OFF: -90, V: -68, mV: -51, ohm: -30, grad: -9, Hz: 11, uA: 33, mA: 52, A: 69, NCV: 90 }; // Winkel der roten Spitze, 0 zeigt zur Anzeige
const druck = (g, b, h) => {
  const x = v => (v / B + .5) * b, y = v => (v / L + .5) * h, m = b / B, W = '#e9ebec', t = (s, X, Y, k, f = W, d = 700, a = 'center') => schrift(g, s, x(X), y(Y), k, f, d, a);
  g.fillStyle = '#232426'; g.fillRect(0, 0, b, h); g.fillStyle = '#17181b'; g.beginPath(); g.roundRect(x(-.0355), y(-.0765), .071 * m, .0765 * m, 10); g.fill(); g.fillStyle = '#0c0d10'; g.fillRect(x(-.0302), y(-.0685), .0614 * m, .0545 * m); g.fillStyle = '#5d6f86'; g.beginPath(); g.roundRect(x(-.006), y(-.0815), .012 * m, .0026 * m, 6); g.fill();
  t('VC 272', .0318, -.0722, 21, '#b9bdc2', 500, 'right'); t('6000 Counts True RMS Digital Multimeter', 0, -.0108, 14.5, '#aeb3b8'); for (const [f, X, s, k] of [['#d5d6d6', -.0245, 'HOLD', 11], ['#e0262e', .0245, 'LoZ', 20]]) { g.fillStyle = f; g.beginPath(); g.roundRect(x(X - .0062), y(-.0074), .0124 * m, .0066 * m, 8); g.fill(); t(s, X, -.0041, k, f === '#e0262e' ? '#fff' : '#f7f7f7'); }
  for (const [s, k] of [['OFF', 'OFF'], ['V≂', 'V'], ['mV≂', 'mV'], ['Ω', 'ohm'], ['°C', 'grad'], ['Hz%', 'Hz'], ['µA≂', 'uA'], ['mA≂', 'mA'], ['A≂', 'A'], ['NCV', 'NCV']]) { const a = STELLUNG[k] * PI / 180; t(s, VC.knopf[0] + sin(a) * .0288, VC.knopf[1] - cos(a) * .0262, 18); }
  for (const [s, k] of [['10A max', 'zehn'], ['mAµA', 'mA'], ['COM', 'COM'], ['VΩ', 'V']]) t(s, VC.buchsen[k][0], .0632, 16); g.strokeStyle = '#c9ccd0'; g.lineWidth = 2; for (const [p, q, Y] of [['zehn', 'COM', .0838], ['mA', 'COM', .0812], ['COM', 'V', .0812]]) { const a = x(VC.buchsen[p][0]), c = x(VC.buchsen[q][0]) + (p === 'COM' ? 0 : -4); g.beginPath(); g.moveTo(a + (p === 'COM' ? 4 : 0), y(.0765)); g.lineTo(a + (p === 'COM' ? 4 : 0), y(Y)); g.lineTo(c, y(Y)); g.lineTo(c, y(.0765)); g.stroke(); } t('CAT III 600V', .0205, .0838, 10); t('MAX 30sec EACH 15min', -.01, .0866, 9);
  g.fillStyle = '#e79a2c'; for (const X of [-.0189, .02]) { g.beginPath(); g.moveTo(x(X), y(.0695)); g.lineTo(x(X + .0026), y(.0742)); g.lineTo(x(X - .0026), y(.0742)); g.fill(); }
};
neueMaterialien({ vcdruck: flaeche(B * 1e3 * PX, L * 1e3 * PX, '#232426', druck, { roughness: .42 }), vchuelle: { color: '#c9cbc6', roughness: .6 }, vcschwarz: { color: '#1f2022', roughness: .45 }, vcrot: { color: '#d8232c', roughness: .4 } });
const liegend = (form, uv) => { const g = new THREE.ShapeGeometry(form, 10).rotateX(-PI / 2), p = g.attributes.position, t = g.attributes.uv; for (let i = 0; i < p.count; i++) t.setXY(i, ...uv(p.getX(i), p.getZ(i))); return g; };
export function vc272(s, x = 0, z = 0, stellung = 'OFF') {
  s.dazu('vchuelle', new THREE.ExtrudeGeometry(rundeck(B - .004, L - .004, .013), { depth: H - .012, bevelEnabled: true, bevelSize: .002, bevelThickness: .003, bevelSegments: 3, curveSegments: 10 }).rotateX(-PI / 2), x, .003, z);
  s.dazu('vcschwarz', new THREE.ExtrudeGeometry(rundeck(B - .0125, L - .003, .009), { depth: H - .0052, bevelEnabled: true, bevelSize: .0015, bevelThickness: .0025, bevelSegments: 3, curveSegments: 10 }).rotateX(-PI / 2), x, .0026, z); s.dazu('vcdruck', liegend(rundeck(B - .0125, L - .004, .009), (u, v) => [u / B + .5, .5 - v / L]), x, H + .0002, z);
  const [kx, kz] = VC.knopf, a = -(STELLUNG[stellung] ?? 0) * PI / 180; s.zyl('vcschwarz', .0222, .004, x + kx, H + .002, z + kz, { n: 48, r2: .0214 }); { const d = (m, b, h, t, r, y) => s.kasten(m, b, h, t, x + kx - sin(a) * r, y, z + kz - cos(a) * r, 0, a); d('vcschwarz', .0095, .006, .041, 0, H + .0068); d('vcrot', .0097, .0062, .0095, .016, H + .0069); d('vchuelle', .0098, .0063, .0068, .001, H + .007); }
  for (const k in VC.buchsen) { const [u, v] = VC.buchsen[k]; s.zyl(k === 'COM' ? 'schwarz' : 'vcrot', .0044, .0016, x + u, H + .0008, z + v, { n: 24 }).zyl('schwarz', .0027, .0018, x + u, H + .0009, z + v, { n: 18 }); }
}
export const vcBuchse = (k, x = 0, z = 0) => [x + VC.buchsen[k][0], H + .0016, z + VC.buchsen[k][1]];
// Anzeige: zeige(Wert in V oder A) schreibt so, wie es das Gerät selbst täte. art: 'V', 'mA', 'uA', 'A'; wechsel: ~ statt ⎓
export function vcText(art, wert) { // [Ziffern, Einheit]
  const w = art === 'mA' ? wert * 1e3 : art === 'uA' ? wert * 1e6 : art === 'mV' ? wert * 1e3 : wert, a = abs(w), max = art === 'V' ? 610 : art === 'A' ? 10.2 : art === 'uA' ? 6100 : 610; if (a >= max) return ['OL', art];
  const s = { V: [[6, 3], [60, 2], [1e9, 1]], mV: [[60, 2], [1e9, 1]], mA: [[60, 2], [1e9, 1]], uA: [[600, 1], [1e9, 0]], A: [[6, 3], [1e9, 2]] }[art].find(q => a < q[0]); const t = w.toFixed(s[1]); return [+t === 0 ? t.replace('-', '') : t, art];
}
export function vcAnzeige(W, x, z, { art, wechsel }) {
  const b = 420, h = 368, tex = leinwand(b, h, () => {}), g = tex.image.getContext('2d'), [u, v, B2, T2] = VC.anzeige, F = '#dcebff'; W.eben(new THREE.PlaneGeometry(B2, T2).rotateX(-PI / 2), leuchten({ map: tex }), x + u, H + .0005, z + v); let alt = '';
  return function zeige(wert, an = true) { // gibt true zurück, wenn sich das Bild geändert hat
    const [t, e] = an ? vcText(art, wert) : ['', ''], neu = t + e + an; if (neu === alt) return false; alt = neu; zeige.text = t; zeige.einheit = e;
    g.fillStyle = '#0d1016'; g.fillRect(0, 0, b, h); if (an) {
      schrift(g, { uA: 'µA', mA: 'mA', A: 'A', V: 'V', mV: 'mV' }[e], 300, 30, 34, F, 700); schrift(g, 'TRMS', 14, 30, 24, wechsel ? F : '#262c36', 700, 'left'); schrift(g, wechsel ? 'AC' : 'DC', 14, wechsel ? 92 : 136, 25, F, 700, 'left'); if (t.startsWith('-')) { g.fillStyle = F; g.fillRect(14, 110, 30, 7); }
      const z = t.replace('-', ''); if (z === 'OL') { schrift(g, 'OL', 330, 120, 108, F, 700, 'right'); } else sieben(g, z.padStart(z.includes('.') ? 5 : 4, ' '), 74, 172, 106, F, null);
      schrift(g, 'Auto', 60, 206, 25, F, 700, 'left'); schrift(g, '⚠ Connect terminal', 210, 250, 30, F, 700); const O = { zehn: 44, mA: 150, COM: 256, V: 362 }, an2 = art === 'V' || art === 'mV' ? 'V' : art === 'A' ? 'zehn' : 'mA'; for (const k of [an2, 'COM']) { g.strokeStyle = F; g.lineWidth = 4; g.beginPath(); g.arc(O[k], 298, 14, 0, 7); g.stroke(); g.beginPath(); g.arc(O[k], 298, 7, 0, 7); k === 'COM' ? (g.fillStyle = F, g.fill()) : g.stroke(); } g.beginPath(); g.moveTo(O[an2], 318); g.lineTo(O[an2], 336); g.lineTo(O.COM, 336); g.lineTo(O.COM, 318); g.stroke();
    } tex.needsUpdate = true; return true;
  };
}
MODELLE.vc272 = { baue: s => vc272(s), schatten: [.45] };
