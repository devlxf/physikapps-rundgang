// Prüft die Läutezeiten des Schulgongs (js/schulgong.js).
// Aufruf: node werkzeuge/pruefe_schulgong.mjs
import { readFileSync } from 'node:fs';
const q = readFileSync(new URL('../js/schulgong.js', import.meta.url), 'utf8'), { STUNDEN, uhrzeit, anlass, jetztStunde } = await import('data:text/javascript,' + encodeURIComponent(q.slice(q.indexOf('const minuten'), q.indexOf('// ---------------------------------------------------------------- Läuten'))));
let fehler = 0; const pruefe = (n, ist, soll) => { const ok = ist === soll; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(52), ist, ok ? '' : 'erwartet ' + soll); };
pruefe('elf Stunden', STUNDEN.length, 11); pruefe('jede dauert 45 Minuten', STUNDEN.every(([a, b]) => b - a === 45), true);
const zeiten = Array.from({ length: 1440 }, (_, m) => m).filter(m => anlass(m)); pruefe('Gongschläge am Tag (08:30 zählt nur einmal)', zeiten.length, 21); pruefe('erster', uhrzeit(zeiten[0]), '07:45'); pruefe('letzter', uhrzeit(zeiten.at(-1)), '17:00');
pruefe('08:30', anlass(510), 'Es gongt: Die 2. Stunde beginnt.'); pruefe('09:15', anlass(555), 'Es gongt: Die 2. Stunde ist zu Ende. 20 Minuten Pause.'); pruefe('09:35', anlass(575), 'Es gongt: Die 3. Stunde beginnt.'); pruefe('17:00', anlass(1020), 'Es gongt: Die 11. Stunde ist zu Ende. Schulschluss.'); pruefe('09:20 läuft keine Stunde', jetztStunde(560), -1); pruefe('10:00 läuft die dritte', jetztStunde(600), 2);
console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
