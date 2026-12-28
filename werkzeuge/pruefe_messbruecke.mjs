// Prüft die Schaltung der Schleifdraht-Messbrücke (js/messbruecke.js): Abgleich, Knotenregel, Vorzeichen, Ablesegenauigkeit.
// Aufruf: node werkzeuge/pruefe_messbruecke.mjs
import { readFileSync } from 'node:fs';
const q = readFileSync(new URL('../js/messbruecke.js', import.meta.url), 'utf8'), a = q.indexOf('export const MB'), b = q.search(/\/\/ -+ Teile/);
const { MB, NORMAL, UNBEKANNT, wert, bruecke, ausRx } = await import('data:text/javascript,' + encodeURIComponent('const { max, abs } = Math;' + q.slice(a, b)));
let fehler = 0; const pruefe = (n, ist, soll, d) => { const ok = Math.abs(ist - soll) <= d; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(66), ist.toPrecision(5), 'erwartet', soll.toPrecision(5)); };
for (const Rx of [47.4, 324, 1480]) for (const RN of [100, 330]) { const x = Rx / (Rx + RN); pruefe(`R_x ${Rx}, R_N ${RN}: kein Strom im Abgleich`, bruecke(x, Rx, RN, false).I, 0, 1e-12); }
{ const x = .3, Rx = 200, RN = 100, B = bruecke(x, Rx, RN, false), r = MB.draht; pruefe('Knoten C', (B.A - B.C) / Rx - B.C / RN - B.I, 0, 1e-12); pruefe('Knoten D', (B.A - B.D) / (x * r) - B.D / ((1 - x) * r) + B.I, 0, 1e-12); pruefe('Batterie: U − Ri · I', MB.U - MB.Ri * ((B.A - B.C) / Rx + (B.A - B.D) / (x * r)), B.A, 1e-9); }
const strom = (x, fein) => Math.abs(bruecke(x, 47.4, 100, !fein).I); pruefe('Schutzwiderstand: ganz am Rand höchstens doppelter Vollausschlag', strom(.99, false) < 2 * MB.voll ? 1 : 0, 1, 0); pruefe('fein: 1 mm neben dem Abgleich ist gut zu sehen (> 2 % vom Endwert)', strom(47.4 / 147.4 + .001, true) > .02 * MB.voll ? 1 : 0, 1, 0);
for (let i = 0; i < UNBEKANNT.length; i++) { const RN = NORMAL.reduce((p, r) => Math.abs(Math.log(r / wert(i))) < Math.abs(Math.log(p / wert(i))) ? r : p); let best = 50; for (let l = 1; l <= 99.0001; l += .05) if (Math.abs(bruecke(l / 100, wert(i), RN, false).I) < Math.abs(bruecke(best / 100, wert(i), RN, false).I)) best = l; pruefe(`${UNBEKANNT[i].n} auf halbe Millimeter abgeglichen, R_N ${RN}`, ausRx(RN, best), wert(i), wert(i) * .0022); }
pruefe('Kupferspule bei 90 °C zu 20 °C', wert(3, 90) / wert(3, 20), 1 + .00393 * 70, 1e-9);
console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
