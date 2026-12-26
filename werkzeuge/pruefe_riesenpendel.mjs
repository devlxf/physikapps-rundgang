// Prüft die Rechnung des Riesenpendels (js/riesenpendel.js): Schwingungsdauer, Dämpfung, Energie.
// Aufruf: node werkzeuge/pruefe_riesenpendel.mjs
import { readFileSync } from 'node:fs';
const q = readFileSync(new URL('../js/riesenpendel.js', import.meta.url), 'utf8'), a = q.indexOf('export const HAKEN_Y'), b = q.indexOf('// ---------------------------------------------------------------- Teile');
const { KUGELN, schwinge } = await import('data:text/javascript,' + encodeURIComponent('const { PI, sin, cos, abs, asin, min } = Math;' + q.slice(a, b)));
let fehler = 0; const pruefe = (n, ist, soll, d) => { const ok = Math.abs(ist - soll) <= d; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(70), ist.toFixed(4), 'erwartet', soll.toFixed(4)); };
const dauer = (w0, L, k, n = 5) => { const z = [w0, 0]; let t = 0, durch = [], alt = z[0]; while (durch.length < 2 * n + 1 && t < 300) { schwinge(z, .004, L, k); t += .004; if (alt * z[0] < 0) durch.push(t - .004 * z[0] / (z[0] - alt)); alt = z[0]; } return (durch.at(-1) - durch[0]) / n; };
const spitze = (w0, L, k, T) => { const z = [w0, 0]; let m = 0; for (let t = 0; t < T; t += .004) { schwinge(z, .004, L, k); if (t > T - 4) m = Math.max(m, Math.abs(z[0])); } return m; };
const [tt, holz, stahl, gross] = KUGELN, T0 = L => 2 * Math.PI * Math.sqrt(L / 9.81);
pruefe('große Stahlkugel, 2,70 m, kleine Auslenkung: 2π·√(L/g)', dauer(.05, 2.7, gross), T0(2.7), .003); pruefe('Stahl und Holz schwingen gleich schnell', dauer(.1, 2.7, holz), dauer(.1, 2.7, gross), .01);
pruefe('ein Viertel der Länge: halbe Dauer', dauer(.05, .7, gross) / dauer(.05, 2.8, gross), .5, .002); const w = .6; pruefe('große Auslenkung (34°) schwingt langsamer: 1 + w²/16 + 11 w⁴/3072', dauer(w, 2.7, gross, 1) / T0(2.7), 1 + w * w / 16 + 11 * w ** 4 / 3072, .002);
pruefe('große Kugel nach 60 s: noch über 90 % der Auslenkung', +(spitze(.45, 2.7, gross, 60) / .45 > .9), 1, 0); pruefe('Tischtennisball nach 20 s: unter 25 %', +(spitze(.45, 2.7, tt, 20) / .45 < .25), 1, 0); pruefe('Die Kugel kommt nie weiter zurück als losgelassen', +(spitze(.6, 2.2, gross, 5) <= .6), 1, 0);
console.log('Rest der Auslenkung nach 20 s:', KUGELN.map(k => k.n + ' ' + (spitze(.45, 2.7, k, 20) / .45 * 100).toFixed(0) + ' %').join(', ')); console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
