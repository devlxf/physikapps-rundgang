// Prüft die Rechnung des Wasserwurfs (js/wasserwurf.js): Der Strahl trifft bei passendem Tempo
// alle vier Stabspitzen, und zwar bei jeder Neigung. Aufruf: node werkzeuge/pruefe_wasserwurf.mjs
import { readFileSync } from 'node:fs';
const q = readFileSync(new URL('../js/wasserwurf.js', import.meta.url), 'utf8'), a = q.indexOf('export const ABSTAND'), b = q.indexOf('// ---------------------------------------------------------------- Teile');
const { ABSTAND, L1, STAB, VMAX, DUESE, DREH, WANNE, passend, spitze, daneben, strahlpunkt, einschlag } = await import('data:text/javascript,' + encodeURIComponent('const { sin, cos, sqrt, abs } = Math, g0 = 9.81;' + q.slice(a, b)));
let fehler = 0; const pruefe = (n, ist, soll, d = 1e-9) => { const ok = Math.abs(ist - soll) <= d; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(58), ist.toFixed(4), 'erwartet', soll.toFixed(4)); }, grad = Math.PI / 180;
STAB.forEach((l, i) => pruefe(`Stab ${i + 1}: Länge wächst mit dem Quadrat`, l / L1, (i + 1) ** 2, 1e-9));
for (const w of [0, 15, 30, 45]) for (const n of [0, 3]) pruefe(`Neigung ${w}°: Strahl an der Spitze ${n + 1}`, daneben(n, passend, w * grad), 0);
pruefe('zu wenig Wasser: Strahl läuft unter der letzten Spitze', +(daneben(3, passend * .9, 0) < -.1), 1); pruefe('zu viel Wasser: Strahl läuft darüber', +(daneben(3, passend * 1.1, 0) > .1), 1); pruefe('passende Hahnstellung liegt im Bereich', +(passend < VMAX * .8 && passend > VMAX * .4), 1);
pruefe('letzte Spitze hängt über dem Wannenrand', +(spitze(3, 0)[1] > WANNE[1] + .05), 1);
// Mit einer Wannenstellung kommt man für jede Hahnstellung zwischen 50 und 100 % aus
const reicht = (v, w) => { for (let weg = 5; weg <= 135; weg += 5) { const X = .4 + WANNE[0] / 2 + weg / 100 - .02; let x0 = -9; for (let t = .004; t < 1.05; t += .006) { const [x, y] = strahlpunkt(v, w, t), e = einschlag(x0, x, y, X, .02); x0 = x; if (e) { if (e === 'wanne') return 1; break; } } } return 0; };
for (const w of [0, 20, 45]) for (const p of [.5, passend / VMAX, 1]) pruefe(`${w}°, Hahn ${(p * 100).toFixed(0)} %: Wanne erreichbar`, reicht(p * VMAX, w * grad), 1);
console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
