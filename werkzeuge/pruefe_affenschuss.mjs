// Prüft die Rechnung des Affenschusses (js/affenschuss.js): Wer auf die Mitte zielt, trifft sie, solange die Karte noch fällt.
// Aufruf: node werkzeuge/pruefe_affenschuss.mjs
import { readFileSync } from 'node:fs';
const q = readFileSync(new URL('../js/affenschuss.js', import.meta.url), 'utf8'), a = q.search(/\/\/ -+ Rechnung/), b = q.search(/\/\/ -+ Teile/), M = await import('data:text/javascript,' + encodeURIComponent(q.slice(a, b)));
let fehler = 0; const pruefe = (n, ist, soll, d) => { const ok = Math.abs(ist - soll) <= d; if (!ok) fehler++; console.log((ok ? 'ok     ' : 'FEHLER ') + n.padEnd(76), ist.toFixed(4), 'erwartet', soll.toFixed(4)); }, { AF } = M;
const faellt = Math.sqrt(2 * (AF.mitte - AF.unten) / 9.81); console.log('Die Karte ist nach', faellt.toFixed(3), 's unten.');
let mitte = 0, spaet = 0; for (let w = 100; w <= 240; w += 10) for (let h = 40; h <= 160; h += 10) for (let x = 10; x <= 40; x += 5) { const d = w / 100, s = { h: h / 100, a: M.zielwinkel(h / 100, d), v: M.tempo(x / 100) }, r = M.auftreffen(s, d); if (r.t < faellt) { mitte++; if (Math.abs(r.ab) > 1e-9) { fehler++; console.log('FEHLER ', w, h, x, r); } const f = M.auftreffen(s, d, false); if (Math.abs(f.ab + 9.81 / 2 * f.t ** 2) > 1e-9) { fehler++; console.log('FEHLER festgeklebt', w, h, x, f); } } else spaet++; }
console.log('ok      auf die Mitte gezielt:', mitte, 'Einstellungen treffen genau,', spaet, 'kommen zu spät an'); pruefe('Es gibt beide Fälle', mitte > 300 && spaet > 30 ? 1 : 0, 1, 0);
{ const s = { h: .9, a: M.zielwinkel(.9, 2, .1), v: M.tempo(.3) }; pruefe('10 cm zu hoch gezielt trifft 10 cm zu hoch', M.auftreffen(s, 2).ab, .1, 1e-9); }
{ const s = { h: .9, a: M.zielwinkel(.9, 2), v: M.tempo(.3) }, r = M.auftreffen(s, 2, false); console.log('        Grundeinstellung: Flugzeit', r.t.toFixed(3), 's, festgeklebt', (r.ab * 100).toFixed(1), 'cm unter der Mitte'); pruefe('  Karte noch getroffen, wenn sie klebt? Nein, unter der Karte', Math.abs(r.ab) > .17 ? 1 : 0, 1, 0); }
console.log(fehler ? fehler + ' Abweichungen' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
