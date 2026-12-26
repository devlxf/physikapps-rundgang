// Prüft die Kräfte im Statikbaukasten (js/statik.js, js/kraefteplan.js) an den drei Aufgaben aus dem Unterricht.
// Aufruf: node werkzeuge/pruefe_statik.mjs
import { readFileSync } from 'node:fs';
const lies = (n, a, b) => { const q = readFileSync(new URL('../js/' + n, import.meta.url), 'utf8'); return q.slice(q.indexOf(a), q.indexOf(b)); };
const { ST, form, kraefte, kp, summe, zerlege } = await import('data:text/javascript,' + encodeURIComponent('const { PI, sin, cos, tan, abs, max, min, round, hypot, atan2 } = Math, GR = PI / 180, g0 = 9.81;' + lies('kraefteplan.js', 'export const zerlege', 'export const massstab') + lies('statik.js', 'export const ST', '// ---------------------------------------------------------------- Zeichnungen')));
let fehler = 0; const pruefe = (n, ist, soll, d) => { const ok = Math.abs(ist - soll) <= d; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(66), ist.toFixed(3), 'erwartet', soll.toFixed(3)); };
const G = m => m * 9.81; { const [a, b] = kraefte(1, 5, 45, 0); pruefe('Ausleger 5 kg, 45°: Zug im Ausleger / N', a, G(5), 1e-6); pruefe('  Druck in der Strebe / N', b, -G(5) * Math.SQRT2, 1e-6); }
{ const [a, b] = kraefte(2, 2, 45, 0); pruefe('Brücke 2 kg, 45°: Druck links / N', a, -G(2) / Math.SQRT2, 1e-6); pruefe('  Druck rechts / N', b, -G(2) / Math.SQRT2, 1e-6); }
{ const [a, b] = kraefte(3, 4, 15, 30), s = Math.sin(Math.PI / 4), c = w => Math.cos(w * Math.PI / 180); pruefe('Werbetafel 4 kg, 15° und 30°: Zug in Strebe 1 / N', a, G(4) * c(30) / s, 1e-6); pruefe('  Druck in Strebe 2 / N', b, -G(4) * c(15) / s, 1e-6); pruefe('  passt noch auf die Skala (6 kp)', +(Math.max(Math.abs(kp(a)), Math.abs(kp(b))) < ST.kp), 1, 0); }
{ const [a] = kraefte(0, 2, 60, 0); pruefe('Schiene 2 kg, 60°: jeder Stab trägt so viel wie die Last / N', a, G(2), 1e-6); }
for (let art = 0; art < 4; art++) for (const w of [[20, 60], [30, 50], [30, 60], [0, 20]][art]) for (const u of [15, 40]) { const f = form(art, w, u), F = zerlege(10, ...f.winkel), R = summe(F, ...f.winkel); pruefe(`Bau ${art}, Winkel ${w}/${u}: Summe der Kräfte hebt G auf`, Math.hypot(R[0], R[1] - 10), 0, 1e-9); const gut = [f.K, ...f.P].every(([x, y]) => Math.abs(x) <= .335 && y >= .1 && y <= .58); pruefe('  alles bleibt auf der Tafel', +gut, 1, 0); }
console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
