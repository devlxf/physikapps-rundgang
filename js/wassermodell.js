// Bild für den Beamer in der Führung: das Wassermodell des Stromkreises aus den PhysikApps-Simulationen
// (Kugelmodell, Reihenschaltung) in einer abgespeckten Fassung, die von selbst läuft. Die Höhe der Bahn ist
// das Potenzial: Die Quelle hebt jede Kugel um U an, an den Widerständen rollt sie um U = R·I wieder hinab.
// Maße und Farben wie im Original (lib/L020_Wassermodell/wm_kugel_landschaft.dart)
import { leinwand } from './material.js';

const { PI, cos, sin, hypot, min, max, round, ceil, abs } = Math, B = 1440, H = 840;
const KX = .36, KY = .56, S = 1.31, OX = 590, OY = 742;                 // Schrägbild: Tiefe nach rechts oben, Maßstab, Lage
const U = 6, R = [60, 120], I = U / (R[0] + R[1]), VOLT = 23, UNTEN = 14, OBEN = UNTEN + U * VOLT; // Volt, Ohm, Ampere; Höhe je Volt
const T = 400, W = 340, HALB = 38, KURVE = 50, KUGEL = 6, SPUR = 15, REIHE = 26, TEMPO = 62;       // Tiefe, Breite, halbe Bahnbreite …
const F = { oben: '#e9e8f6', vorn: '#d8d7ee', seite: '#c6c5e2', platte: '#f3f3fa', platteV: '#d3d2ea', platteS: '#bebddb', kante: 'rgba(38,42,110,.75)', draht: '#283593', quelle: '#9ea1e2', quelleD: '#3f44b5', wid: '#8ccb93', widD: '#2e7d32', formel: '#14163a', strom: '#1a237e', kraft: '#b71c1c', grau: '#5f6170' };
const P = (x, y, z) => [OX + S * (x + KX * y), OY - S * (z + KY * y)];

// Höhenprofile längs y: [y, Höhe, Farbe des Stücks bis zum nächsten Punkt]
const LINKS = [[HALB, UNTEN, F.oben], [T / 2 - 55, UNTEN, F.quelle], [T / 2 + 55, OBEN, F.oben], [T - HALB, OBEN]];
const MITTE = [T - HALB - (T - 2 * HALB) * .25, T - HALB - (T - 2 * HALB) * .75], ZWISCHEN = OBEN - R[0] * I * VOLT;
const RECHTS = [[HALB, UNTEN, F.oben], [MITTE[1] - 45, UNTEN, F.wid], [MITTE[1] + 45, ZWISCHEN, F.oben], [MITTE[0] - 45, ZWISCHEN, F.wid], [MITTE[0] + 45, OBEN, F.oben], [T - HALB, OBEN]];
const hoch = (p, y) => { if (y <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (y <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (y - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return p.at(-1)[1]; };
const glatt = (p, y) => { let s = 0; for (let i = 0; i <= 8; i++) s += (i % 8 ? 1 : .5) * hoch(p, y - 10 + 2.5 * i); return s / 8; }; // Knicke ausgerundet

// Mittellinie der Kugelbahn: links hinauf, hinten hinüber, rechts hinab, vorn zurück
const BAHN = (() => {
  const p = [], strecke = (x, a, b, q) => { const n = ceil(abs(b - a) / 4); for (let i = p.length ? 1 : 0; i <= n; i++) { const y = a + (b - a) * i / n; p.push([x, y, glatt(q, y)]); } }, bogen = (x, y, z, a, b) => { for (let i = 1; i <= 16; i++) { const w = a + (b - a) * i / 16; p.push([x + KURVE * cos(w), y + KURVE * sin(w), z]); } }, r = KURVE;
  strecke(0, r, T - r, LINKS); bogen(r, T - r, OBEN, PI, PI / 2); p.push([W - r, T, OBEN]); bogen(W - r, T - r, OBEN, PI / 2, 0); strecke(W, T - r, r, RECHTS); bogen(W - r, r, UNTEN, 0, -PI / 2); p.push([r, 0, UNTEN]); bogen(r, r, UNTEN, -PI / 2, -PI); return p;
})();
const WEG = BAHN.reduce((l, q, i) => { l.push(i ? l[i - 1] + hypot(...q.map((v, k) => v - BAHN[i - 1][k])) : 0); return l; }, []), LANG = WEG.at(-1), REIHEN = round(LANG / REIHE);
function bei(s) { s = ((s % LANG) + LANG) % LANG; let a = 0, b = WEG.length - 1; while (b - a > 1) { const m = a + b >> 1; WEG[m] <= s ? a = m : b = m; } const f = (s - WEG[a]) / (WEG[b] - WEG[a]), p = BAHN[a], q = BAHN[b], l = hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); return { o: p.map((v, k) => v + (q[k] - v) * f), t: p.map((v, k) => (q[k] - v) / l) }; }

// ---------------------------------------------------------------- Zeichnen
function flaeche(g, ecken, farbe) { g.beginPath(); ecken.forEach((e, i) => g[i ? 'lineTo' : 'moveTo'](...P(...e))); g.closePath(); g.fillStyle = farbe; g.fill(); g.strokeStyle = F.kante; g.lineWidth = 1.3; g.lineJoin = 'round'; g.stroke(); }
function linie(g, punkte, farbe, dick) { g.beginPath(); punkte.forEach((e, i) => g[i ? 'lineTo' : 'moveTo'](...P(...e))); g.strokeStyle = farbe; g.lineWidth = dick; g.lineCap = g.lineJoin = 'round'; g.stroke(); }
function pfeil(g, a, b, farbe, dick, spitze) { const w = Math.atan2(b[1] - a[1], b[0] - a[0]); g.strokeStyle = g.fillStyle = farbe; g.lineWidth = dick; g.lineCap = 'butt'; g.beginPath(); g.moveTo(...a); g.lineTo(b[0] - cos(w) * spitze * .8, b[1] - sin(w) * spitze * .8); g.stroke(); g.beginPath(); g.moveTo(...b); for (const v of [-.4, .4]) g.lineTo(b[0] - spitze * cos(w + v), b[1] - spitze * sin(w + v)); g.fill(); }
// Formelzeichen kursiv, Indizes tief: 'U_1 = R_1·I'
function formel(g, s, x, y, { gr = 30, farbe = F.formel, anker = 0, grund = false, wert = '' } = {}) {
  const teile = s.match(/_\d|[A-Za-z]+|[^A-Za-z_]+/g).map(t => t[0] === '_' ? [t[1], `500 ${gr * .68}px Arial, Helvetica, sans-serif`, gr * .2] : [t, `${/[A-Za-z]/.test(t) ? 'italic ' : ''}500 ${gr}px Arial, Helvetica, sans-serif`, 0]);
  const breit = teile.map(([t, f]) => { g.font = f; return g.measureText(t).width; }), b = breit.reduce((a, c) => a + c, 0); g.font = `500 ${gr * .78}px Arial, Helvetica, sans-serif`; const voll = max(b, wert ? g.measureText(wert).width : 0), h = gr * (wert ? 2.15 : 1.2); let X = x - voll * anker; const Y = y - h / 2;
  if (grund) { g.fillStyle = 'rgba(255,255,255,.88)'; g.beginPath(); g.roundRect(X - 7, Y - 3, voll + 14, h + 6, 7); g.fill(); } g.textAlign = 'left'; g.textBaseline = 'alphabetic'; if (wert) { g.fillStyle = F.grau; g.fillText(wert, X, Y + gr * 1.92); }
  g.fillStyle = farbe; teile.forEach(([t, f, tief], i) => { g.font = f; g.fillText(t, X, Y + gr * .95 + tief); X += breit[i]; });
}
const zahl = (x, n = 1) => x.toFixed(n).replace('.', ',');
function mauer(g, x, profil) {
  const l = x - HALB, r = x + HALB; flaeche(g, [[r, profil[0][0], 0], [r, profil.at(-1)[0], 0], ...profil.slice().reverse().map(([y, z]) => [r, y, z])], F.seite);
  for (let i = 1; i < profil.length; i++) { const [a, za, f] = profil[i - 1], [b, zb] = profil[i]; flaeche(g, [[l, a, za], [r, a, za], [r, b, zb], [l, b, zb]], f); }
}
function schiene(g, y, z) { const a = -HALB, b = W + HALB, v = y - HALB, h = y + HALB; flaeche(g, [[a, v, 0], [b, v, 0], [b, v, z], [a, v, z]], F.vorn); flaeche(g, [[b, v, 0], [b, h, 0], [b, h, z], [b, v, z]], F.seite); flaeche(g, [[a, v, z], [b, v, z], [b, h, z], [a, h, z]], F.oben); }

// Alles, was stillsteht: einmal gezeichnet
const grund = document.createElement('canvas'); grund.width = B; grund.height = H;
function maleGrund() {
  const g = grund.getContext('2d'), v = g.createLinearGradient(0, 150, 0, H); v.addColorStop(0, '#e7eff4'); v.addColorStop(1, '#f2f6f8'); g.fillStyle = v; g.fillRect(0, 0, B, H);
  g.fillStyle = '#d2e2ff'; g.fillRect(0, 0, B, 78); g.fillStyle = '#1b2330'; g.font = '600 34px Arial, Helvetica, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText('Wassermodell des Stromkreises', 40, 41); // Kopf wie in der App
  ['Einfacher Stromkreis', 'Parallelschaltung', 'Reihenschaltung'].forEach((t, i) => { const b = 453, x = 40 + i * b; g.fillStyle = i === 2 ? '#bfd0e8' : '#fbfcff'; g.beginPath(); g.roundRect(x, 96, b, 48, [i ? 0 : 24, i === 2 ? 24 : 0, i === 2 ? 24 : 0, i ? 0 : 24]); g.fill(); g.strokeStyle = '#7d8796'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#333a45'; g.textAlign = 'center'; g.font = '500 24px Arial, Helvetica, sans-serif'; g.fillText(t, x + b / 2, 121); });
  // Grundplatte und Schaltbild am Boden
  const a = -90, b = W + HALB + 104, c = -84, d = T + HALB + 26; flaeche(g, [[a, c, -16], [b, c, -16], [b, c, 0], [a, c, 0]], F.platteV); flaeche(g, [[b, c, -16], [b, d, -16], [b, d, 0], [b, c, 0]], F.platteS); flaeche(g, [[a, c, 0], [b, c, 0], [b, d, 0], [a, d, 0]], F.platte);
  const xl = HALB + 26, xr = W + HALB + 30, yv = HALB + 38, yh = T - HALB - 26, q = LINKS[1][0] - 24, D = [F.draht, 2.6];
  linie(g, [[xl, q - 5, 0], [xl, yv, 0], [xr, yv, 0], [xr, MITTE[1] - 22, 0]], ...D); linie(g, [[xl, q + 5, 0], [xl, yh, 0], [xr, yh, 0], [xr, MITTE[0] + 22, 0]], ...D); linie(g, [[xr, MITTE[1] + 22, 0], [xr, MITTE[0] - 22, 0]], ...D); linie(g, [[xl - 15, q + 5, 0], [xl + 15, q + 5, 0]], ...D); linie(g, [[xl - 7, q - 5, 0], [xl + 7, q - 5, 0]], F.draht, 6); formel(g, 'U', P(xl + 22, q, 0)[0], P(0, q, 0)[1], { farbe: F.quelleD });
  MITTE.forEach((y, k) => { linie(g, [[xr, y - 22, 0], ...[0, 1, 2, 3, 4, 5].map(i => [xr + (i % 2 ? -7 : 7), y - 22 + 44 * (i + .5) / 6, 0]), [xr, y + 22, 0]], F.widD, 3); formel(g, 'R_' + (k + 1), P(xr + 13, y, 0)[0], P(0, y, 0)[1], { farbe: F.widD }); });
  schiene(g, T, OBEN); mauer(g, 0, LINKS); mauer(g, W, RECHTS); schiene(g, 0, UNTEN);
  // Karte mit den Werten
  g.fillStyle = '#fff'; g.strokeStyle = '#c9d1dc'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(40, 190, 296, 262, 16); g.fill(); g.stroke(); [['U = ' + zahl(U) + ' V', '#7e57c2'], ['R_1 = ' + R[0] + ' Ω', '#ef6c00'], ['R_2 = ' + R[1] + ' Ω', '#ef6c00'], ['I = ' + zahl(I * 1000, 0) + ' mA', '#1565c0']].forEach(([t, f], i) => formel(g, t, 66, 226 + i * 63, { gr: 36, farbe: f }));
}
function beschrifte(g) {
  const doppelt = (x, y, a, b) => { const p = P(x, y, a), q = P(x, y, b), m = [p[0], (p[1] + q[1]) / 2]; pfeil(g, m, q, F.formel, 2.8, 13); pfeil(g, m, p, F.formel, 2.8, 13); return m; };
  let m = doppelt(-HALB - 20, T / 2, UNTEN, OBEN); formel(g, 'U', m[0] - 14, m[1], { gr: 34, anker: 1, grund: true, wert: zahl(U) + ' V' });
  MITTE.forEach((y, k) => { const u = R[k] * I, z = k ? UNTEN : ZWISCHEN; m = doppelt(W - HALB - 13, y, z, z + u * VOLT); formel(g, `U_${k + 1} = R_${k + 1}·I`, m[0] - 14, m[1], { gr: 28, anker: 1, grund: true, wert: zahl(u) + ' V' }); });
  const l = hypot(110, OBEN - UNTEN), z = (OBEN + UNTEN) / 2 + 10, a = P(0, T / 2, z), b = P(0, T / 2 + 62 * 110 / l, z + 62 * (OBEN - UNTEN) / l); pfeil(g, a, b, F.kraft, 5.4, 20); formel(g, 'F', b[0] + 10, b[1] - 6, { farbe: F.kraft, gr: 32 });
  for (const [p, q, y] of [[P(136, T + HALB, OBEN + 26), P(196, T + HALB, OBEN + 26), -22], [P(205, -HALB - 22, 0), P(145, -HALB - 22, 0), 21]]) { pfeil(g, p, q, F.strom, 3.4, 15); formel(g, 'I', (p[0] + q[0]) / 2, p[1] + y, { farbe: F.strom, anker: .5 }); }
}
let kugelbild = null;
function kugel() { // eine Kugel als Stempel, das spart viele Farbverläufe je Bild
  const c = document.createElement('canvas'), r = S * KUGEL * 2; c.width = c.height = ceil(r * 2 + 4); const g = c.getContext('2d'), m = c.width / 2, v = g.createRadialGradient(m - .35 * r, m - .42 * r, 0, m - .35 * r, m - .42 * r, 1.45 * r); v.addColorStop(0, '#ef8a80'); v.addColorStop(.42, '#a51d1d'); v.addColorStop(1, '#560a0a');
  g.beginPath(); g.arc(m, m, r, 0, 7); g.fillStyle = v; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#3b0606'; g.stroke(); g.beginPath(); g.arc(m - .34 * r, m - .4 * r, .2 * r, 0, 7); g.fillStyle = 'rgba(255,255,255,.8)'; g.fill(); return c;
}
export const kugeln = weg => Array.from({ length: REIHEN }, (_, i) => bei(weg + i * LANG / REIHEN)).flatMap(({ o, t }) => { // zwei nebeneinander; auf der Rampe senkrecht zur schrägen Fläche
  const h = hypot(t[0], t[1]), q = [t[1] / h, -t[0] / h], n = [-t[0] * t[2], -t[1] * t[2], 1 - t[2] * t[2]], l = hypot(...n); return [-.5, .5].map(v => { const b = [o[0] + q[0] * v * SPUR, o[1] + q[1] * v * SPUR, o[2]]; return { b, m: b.map((x, k) => x + n[k] / l * KUGEL) }; });
}).sort((a, b) => KX * a.m[0] - a.m[1] + KY * a.m[2] - (KX * b.m[0] - b.m[1] + KY * b.m[2]));

let tex = null, weg = 0, seit = 0;
function male() {
  const g = tex.image.getContext('2d'), K = kugeln(weg), r = S * KUGEL, b = kugelbild.width / 2; g.drawImage(grund, 0, 0); g.fillStyle = 'rgba(0,0,0,.19)'; for (const k of K) { const [x, y] = P(...k.b); g.beginPath(); g.ellipse(x + .35 * r, y + .12 * r, .95 * r, .48 * r, 0, 0, 7); g.fill(); }
  for (const k of K) { const [x, y] = P(...k.m); g.drawImage(kugelbild, x - b / 2, y - b / 2, b, b); } beschrifte(g); tex.needsUpdate = true;
}
export const wassermodell = {
  get textur() { if (!tex) { tex = leinwand(B, H, () => {}); kugelbild = kugel(); maleGrund(); male(); } return tex; },
  ist: t => !!tex && t === tex,
  schritt(dt) { if (!tex) return false; weg += dt * TEMPO; seit += dt; if (seit < .038) return false; seit = 0; male(); return true; }, // rund 25 Bilder je Sekunde
};
