// Prüft die Rechnung des Energie-Pendels: node werkzeuge/pruefe_energiependel.mjs
import { readFileSync } from 'node:fs';
const q = readFileSync(new URL('../js/energiependel.js', import.meta.url), 'utf8'), t = q.slice(q.indexOf('// ---------------------------------------------------------------- Rechnung'), q.indexOf('// ---------------------------------------------------------------- Ende der Rechnung')), C = await import('data:text/javascript,' + encodeURIComponent(t));
let fehler = 0; const ok = (n, b, w = '') => { console.log(b ? 'ok    ' : 'FEHLER', n, w); if (!b) fehler++; }, { EP, winkel, hoehe, tempo, fallzeit, dunkelzeit, schwinge, wurfweite } = C;
ok('Winkel und Höhe passen zusammen', [.02, .1, .3].every(h => Math.abs(hoehe(winkel(h)) - h) < 1e-12));
for (const h of [.05, .1, .2, .3]) { const z = { w: -winkel(h), o: 0 }; let v = 0, t = 0; while (!v) { v = schwinge(z, .002) * EP.L; t += .002; } let hoch = 0; while (z.o > 0) { schwinge(z, .002); hoch = Math.max(hoch, hoehe(z.w)); }
  ok(`h = ${h * 100} cm: v knapp unter √(2gh)`, v < tempo(h) && v > .985 * tempo(h), `${v.toFixed(3)} statt ${tempo(h).toFixed(3)} m/s, Dunkelzeit ${(dunkelzeit(v) * 1000).toFixed(1)} ms, Gegenseite ${(hoch * 100).toFixed(1)} cm, Weite ${(wurfweite(v * EP.schnitt) * 100).toFixed(1)} cm`); }
{ const z = { w: -.05, o: 0 }; let t = 0, n = 0; while (n < 10) { if (schwinge(z, .001)) n++; t += .001; } const T = (t - .0005) / 4.75, soll = 2 * Math.PI * Math.sqrt(EP.L / 9.81); ok('Schwingungsdauer bei kleiner Auslenkung', Math.abs(T / soll - 1) < .005, `${T.toFixed(3)} s statt ${soll.toFixed(3)} s`); }
ok('vierfache Höhe, doppelte Weite', Math.abs(wurfweite(tempo(.2)) / wurfweite(tempo(.05)) - 2) < 1e-9); ok('größte Weite bleibt vor der Holzleiste', wurfweite(tempo(EP.hMax)) < 1.1, wurfweite(tempo(EP.hMax)).toFixed(2) + ' m');
console.log(fehler ? fehler + ' Fehler' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
