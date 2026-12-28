// Prüft die Rechnung zum Wirkungsgrad der Bohrmaschine (js/bohrmaschine.js): Leerlauf, Belastung, Auswertung, Stillstand.
// Aufruf: node werkzeuge/pruefe_bohrmaschine.mjs
import { readFileSync } from 'node:fs';
const q = readFileSync(new URL('../js/bohrmaschine.js', import.meta.url), 'utf8'), a = q.indexOf('export const BM'), b = q.indexOf('// ---------------------------------------------------------------- Teile');
const { BM, dreheBohrer, kennlinie, auswertung } = await import('data:text/javascript,' + encodeURIComponent('const { PI, abs, max, min, ceil } = Math;' + q.slice(a, b)));
let fehler = 0; const pruefe = (n, ist, soll, d) => { const ok = Math.abs(ist - soll) <= d; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(64), ist.toFixed(4), 'erwartet', soll.toFixed(4)); };
const lauf = (dreh, s = 1, dt = .016, z = { w: 0, I: 0, M: 0 }) => { for (let t = 0; t < 4; t += dt) dreheBohrer(z, dt, { an: true, s, dreh }); return z; };
let vor = { n: 1e9, auf: 0 }; const tafel = [];
for (let d = 0; d <= 8; d++) { const k = kennlinie(d), z = lauf(d); pruefe(`${d} Umdrehungen: Drehzahl nach dem Hochlauf`, z.w, k.w, .3); if (k.n >= vor.n || k.auf <= vor.auf) { fehler++; console.log('FEHLER  Drehzahl muss fallen, Aufnahme steigen'); } vor = k; tafel.push([d, k.n.toFixed(0), k.M.toFixed(2), k.ab.toFixed(0), k.auf.toFixed(0), (k.ab / k.auf * 100).toFixed(0) + ' %'].join('\t'));
  if (k.ab >= k.auf - BM.R * z.I ** 2) { fehler++; console.log('FEHLER  mehr abgegeben, als nach der Wicklung übrig ist'); } for (const r of [.15, .35]) pruefe(`   Auswertung mit r = ${r} m`, auswertung({ F: k.M / r, r, n: k.n, P: k.auf }).ab, k.ab, 1e-6); }
console.log('Umdr.\tn\tM\tPab\tPauf\tη\n' + tafel.join('\n')); const z = lauf(8, .4); pruefe('schwach gedrückt und fest gebremst: steht', z.w, 0, 0); pruefe('Schrittweite ändert nichts', lauf(3, 1, .09).w, lauf(3, 1, .004).w, .5);
console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
