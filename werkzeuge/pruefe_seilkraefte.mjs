// Prüft den Großversuch Kräfte am Seil (js/seilkraefte.js): Geometrie der Schnur über den Rollen, Kräfte, Ablesung.
// Aufruf: node werkzeuge/pruefe_seilkraefte.mjs
import { readFileSync } from 'node:fs';
const lies = (n, a, b) => { const q = readFileSync(new URL('../js/' + n, import.meta.url), 'utf8'); return q.slice(q.indexOf(a), q.indexOf(b)); };
const { SE, schnur, spannung, messbereich, ablesung, zerlege } = await import('data:text/javascript,' + encodeURIComponent('const { PI, sin, cos, abs, max, min, round, hypot, atan2, asin } = Math, GR = PI / 180, g0 = 9.81;' + lies('kraefteplan.js', 'export const zerlege', 'export const massstab') + lies('seilkraefte.js', 'export const SE', '// ---------------------------------------------------------------- Teile')));
let fehler = 0; const pruefe = (n, ist, soll, d) => { const ok = Math.abs(ist - soll) <= d; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(72), ist.toFixed(3), 'erwartet', soll.toFixed(3)); };
const GR = Math.PI / 180;
{ const [a, b] = spannung(1, 30 * GR, 30 * GR); pruefe('1 kg, beide Seiten 30°: jede Kraft so groß wie G / N', a, 9.81, 1e-9); pruefe('  rechts genauso / N', b, 9.81, 1e-9); }
{ const [a, b] = spannung(2, 10 * GR, 10 * GR); pruefe('2 kg, beide Seiten 10° / N', a, 9.81 / Math.sin(10 * GR), 1e-9); pruefe('  Waagrechte Anteile heben sich auf', a - b, 0, 1e-9); }
for (const [name, S, u, d] of [['Gang', Math.hypot(1.04, 4.06), 0, .75], ['Gang', 4.19, -.3, .4], ['Gang', 4.19, .3, 1.2], ['Pult', 1.58, 0, .28], ['Pult', 1.58, .3, .14], ['Pult', 1.58, -.3, .56]]) {
  const x = u * S, y = SE.H - d, [l, r] = schnur(S, x, y), F = spannung(2, l.a, r.a), wo = `${name}, Knoten ${u * 100} %, Durchhang ${d * 100} cm`;
  for (const [q, v] of [[l, -1], [r, 1]]) { pruefe(wo + ': Schnur berührt die Rolle', Math.hypot(q.t[0] - v * S / 2, q.t[1] - SE.H), SE.R, 1e-9); pruefe('  und läuft dort als Tangente ab', Math.atan2(q.t[1] - y, v * (q.t[0] - x)) - q.a, 0, 1e-9); }
  pruefe('  Kräfte heben die Gewichtskraft auf / N', F[0] * Math.sin(l.a) + F[1] * Math.sin(r.a), 19.62, 1e-9); const Z = zerlege(19.62, Math.PI - l.a, r.a); pruefe('  Kräfteplan liefert dieselben Kräfte / N', Math.hypot(Z[0] - F[0], Z[1] - F[1]), 0, 1e-9); pruefe('  Kraftmesser 100 N reicht', +(Math.max(...F) < 100), 1, 0);
}
pruefe('Messbereich bei 7 N und 12 N', messbereich([7, 12]), 20, 0); pruefe('Messbereich bei 25 N', messbereich([25, 24]), 100, 0); pruefe('Faden am Winkelmesser bei 20° Neigung / °', ablesung(20), 70, 0);
console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
