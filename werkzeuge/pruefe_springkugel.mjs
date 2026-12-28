// Prüft die Rechnung der Springkugel (js/springkugel.js): Fallzeit, Verlust je Stoß, Ortsfaktor aus zwei Zeiten.
// Aufruf: node werkzeuge/pruefe_springkugel.mjs
import { readFileSync } from 'node:fs';
const q = readFileSync(new URL('../js/springkugel.js', import.meta.url), 'utf8'), a = q.indexOf('export const SK'), b = q.indexOf('// ---------------------------------------------------------------- Teile');
const { SK, springe, ortsfaktor } = await import('data:text/javascript,' + encodeURIComponent('const { abs, sqrt, max, min } = Math, g0 = 9.81;' + q.slice(a, b)));
let fehler = 0; const pruefe = (n, ist, soll, d) => { const ok = Math.abs(ist - soll) <= d; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(70), ist.toFixed(4), 'erwartet', soll.toFixed(4)); };
const lauf = (h, dt, r, K = SK[0]) => { const z = { y: h, v: 0, t: 0, ruht: false }, s = []; let oben = 0; while (!z.ruht && z.t < 60) { s.push(...springe(z, dt, r, K)); if (s.length === 1) oben = Math.max(oben, z.y); } return { s, z, oben }; };
for (const K of SK) for (const h of [.1, .3, .6]) { console.log(K.n); const { s, z, oben } = lauf(h, .002, undefined, K), T1 = s[1].t - s[0].t, T2 = s[2].t - s[1].t; pruefe(`Fallzeit aus ${h} m`, s[0].t, Math.sqrt(2 * h / 9.81), 1e-6); pruefe('  Sprunghöhe aus der Flugzeit', 9.81 * T1 ** 2 / 8, oben, 1e-4); pruefe('  Ortsfaktor aus Höhe und zwei Zeiten', ortsfaktor(h, T1, T2), 9.81, K.r < .003 ? .05 : .12); console.log('  ', s.length, 'Stöße in', z.t.toFixed(1), 's, erste Abstände', T1.toFixed(3), T2.toFixed(3)); }
const x = lauf(.3, .002), y = lauf(.3, .05); pruefe('Schrittweite ändert nichts', y.s[20].t, x.s[20].t, 1e-9);
const streuung = SK.map(K => { let u = 0; for (let i = 0; i < 300; i++) { const { s } = lauf(.3, .02, Math.random, K), g = ortsfaktor(.3, s[1].t - s[0].t, s[2].t - s[1].t); u += (g - 9.81) ** 2; } return Math.sqrt(u / 300); });
pruefe('Streuung der Messwerte für g, kleine Kugel', streuung[0], .02, .02); pruefe('Streuung der Messwerte für g, große Kugel', streuung[1], .06, .05); if (streuung[0] > streuung[1] / 2) { fehler++; console.log('FEHLER  Die kleine Kugel muss genauer sein'); }
console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
