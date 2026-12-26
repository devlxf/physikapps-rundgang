// Prüft die Rechnung der Wasserrakete (js/wasserrakete.js): Füllung, Druck, Energie, Pumpe.
// Aufruf: node werkzeuge/pruefe_wasserrakete.mjs
import { readFileSync } from 'node:fs';
const q = readFileSync(new URL('../js/wasserrakete.js', import.meta.url), 'utf8'), a = q.indexOf('export const RK'), b = q.indexOf('// ---------------------------------------------------------------- Faden');
const { RK, hub, lade, flug, luftraum } = await import('data:text/javascript,' + encodeURIComponent('const { PI, sin, cos, abs, sqrt, max, min } = Math;' + q.slice(a, b)));
let fehler = 0; const pruefe = (n, ist, soll, d) => { const ok = Math.abs(ist - soll) <= d; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(70), ist.toFixed(3), 'erwartet', soll.toFixed(3)); };
const L = 7.6, w = .123, los = (ml, bar) => { const z = lade(ml, bar); let vm = 0; while (z.t < 8 && z.s < L) { flug(z, .002, w); vm = Math.max(vm, z.v); if (z.t > .5 && z.v <= 0) break; } return { ...z, da: z.s >= L, vm }; };
const F = [0, 50, 100, 150, 200, 250, 300, 400, 500, 600, 800, 1000]; for (const bar of [.75, 1, 2, 3]) console.log(bar + ' bar:', F.map(ml => { const z = los(ml, bar); return ml + ' ml ' + (z.da ? z.t.toFixed(2) + ' s' : z.s.toFixed(1) + ' m'); }).join(' | '));
const best = bar => F.map(ml => [los(ml, bar), ml]).filter(([z]) => z.da).sort((x, y) => x[0].t - y[0].t)[0][1]; pruefe('schnellste Füllung bei 1 bar in ml', best(1), 200, 50); pruefe('schnellste Füllung bei 2 bar in ml', best(2), 225, 75); pruefe('ohne Wasser kommt sie bei 1 bar nicht an', +los(0, 1).da, 0, 0); pruefe('ganz voll kommt sie auch bei 3 bar nicht an', +los(1000, 3).da, 0, 0); pruefe('mit 200 ml und 1 bar kommt sie an', +los(200, 1).da, 1, 0);
const z = los(200, 2), E = 2e5 * .8e-3 / .4 * 1.5; pruefe('Bewegungsenergie bleibt unter der Energie der Druckluft', +(RK.m * z.vm ** 2 / 2 < E), 1, 0);
const n = ml => { let p = 0, i = 0; while (p < 2) { p = hub(p, ml); i++; } return i; }; pruefe('Hübe bis 2 bar bei 100 ml Wasser', n(100), Math.ceil(2 / (1.013 * .25 / .9)), 0); pruefe('bei 700 ml braucht man viel weniger Hübe', +(n(700) <= 3), 1, 0); pruefe('Das Ventil begrenzt auf 3 bar', hub(2.9, 900), 3, 1e-9); pruefe('Luftraum bei 300 ml in ml', luftraum(300) * 1e6, 700, 1e-6);
console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
