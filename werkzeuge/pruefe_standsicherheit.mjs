// Prüft die Rechnungen zur Standsicherheit (standsicherheit.js) gegen die Aufgaben der Unterrichtsblätter und gegen einfache Grenzfälle.
// Aufruf: node werkzeuge/pruefe_standsicherheit.mjs
import { readFileSync } from 'node:fs';
const q = readFileSync(new URL('../js/standsicherheit.js', import.meta.url), 'utf8'), a = q.search(/\/\/ -+ Rechnung/), b = q.search(/\/\/ -+ Teile/), S = await import('data:text/javascript,' + encodeURIComponent('const { PI, abs, max, min, sin, cos, atan, atan2, hypot, round, sign } = Math, GRAD = PI / 180;\n' + q.slice(a, b)));
let fehler = 0; const pruefe = (n, ist, soll, d = 1e-6) => { const ok = Math.abs(ist - soll) <= d || ist === soll; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(66), ist.toFixed(3), 'erwartet', soll.toFixed(3)); };
const k = S.klotz(5, .2, .36, 20); pruefe('Klotz 5 kg, 20 cm breit: Standmoment in Nm', k.stand, 4.905); pruefe('  Zug 20 N in 36 cm Höhe: Kippmoment in Nm', k.kipp, 7.2); pruefe('  Standsicherheit unter 1, er kippt', S.sicher(k), .68125); pruefe('  ohne Zug kein Kippmoment', S.sicher(S.klotz(5, .2, .36, 0)), Infinity);
for (const [m, b, h] of [[2, .12, .2], [5, .2, .36], [10, .36, .1]]) { const F = m * S.G0 * b / 2 / h; pruefe(`Kippgrenze ${m} kg, b ${b} m, h ${h} m: S genau 1`, S.sicher(S.klotz(m, b, h, F)), 1); }
pruefe('Lkw leer: Schwerpunkt in 1 m Höhe, Kippwinkel in Grad', S.kippwinkel(S.lkwpunkt(0)), Math.atan(1.05) * 180 / Math.PI); const w = [0, 1, 2, 3].map(i => S.kippwinkel(S.lkwpunkt(i))); pruefe('  Je höher und schiefer die Ladung, desto früher kippt er', w.every((x, i) => !i || x < w[i - 1]) ? 1 : 0, 1, 0);
for (const i of [0, 1, 2, 3]) { const P = S.lkwpunkt(i), c = w[i] * Math.PI / 180; pruefe(`  Ladung ${i}: Das Lot trifft beim Kippen genau die Radkante`, P.x + P.y * Math.tan(c), S.LKW.spur / 2); }
const A = S.kran(10, 10, 15.6); pruefe('Kran 10 kN Ballast, 10 kN Last in 15,6 m: Kippgrenze', S.sicher(A.vorn), 1); pruefe('  in 15 m steht er', S.sicher(S.kran(10, 10, 15).vorn) > 1 ? 1 : 0, 1, 0); pruefe('  in 16 m kippt er', S.sicher(S.kran(10, 10, 16).vorn) < 1 ? 1 : 0, 1, 0);
pruefe('Ballast 14 kN, keine Last: Grenze nach hinten', S.sicher(S.kran(14, 0, 8).hinten), 1); pruefe('  Last innerhalb der Räder: kein Kippmoment nach vorn', S.sicher(S.kran(0, 30, 2).vorn), Infinity);
pruefe('Wind 3,2 kN von hinten: 35,2 kNm mehr Kippmoment', S.kran(10, 10, 10, 3.2).vorn.kipp - A.vorn.kipp + 10 * 5.6, 35.2);
console.log(fehler ? fehler + ' Fehler' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
