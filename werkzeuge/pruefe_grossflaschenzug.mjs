// Prüft den großen Flaschenzug am Pult (js/grossflaschenzug.js): Kraft, Hubhöhe, Verlauf der Schnur.
// Aufruf: node werkzeuge/pruefe_grossflaschenzug.mjs
import { readFileSync } from 'node:fs';
const q = readFileSync(new URL('../js/grossflaschenzug.js', import.meta.url), 'utf8');
const { GF, zugkraft, hub, weitest, weg } = await import('data:text/javascript,' + encodeURIComponent('const { PI, sin, cos, abs, max, min, round } = Math, g0 = 9.81;' + q.slice(q.indexOf('export const GF'), q.indexOf('// ---------------------------------------------------------------- Teile'))));
let fehler = 0; const pruefe = (n, ist, soll, d) => { const ok = Math.abs(ist - soll) <= d; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(66), ist.toFixed(3), 'erwartet', soll.toFixed(3)); };
const lang = p => p.slice(1).reduce((s, [x, y], i) => s + Math.hypot(x - p[i][0], y - p[i][1]), 0);
pruefe('1 Rolle, 2 kg: Kraft gleich Gewichtskraft / N', zugkraft(1, 2), 19.62, 1e-9); pruefe('4 Rollen, 5 kg: ein Viertel samt Block / N', zugkraft(4, 5), 5.15 * 9.81 / 4, 1e-9);
for (const n of [1, 2, 3, 4]) {
  const s = weitest(n), h = hub(n, s), a = weg(n, GF.unten), b = weg(n, GF.unten + h); pruefe(`${n} Rollen: Schnur wird um den Seilweg kürzer / m`, lang(a) - lang(b), s, .002); // Schrägen zwischen großer und kleiner Rolle machen wenig aus
  pruefe('  Arbeit an der Schnur = Arbeit an Last und Block / J', zugkraft(n, 3) * s, (3 + (n > 1 ? GF.block : 0)) * 9.81 * h, 1e-9); const gap = GF.oben - (n > 2 ? GF.ab + GF.r : GF.R) - (GF.unten + h) - (n > 3 ? GF.ab + GF.r : GF.R); pruefe('  Blöcke stoßen oben nicht zusammen', +(gap > .06), 1, 0);
}
console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
