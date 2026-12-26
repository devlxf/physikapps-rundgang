// Prüft die Rechnung des Kletterversuchs (js/kletterseil.js): Kräfte, Seilwege und Energie.
// Aufruf: node werkzeuge/pruefe_klettern.mjs
import { readFileSync } from 'node:fs';
const q = readFileSync(new URL('../js/kletterseil.js', import.meta.url), 'utf8'), a = q.indexOf('export const R = '), b = q.indexOf('// ---------------------------------------------------------------- Teile');
const { seile, zugkraft, seilweg, laenge, stelleAuf, HOCH, SITZ, BLOCK, ROLLE_Y, R } = await import('data:text/javascript,' + encodeURIComponent('const { PI, cos, sin, hypot } = Math, g0 = 9.81;' + q.slice(a, b)));
let fehler = 0; const pruefe = (n, ist, soll, d = 1e-6) => { const ok = Math.abs(ist - soll) <= d; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(66), ist.toFixed(4), 'erwartet', soll.toFixed(4)); };
pruefe('eine Rolle, selbst gezogen: halbe Gewichtskraft', zugkraft(80, 1, true), 392.4); pruefe('eine Rolle, vom Boden aus: ganze Gewichtskraft', zugkraft(80, 1, false), 784.8); pruefe('drei Rollen, selbst gezogen: ein Viertel', zugkraft(80, 3, true), 196.2);
for (const n of [1, 2, 3]) {
  const ende = [.1, 0], kurz = laenge(seilweg(n, SITZ, ende)) - laenge(seilweg(n, SITZ + .5, ende)); pruefe(`${n} Rollen: 50 cm Hub ziehen ${n} · 50 cm über den Boden`, kurz, n * .5, 1e-6);
  for (const selbst of [true, false]) pruefe(`${n} Rollen, ${selbst ? 'selbst' : 'Winde '}: Kraft · Seil = Gewichtskraft · Hub`, zugkraft(75, n, selbst) * .5 * seile(n, selbst), 75 * 9.81 * .5);
  const w = seilweg(n, SITZ + .3, ende), l = laenge(w); let weit = 0, alt = stelleAuf(w, 0); for (let c = .01; c < l; c += .01) { const p = stelleAuf(w, c); weit = Math.max(weit, Math.abs(Math.hypot(p[0] - alt[0], p[1] - alt[1]) - .01)); alt = p; } pruefe(`${n} Rollen: Marken laufen ohne Sprung über die Rollen`, weit, 0, .008);
  if (n > 1) pruefe(`${n} Rollen: lose Rolle bleibt ganz oben unter der festen`, +(SITZ + HOCH[n - 1] + BLOCK + 2 * R + .02 < ROLLE_Y), 1);
}
console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
