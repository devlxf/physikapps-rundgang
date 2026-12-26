// Prüft die Rechnung des Bandschleifers (js/bandschleifer.js): Gleitreibung unabhängig vom Tempo, Losreißen, Masse.
// Aufruf: node werkzeuge/pruefe_bandschleifer.mjs
import { readFileSync } from 'node:fs';
const q = readFileSync(new URL('../js/bandschleifer.js', import.meta.url), 'utf8'), a = q.indexOf('export const BS'), b = q.indexOf('// ---------------------------------------------------------------- Teile');
const { BS, ziehe } = await import('data:text/javascript,' + encodeURIComponent('const { abs, max, min, ceil } = Math, g0 = 9.81;' + q.slice(a, b)));
let fehler = 0; const pruefe = (n, ist, soll, d) => { const ok = Math.abs(ist - soll) <= d; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(70), ist.toFixed(4), 'erwartet', soll.toFixed(4)); };
const lauf = (band, m, stoff, N, T = 6) => { const z = { x: 0, v: 0, f: 0, haftet: true }; let spitze = 0, s = 0, n = 0, lo = 9e9, hi = 0; for (let t = 0; t < T; t += .01) { ziehe(z, .01, { band: Math.min(band, 1.6 * t), m, stoff, k: N / .08 }); spitze = Math.max(spitze, z.f); if (t > T / 2) { s += z.f; n++; lo = Math.min(lo, z.f); hi = Math.max(hi, z.f); } } return { F: s / n, spitze, streu: hi - lo }; };
const F = []; for (const v of [.2, .6, 1.2, 2]) { const l = lauf(v, .2, 0, 2); F.push(l.F); pruefe(`Holz, 200 g, ${v} m/s: Kraft in N`, l.F, .4 * .2 * 9.81, .02); pruefe('  Zeiger steht ruhig', l.streu, 0, .03); pruefe('  Spitze beim Losreißen ist größer', +(l.spitze > l.F * 1.15), 1, 0); }
for (const m of [.2, .5, 1]) for (const s of [0, 1, 2]) pruefe(`${BS.stoff[s][0]}, ${m * 1000} g: Reibungszahl`, lauf(.6, m, s, 10).F / m / 9.81, BS.stoff[s][1], .01);
console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
