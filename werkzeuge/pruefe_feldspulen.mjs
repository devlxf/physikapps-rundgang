// Prüft die Rechnung zu den Feldspulen (js/feldspulen.js). Aufruf: node werkzeuge/pruefe_feldspulen.mjs
import { readFileSync } from 'node:fs';
const text = readFileSync(new URL('../js/feldspulen.js', import.meta.url), 'utf8'), a = text.indexOf('export const MU0'), b = text.indexOf('// ---------------------------------------------------------------- Teile');
const M = await import('data:text/javascript;base64,' + Buffer.from('const { PI } = Math;\n' + text.slice(a, b)).toString('base64')); let fehler = 0; const ok = (n, b, w = '') => { console.log((b ? 'ok     ' : 'FEHLER ') + n + (w !== '' ? ' · ' + w : '')); if (!b) fehler++; };
const T = o => M.abschnitt({ art: 0, wdg: 1, lang: 1, l: .2, ...o }), mitte = t => (t.a + t.b) / 2, B = (o, I, x) => { const t = T(o); return M.feld(t, I, x ?? mitte(t)) * 1e3; }, nah = (a, b, p) => Math.abs(a / b - 1) < p;
ok('Foto vom 16.12.: 4,3 A in beiden Wicklungen, Teslameter 2,07 mT', nah(B({}, 4.3), 2.07, .04), B({}, 4.3).toFixed(2) + ' mT');
ok('halbe Windungszahl → halbes Feld', nah(B({ wdg: 0 }, 4), B({}, 4) / 2, 1e-9)); ok('doppelter Strom → doppeltes Feld', nah(B({}, 4), 2 * B({}, 2), 1e-9));
ok('halbe Länge → gleiches Feld (kürzere Spule etwas weniger)', nah(B({ lang: 0 }, 4), B({}, 4), .06) && B({ lang: 0 }, 4) < B({}, 4), (B({ lang: 0 }, 4) / B({}, 4)).toFixed(3));
ok('halber Radius bei gleicher Windungsdichte → gleiches Feld', nah(B({ art: 1 }, 4), B({ wdg: 0 }, 4), .03), (B({ art: 1 }, 4) / B({ wdg: 0 }, 4)).toFixed(3));
ok('am Ende der Spule halb so groß wie in der Mitte', nah(B({ art: 1 }, 4, .3), B({ art: 1 }, 4) / 2, .02)); ok('in der Mitte ± 10 cm überall gleich', nah(B({}, 4, .1), B({}, 4), .02));
ok('Mittelanzapfung: 60 Windungen auf 30 cm', T({ art: 1, wdg: 0 }).n === 60 && Math.abs(T({ art: 1, wdg: 0 }).b - T({ art: 1, wdg: 0 }).a - .3) < 1e-12);
const l = [.12, .2, .3, .43], v = l.map(l => B({ art: 2, l }, 10) * l); ok('verstellbare Spule: B · l fast gleich, kurze Spule darunter', v[0] < v[1] && v[1] < v[2] && nah(v[2], v[3], .02), v.map(x => x.toFixed(3)).join(' ')); ok('10 A auf 12 cm: unter 20 mT', B({ art: 2, l: .12 }, 10) < 20, B({ art: 2, l: .12 }, 10).toFixed(2) + ' mT');
ok('Zeigerinstrument 30 mV reicht für beide Wicklungen bei 5 A', B({}, 5) * 10 < 30, (B({}, 5) * 10).toFixed(1) + ' mV');
console.log(fehler ? fehler + ' Fehler' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
