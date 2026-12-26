// Kräfteplan auf Karopapier für statik.js und seilkraefte.js: Die Gewichtskraft ist gegeben, die Richtungen der beiden
// anderen Kräfte auch. Die Länge der beiden Pfeile stellt man selbst ein, bis die Diagonale die Gewichtskraft gerade aufhebt.
import { schrift, strich } from './nachbau.js';
import { zahl } from './versuchsaufbau.js';

const { sin, cos, abs, max, hypot, atan2, PI } = Math, KARO = 14;
// Knoten im Gleichgewicht: zwei Kräfte längs der Richtungen a und b (Bogenmaß, 0 = rechts, gegen den Uhrzeiger) halten G. Positiv: Zug vom Knoten weg
export const zerlege = (G, a, b) => { const d = sin(b - a); return abs(d) < 1e-6 ? [NaN, NaN] : [-G * cos(b) / d, G * cos(a) / d].map(f => abs(f) < 1e-9 ? 0 : f); };
export const summe = (F, a, b) => [F[0] * cos(a) + F[1] * cos(b), F[0] * sin(a) + F[1] * sin(b)];
export const massstab = gross => [.5, 1, 2, 3, 4, 5, 8, 10, 20].find(k => gross / k <= 9) || 50;   // Newton je Kästchen
const pfeil = (g, x0, y0, x1, y1, farbe, dick = 3) => { const l = hypot(x1 - x0, y1 - y0); if (l < 2) return; const w = atan2(y1 - y0, x1 - x0), k = Math.min(11, l * .6); g.strokeStyle = g.fillStyle = farbe; g.lineWidth = dick; strich(g, x0, y0, x1 - cos(w) * k * .8, y1 - sin(w) * k * .8); g.beginPath(); g.moveTo(x1, y1); for (const v of [-1, 1]) g.lineTo(x1 - cos(w + v * .38) * k, y1 - sin(w + v * .38) * k); g.fill(); };
// { G, winkel: [a, b], F: [F1, F2], gross: größte Kraft, farben, namen }
export function kraefteplan(g, b, h, { G, winkel: [a, b2], F, gross, farben = ['#2f6fd0', '#1f8f4f'], namen = ['F₁', 'F₂'], hin = [] }) {
  g.fillStyle = '#fdfdf9'; g.fillRect(0, 0, b, h); g.lineWidth = 1; g.strokeStyle = '#cfe0ea'; for (let x = b / 2 % KARO; x < b; x += KARO) strich(g, x, 0, x, h); for (let y = h / 2 % KARO; y < h; y += KARO) strich(g, 0, y, b, y);
  const k = massstab(gross), M = KARO / k, X = b / 2, Y = h / 2, w = [a, b2], tip = F.map((f, i) => [X + f * M * cos(w[i]), Y - f * M * sin(w[i])]), R = summe(F, a, b2), r = [X + R[0] * M, Y - R[1] * M];
  g.setLineDash([3, 5]); g.lineWidth = 1.4; w.forEach((v, i) => { g.strokeStyle = farben[i] + '99'; strich(g, X - 300 * cos(v), Y + 300 * sin(v), X + 300 * cos(v), Y - 300 * sin(v)); }); g.setLineDash([]);
  g.strokeStyle = '#c7332b'; g.lineWidth = 1.6; g.beginPath(); g.arc(X, Y - G * M, 7, 0, 7); g.stroke(); g.setLineDash([5, 4]); strich(g, X, Y, X, Y - G * M + 7); g.setLineDash([]); // Ziel: genauso groß wie G, nur nach oben
  g.strokeStyle = '#8a949c'; g.lineWidth = 1.4; g.setLineDash([5, 3]); for (const t of tip) strich(g, ...t, ...r); g.setLineDash([]);
  pfeil(g, X, Y, X, Y + G * M, '#c7332b'); tip.forEach((t, i) => pfeil(g, X, Y, ...t, farben[i])); pfeil(g, X, Y, ...r, '#23272b', 2.2); g.fillStyle = '#23272b'; g.beginPath(); g.arc(X, Y, 3.4, 0, 7); g.fill();
  if (G * M > 14) { schrift(g, 'F', X + 11, Y + G * M - 8, 13, '#c7332b', 700, 'left'); schrift(g, 'G', X + 19, Y + G * M - 4, 9, '#c7332b', 700, 'left'); } tip.forEach(([x, y], i) => { if (abs(F[i]) * M > 14) schrift(g, namen[i], x + (x < X ? -4 : 4), y - 9, 13, farben[i], 700, x < X ? 'right' : 'left'); }); schrift(g, '1 Kästchen ≙ ' + zahl(k, k < 1 ? 1 : 0) + ' N', 8, h - 10, 11.5, '#55606a', 600, 'left'); hin.forEach((t, i) => schrift(g, t, 8, 12 + i * 15, 11.5, farben[i], 600, 'left'));
}
// Fehlt noch etwas, bis die Diagonale im Ziel liegt? Anteil an G
export const abweichung = (G, F, a, b) => { const R = summe(F, a, b); return hypot(R[0], R[1] - G) / max(G, .1); };
