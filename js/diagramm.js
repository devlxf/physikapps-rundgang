// Kleine Diagramme und eine vergrößerte Kraftmesserskala für die Bedienfelder (bandschleifer.js, schiefeebene.js, handyversuche.js)
import { schrift, strich } from './nachbau.js';
import { zahl, klemm } from './versuchsaufbau.js';

const teilung = (a, b, n) => { const s = (b - a) / n, z = 10 ** Math.floor(Math.log10(s)); return [1, 2, 5, 10].map(k => k * z).find(k => k >= s * .999); };
// achsen { x: [von, bis, Text], y: [von, bis, Text] }; reihen [{ farbe, punkte: [[x, y], …], linie, dick, r }]; zurück kommen die Umrechnungen für Klicks
export function diagramm(g, b, h, { x: [x0, x1, tx], y: [y0, y1, ty], grund = '#10212b', dunkel = true, rand = [44, 12, 14, 26], f = 1, nx = 6, ny = 5 }, reihen = []) {
  const [L, O, R, U] = rand.map(v => v * f), B = b - L - R, H = h - O - U, X = x => L + (x - x0) / (x1 - x0) * B, Y = y => O + H - (y - y0) / (y1 - y0) * H, blass = dunkel ? '#26414e' : '#d3d8dc', text = dunkel ? '#9dbccb' : '#4a545c'; g.fillStyle = grund; g.fillRect(0, 0, b, h);
  g.lineWidth = f; for (const [a, e, n, senk] of [[x0, x1, nx, true], [y0, y1, ny, false]]) { const s = teilung(a, e, n), k = Math.max(0, -Math.floor(Math.log10(s) + 1e-9)); for (let v = Math.ceil(a / s - 1e-6) * s; v <= e + s * 1e-6; v += s) { g.strokeStyle = Math.abs(v) < s * 1e-6 && !senk ? (dunkel ? '#5a7a89' : '#8b969e') : blass; senk ? strich(g, X(v), O, X(v), O + H) : strich(g, L, Y(v), L + B, Y(v)); schrift(g, zahl(v, k), senk ? X(v) : L - 5 * f, senk ? O + H + 9 * f : Y(v), 10 * f, text, 500, senk ? 'center' : 'right'); } }
  schrift(g, tx, L + B, h - 5.5 * f, 10.5 * f, text, 700, 'right'); schrift(g, ty, 4 * f, O - 4 * f > 7 * f ? O - 5 * f : 7 * f, 10.5 * f, text, 700, 'left');
  g.save(); g.beginPath(); g.rect(L, O - 2 * f, B + 2 * f, H + 4 * f); g.clip(); for (const q of reihen) { g.strokeStyle = g.fillStyle = q.farbe; g.lineWidth = (q.dick || 1.8) * f; if (q.linie) { g.beginPath(); let an = false; for (const [x, y] of q.punkte) { if (y === null) { an = false; continue; } an ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); an = true; } g.stroke(); } else for (const [x, y] of q.punkte) { g.beginPath(); g.arc(X(x), Y(y), (q.r || 4) * f, 0, 7); g.fill(); } } g.restore();
  return { X, Y, xBei: p => klemm(x0 + (p - L) / B * (x1 - x0), x0, x1), O, H };
}
// waagerechter Kraftmesser, groß gezeichnet
export function kraftskala(g, b, h, N, F, farbe = '#4c9a4a') {
  g.fillStyle = '#1a2430'; g.fillRect(0, 0, b, h); const x0 = 34, B = b - 68, y = 20, H = h - 40; g.fillStyle = farbe; g.beginPath(); g.roundRect(8, y - 6, 20, H + 12, 5); g.roundRect(b - 28, y - 6, 20, H + 12, 5); g.fill(); g.fillStyle = '#fbfbf7'; g.fillRect(x0 - 6, y, B + 12, H);
  const n = [1, 10, 100].includes(N) ? 50 : 40; for (let i = 0; i <= n; i++) { const x = x0 + i / n * B, gross = i % (n / 10) === 0; g.fillStyle = '#15181c'; g.fillRect(x - .6, y, 1.2, gross ? 15 : 8); if (gross && (i / (n / 10)) % (N === 1 ? 2 : 1) === 0) schrift(g, String(+(N * i / n).toFixed(1)).replace('.', ','), x, y + 25, 12, '#15181c', 700); } schrift(g, 'N', x0 + B, y + H - 8, 11, '#15181c', 700);
  const X = x0 + klemm(F / N, 0, 1.03) * B; g.fillStyle = '#c4261c'; g.fillRect(X - 1.1, y - 4, 2.2, H + 8);
}
