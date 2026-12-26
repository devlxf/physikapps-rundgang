// Prüft die Rechnung der h-Bestimmung (js/hanlage.js): Nullstellen, Auswertung, Raumlicht.
// Aufruf: node werkzeuge/pruefe_hanlage.mjs
import { readFileSync } from 'node:fs';
const q = readFileSync(new URL('../js/hanlage.js', import.meta.url), 'utf8'), a = q.indexOf('// Linie: Name'), b = q.indexOf('// ---------------------------------------------------------------- Teile');
const { LINIEN, grenze, strom, gerade, HE } = await import('data:text/javascript,' + encodeURIComponent('const { exp, max, min } = Math;' + q.slice(a, b)));
let fehler = 0; const pruefe = (n, ist, soll, d) => { const ok = Math.abs(ist - soll) <= d; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(66), ist.toFixed(3), 'erwartet', soll.toFixed(3)); };
const null_ = (p, hell, fremd) => { for (let U = 0; U < 1.75; U += .0005) if (strom(p, U, hell, fremd) <= 0) return U; return 9; }, P = LINIEN.map(l => [l[2], Math.round(null_(l[3], 1, 0) * 100) / 100]);
LINIEN.forEach((l, i) => { pruefe(`${l[0]}: Strom verschwindet bei der Grenzspannung in V`, P[i][1], grenze(l), .006); pruefe(`${l[0]}: f · λ = Lichtgeschwindigkeit in 10⁸ m/s`, l[1] * l[2] / 1000, 2.998, .012); }); const [m] = gerade(P); pruefe('h aus der Steigung in 10⁻³⁴ Js (Messung auf 0,01 V)', m * 16.02, 6.63, .35);
pruefe('halbe Helligkeit: gleiche Grenzspannung', null_(47, .5, 0), null_(47, 1, 0), 1e-9); pruefe('Zelle halb neben der Linie: gleiche Grenzspannung', null_(48.5, 1, 0), null_(47, 1, 0), 1e-9); pruefe('offenes Fenster verfälscht die Messung', +(null_(47, 1, 1) > null_(47, 1, 0) + .1), 1, 0); pruefe('alles geschlossen: kein Strom', strom(47, .3, 0, 0), 0, 0); pruefe('zwischen den Linien: kein Strom', strom(37, 0, 1, 0), 0, .01);
console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
