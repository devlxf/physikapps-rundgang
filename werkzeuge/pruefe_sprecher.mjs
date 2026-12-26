// Prüft den Sprecher der Führung: Texte (daten/tour.json), Wegpunkte (js/tour.js), Satzgrenzen, Stimmenwahl und Aufnahmen.
// Aufruf: node werkzeuge/pruefe_sprecher.mjs
import { readFileSync, existsSync, statSync } from 'node:fs';
const ort = d => new URL('../' + d, import.meta.url), lies = d => readFileSync(ort(d), 'utf8'), q = lies('js/sprecher.js'), d = JSON.parse(lies('daten/tour.json'));
const { saetze, lesezeit, klartext, besteStimme, tour } = await import('data:text/javascript,' + encodeURIComponent(q.slice(q.indexOf('const rede ='), q.indexOf('// ---------------------------------------------------------------- Aufnahmen')))); Object.assign(tour, d);
let fehler = 0; const pruefe = (n, ist, soll) => { const ok = JSON.stringify(ist) === JSON.stringify(soll); if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(66), JSON.stringify(ist), ok ? '' : 'erwartet ' + JSON.stringify(soll)); };
const weg = [...lies('js/tour.js').matchAll(/sagt: '([^']+)'/g)].map(m => m[1]), namen = Object.keys(d.texte);
pruefe('Texte und Wegpunkte in derselben Reihenfolge', weg, namen); pruefe('Aussprache nur zu vorhandenen Texten', Object.keys(d.sprich).filter(k => !d.texte[k]), []); pruefe('Aufnahmen nur zu vorhandenen Texten', Object.keys(d.ton).filter(k => !d.texte[k]), []);
pruefe('Aufnahmen liegen bereit', Object.values(d.ton).filter(f => !existsSync(ort('assets/ton/tour/' + f)) || statSync(ort('assets/ton/tour/' + f)).size < 2000), []);
pruefe('Kein Satz geht beim Zerlegen verloren', namen.filter(k => saetze(klartext(k)).join(' ') !== klartext(k)), []); pruefe('Keine Auszeichnung im gesprochenen Text', namen.filter(k => /[<>&]/.test(klartext(k))), []);
pruefe('Kein Text dauert beim Lesen über 18 s', namen.filter(k => lesezeit(klartext(k)) > 18), []); console.log('       Lesezeit zusammen', namen.reduce((s, k) => s + lesezeit(klartext(k)), 0).toFixed(0), 's');
const S = (name, lang = 'de-DE') => ({ name, lang, voiceURI: name });
pruefe('Stimme: natürliche vor blecherner', besteStimme([S('eSpeak German'), S('Google Deutsch'), S('Microsoft Katja Online (Natural)')]).name, 'Microsoft Katja Online (Natural)'); pruefe('Stimme: englische kommt nicht infrage', besteStimme([S('Samantha', 'en-US')]), null); pruefe('Stimme: notfalls auch die blecherne', besteStimme([S('Alex', 'en-US'), S('espeak de', 'de')]).name, 'espeak de');
console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
