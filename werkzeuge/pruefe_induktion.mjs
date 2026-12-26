// Prüft die Rechnung des Induktionsversuchs (js/induktion.js) gegen die Messwerte aus dem Unterricht: CASSY-Lab-Datei
// (Dreieck, 0,5 Hz, 0,5 A) und Tafelbild (300 Windungen, 15 cm², ΔI/Δt = 2 A/s). Aufruf: node werkzeuge/pruefe_induktion.mjs
import { readFileSync } from 'node:fs';
const text = readFileSync(new URL('../js/induktion.js', import.meta.url), 'utf8'), a = text.indexOf('export const MU0'), b = text.indexOf('// ---------------------------------------------------------------- Teile');
const kern = 'const { PI, abs, max, hypot } = Math;\n' + text.slice(a, b) + '\nexport default 0;';
const M = await import('data:text/javascript;base64,' + Buffer.from(kern).toString('base64')); let fehler = 0; const ok = (n, b, w = '') => { console.log((b ? 'ok     ' : 'FEHLER ') + n + (w !== '' ? ' · ' + w : '')); if (!b) fehler++; };
const reihe = (art, f, I0, sp, rausch = 0) => Array.from({ length: 251 }, (_, i) => { const t = i * .02; return [t, I0 * M.welle(art, f * t), M.spannung(art, f, I0, sp, t || .01, t ? .02 : .01) + (Math.random() - .5) * rausch, false]; });
for (const [i, soll] of [[2, .263], [3, .164], [4, .111]]) { const u = M.plateau(reihe(1, .5, .5, M.SPULEN[i], 1e-5), 1) * 1e3; ok(`Dreieck, ${M.SPULEN[i][0]} Wdg., ${M.SPULEN[i][1] * 1e4} cm²: gemessen ${soll} mV`, Math.abs(u / soll - 1) < .05, u.toFixed(3) + ' mV'); }
{ const u = 300 * 15e-4 * M.flussdichte(2) * 1e6; ok('Tafelbild 332 µV bei 2 A/s', Math.abs(u / 332 - 1) < .03, u.toFixed(0) + ' µV'); }
for (const art of [1, 3]) for (const f of [.1, .5, 1, 2]) { const u = M.plateau(reihe(art, f, .5, M.SPULEN[2]), art), s = 300 * 25e-4 * M.flussdichte(M.aenderung(art, f, .5)); ok(`${M.FORMEN[art]}, ${f} Hz: Mittelwert trifft n·A·ΔB/Δt`, Math.abs(u / s - 1) < .02, (u / s).toFixed(4)); }
{ const p = i => M.plateau(reihe(1, .5, .5, M.SPULEN[i]), 1); ok('100 : 200 : 300 Windungen wie 1 : 2 : 3', Math.abs(p(1) / p(0) - 2) < 1e-6 && Math.abs(p(2) / p(0) - 3) < 1e-6); }
{ const R = reihe(1, .5, .5, M.SPULEN[2]); ok('Strom steigt → Spannung negativ (Lenz)', R[20][2] < 0 && R[70][2] > 0); }
{ const R = reihe(2, .5, .5, M.SPULEN[2]), g = Math.max(...R.map(p => Math.abs(p[2]))); ok('Rechteck: nur Nadeln beim Sprung, dazwischen null', R.filter(p => Math.abs(p[2]) > 1e-9).length <= 6 && g > 5e-3, (g * 1e3).toFixed(1) + ' mV'); ok('kein Mittelwert aus dem Rechteckstrom', M.aenderung(2, .5, .5) === null && M.aenderung(0, .5, .5) === null); }
{ const R = reihe(0, .5, .5, M.SPULEN[2]), i = R.reduce((a, p, i) => Math.abs(p[2]) > Math.abs(R[a][2]) ? i : a, 1); ok('Sinus: Spannung am größten, wo der Strom null ist', Math.abs(R[i][1]) < .05); }
console.log(fehler ? fehler + ' Fehler' : 'alles in Ordnung'); process.exit(fehler ? 1 : 0);
