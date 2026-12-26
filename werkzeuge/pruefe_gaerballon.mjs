// Prüft den Gärballon mit Heizdraht (js/gaerballon.js, js/gaerglas.js): Inhalt, Erwärmung, Blasen, Steighöhe.
// Aufruf: node werkzeuge/pruefe_gaerballon.mjs
import { readFileSync } from 'node:fs';
const lies = (n, a, b) => { const q = readFileSync(new URL('../js/' + n, import.meta.url), 'utf8'); return q.slice(q.indexOf(a), q.indexOf(b)); };
const { GB, KAP, anfang, schritt, inhaltAus, PROFIL, inhalt } = await import('data:text/javascript,' + encodeURIComponent('const { PI, sin, cos, abs, max, min, round, random } = Math;' + lies('gaerglas.js', 'export const PROFIL', 'export const ROHR') + lies('gaerglas.js', 'export const inhalt', 'neueMaterialien({') + lies('gaerballon.js', 'export const GB', '// ---------------------------------------------------------------- Teile')));
let fehler = 0; const pruefe = (n, ist, soll, d) => { const ok = Math.abs(ist - soll) <= d; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(72), ist.toFixed(3), 'erwartet', soll.toFixed(3)); };
pruefe('Inhalt aus dem Umriss / l', inhalt(PROFIL) * 1000, GB.V * 1000, .5); pruefe('Wärmekapazität der Luft / J/K', KAP, 55.5, 1);
const z = anfang(); let t = 0, erste = 0; while (t < 400) { const ml = schritt(z, 25 / GB.R, .05); t += .05; if (ml > 0 && !erste) erste = t; } const d = 10 / GB.k; pruefe('Erwärmung im Gleichgewicht bei 10 W / K', z.dT, d, .01); pruefe('Erste Blase nach einigen Sekunden / s', erste, 8.5, 2.5);
const raus = GB.V * 1e6 * (1 - (GB.p0 + GB.rg * GB.tief) / GB.p0 * GB.T0 / (GB.T0 + d)); pruefe('Ausgetretene Luft / ml', z.aus, raus, 1); pruefe('  passt in den Zylinder', +(z.aus < GB.voll), 1, 0); pruefe('  am Ende blubbert nichts mehr / ml in 10 s', schritt(z, 10, 10), 0, .01);
for (let i = 0; i < 8000; i++) schritt(z, 0, .05); pruefe('Nach dem Abkühlen: Zimmertemperatur / K', z.dT, 0, .001); pruefe('  Steighöhe / m', z.x, raus / 1e6 / GB.V * GB.p0 / GB.rg, .0005); pruefe('  bleibt unter dem Ballon', +(z.x < GB.hoch), 1, 0); pruefe('  Inhalt aus Luftmenge und Steighöhe / l', inhaltAus(z.aus, z.x), GB.V * 1000, .1);
const w = anfang(); let ml = 0; for (let i = 0; i < 8000; i++) ml += schritt(w, GB.hand, .05); pruefe('Hände auf dem Ballon: Wasser sinkt um etwa 2 cm / cm', w.x * 100, -2.1, .3); pruefe('  aber es blubbert nicht / ml', ml, 0, 0);
console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
