// Prüft die Funken am Winkelschleifer (js/winkelschleifer.js): Randgeschwindigkeit, Tangente, Luftwiderstand, gerade Bahn in der Zeitlupe.
// Aufruf: node werkzeuge/pruefe_winkelschleifer.mjs
import { readFileSync } from 'node:fs';
const q = readFileSync(new URL('../js/winkelschleifer.js', import.meta.url), 'utf8'), a = q.indexOf('export const FL'), b = q.search(/\/\/ -+ Teile/);
const { FL, rand, tangente, bremsweg, spanSchritt } = await import('data:text/javascript,' + encodeURIComponent('const { PI } = Math;' + q.slice(a, b)));
let fehler = 0; const pruefe = (n, ist, soll, d) => { const ok = Math.abs(ist - soll) <= d; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(66), ist.toFixed(5), 'erwartet', soll.toFixed(5)); };
pruefe('Bahngeschwindigkeit bei 11000 /min', rand(11000), Math.PI * .125 * 11000 / 60, 1e-9);
FL.stellen.forEach((w, i) => { const [x, y] = tangente(w); pruefe(`Stelle ${i}: Tangente steht senkrecht auf dem Radius`, x * Math.cos(w) + y * Math.sin(w), 0, 1e-12); const e = 1e-6; pruefe('  und zeigt in Drehrichtung', (Math.cos(w + e) - Math.cos(w)) / e * x + (Math.sin(w + e) - Math.sin(w)) / e * y, 1, 1e-5); });
// Die Figur steht links: Nach ihr hin (−x) darf an keiner Stelle etwas fliegen
const wohin = [[1, 0], [0, 1], [0, -1]]; FL.stellen.forEach((w, i) => { const t = tangente(w); pruefe(`Stelle ${i}: Funken fliegen nach ${['rechts', 'oben', 'unten'][i]} (x)`, t[0], wohin[i][0], 1e-12); pruefe('  (y)', t[1], wohin[i][1], 1e-12); });
const L = bremsweg(.0002), z = { p: [0, 0, 0], v: [72, 0, 0], L }; for (let i = 0; i < 200; i++) spanSchritt(z, .0005); pruefe('Flugweg nach 0,1 s mit Luftwiderstand', z.p[0], L * Math.log(1 + 72 * .1 / L), .01); pruefe('  Tempo danach', Math.hypot(...z.v), 72 / (1 + 72 * .1 / L), .1);
const k = { p: [0, 0, 0], v: [72, 0, 0], L }; let n = 0; while (k.p[0] < .3) { spanSchritt(k, 1e-5); n++; } pruefe('Zeitlupe: auf 30 cm sinkt ein Span um weniger als 0,2 mm', k.p[1], 0, 2e-4); console.log('        Flugzeit für 30 cm:', (n * .01).toFixed(1), 'ms, in der Zeitlupe', (n * 1e-5 * FL.zeitlupe).toFixed(1), 's');
console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
