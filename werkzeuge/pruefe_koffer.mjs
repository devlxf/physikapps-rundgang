// Der Aluminiumkoffer in A315-O4 war nach einem Umbau schon einmal leer. Diese Prüfung achtet darauf, dass sein Inhalt
// beim Öffnen gebaut wird und dass ihn vorher nichts verrät.   Aufruf: node werkzeuge/pruefe_koffer.mjs
import { readFileSync, readdirSync } from 'node:fs';
const W = new URL('../', import.meta.url), lies = p => readFileSync(new URL(p, W), 'utf8');
let fehler = 0; const pruefe = (n, gut) => { console.log((gut ? 'ok     ' : 'FEHLER ') + n); if (!gut) fehler++; };
const zeile = lies('js/zaehlergeraete.js').split('\n').find(z => z.startsWith('MODELLE.ofAlukiste=')) || '';
pruefe('Der geöffnete Koffer hat einen Inhalt', /if\(stufe>0\)schatz\(s\)/.test(zeile) && /export function schatz\(s\)/.test(lies('js/kofferinhalt.js')));
pruefe('Der Koffer im Schrank benutzt dieses Modell', /modell:'ofAlukiste',n:'Aluminiumkoffer'\}/.test(lies('js/oberfaecher.js')));
const wort = /gold(schatz|münze)|schatz(kiste|truhe)|\bschatz\b/i, texte = ['README.md', 'index.html', ...readdirSync(new URL('daten/', W)).filter(f => f.endsWith('.json')).map(f => 'daten/' + f)];
pruefe('Kein Hinweis in Anleitung, Oberfläche und Texten', !texte.some(f => wort.test(lies(f))));
process.exit(fehler ? 1 : 0);
