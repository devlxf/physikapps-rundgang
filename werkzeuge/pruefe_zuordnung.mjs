// Jede Kennung in js/zuordnung.js muss anderswo als Versuch vorkommen (Auftragslisten, versuchsliste.js, Aufgabentexte der Kästen).
import fs from 'node:fs';
const alles = fs.readdirSync('js').filter(f => f.endsWith('.js') && f !== 'zuordnung.js').map(f => fs.readFileSync('js/' + f, 'utf8')).join('\n'), q = fs.readFileSync('js/zuordnung.js', 'utf8').split('const BLATT')[0];
const ids = new Set([...q.matchAll(/(?:: ?|, |\[)'([a-z][a-z0-9-]+)'/g)].map(m => m[1])), schlecht = [...ids].filter(i => !new RegExp(`['"\`]${i}['"\`]|\\b${i}:|'${i.replace(/^eb|^oe/, '')}'`).test(alles));
console.log(ids.size + ' Versuche zugeordnet' + (schlecht.length ? ', unbekannt: ' + schlecht.join(', ') : ', alle bekannt.')); process.exitCode = schlecht.length ? 1 : 0;
