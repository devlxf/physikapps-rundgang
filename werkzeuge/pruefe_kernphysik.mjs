// Rechnung und Aufgaben zu den Kernphysikgeräten aus Schrank 7 und zur Rauchkammer: node werkzeuge/pruefe_kernphysik.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as K from '../js/kernphysik.js';
import { ZAEHLKERN, NEBELKERN, ABLENKKERN, RAUCHKERN } from '../js/kernauftraege.js';

const nah = (ist, soll, d, was) => assert(Math.abs(ist - soll) <= d, `${was}: ${ist} statt ${soll}`), folge = (a, e, n) => Array.from({ length: n + 1 }, (_, i) => a + (e - a) * i / n);
// Reichweiten in Luft: Am-241 rund 3 cm, Po-214 rund 6 bis 7 cm
nah(K.reichweite(4.55), 3.1, .2, 'Reichweite Am-241'); nah(K.reichweite(7.69), 6.8, .3, 'Reichweite Po-214'); nah(K.restenergie(7.09, 0), 7.09, 1e-9, 'Energie ohne Weg'); assert.equal(K.restenergie(4.55, 5), 0);
// Zählrate mal r² bleibt gleich, solange alle Teilchen ankommen, und endet hinter der größten Reichweite
{ const f = r => K.alpharate(K.AM241, r) * r * r; nah(f(2.4) / f(1.6), 1, .03, 'Abstandsgesetz'); assert(K.alpharate(K.AM241, 3.6) < .01 * K.alpharate(K.AM241, 2.4)); assert(K.alpharate(K.RA226, 5) > 1 && K.alpharate(K.RA226, 7.5) < .05); }
for (const q of [K.RA226, K.AM241]) { const n = folge(0, 9, 30).map(s => K.alpharate(q, 2, s)); n.reduce((a, b) => (assert(b <= a + 1e-9, 'Schwelle senkt die Rate'), b)); assert.equal(K.alpharate(q, 2, 0, true), 0); assert.equal(K.alpharate(q, 2, 0, false, 1), 0); }
// Zählrohr: Blei halbiert γ alle 12 mm, α bleibt schon im ersten Blech stecken
const rein = (a, x, mm) => K.rohrrate(a, x, mm) - K.ZAEHLROHR.null; nah(rein(2, 5, 12) / rein(2, 5, 0), .5, 1e-9, 'Halbwertsdicke'); assert.equal(rein(0, 1, 1), 0); assert(rein(0, 1, 0) > 100 && rein(0, 4, 0) < .01 * rein(1, 4, 0)); nah(K.rohrrate(3, 1), K.ZAEHLROHR.null, 1e-12, 'Nullrate'); assert(K.mittotzeit(1000) < 1000);
// Poisson: Mittelwert und Streuung
for (const m of [.5, 9, 400]) { const x = Array.from({ length: 6000 }, () => K.poisson(m)), M = x.reduce((a, b) => a + b) / x.length, V = x.reduce((a, b) => a + (b - M) ** 2, 0) / x.length; nah(M / m, 1, .07, 'Mittel'); nah(V / m, 1, .15, 'Streuung'); }
// Nebelkammer: stärkeres Drücken kühlt mehr ab, erst dann reicht es für Tröpfchen
nah(K.nebeltemperatur(0), 20, 1e-9, 'ohne Druck'); assert(K.nebeltemperatur(1) < -5 && K.nebeltemperatur(1) < K.nebeltemperatur(.5)); assert.equal(K.nebelart(.3), 0); assert.equal(K.nebelart(.9), 1); nah(K.SPUREN.reduce((a, b) => a + b[1], 0), 1, 1e-12, 'Anteile');
// Ablenkkammer: Rate sinkt mit jedem Feld, β braucht viel weniger Magnetfeld, das Vorzeichen allein ändert nichts
for (const art of [0, 1]) { const n0 = K.kammerrate(0, art, 0, 0); for (const g of [u => [u * 3000, 0], u => [0, u * .4]]) folge(0, 1, 12).map(u => K.kammerrate(0, art, ...g(u))).reduce((a, b) => (assert(b <= a + 1e-9), b), n0); nah(K.kammerrate(0, art, 0, .1), K.kammerrate(0, art, 0, -.1), 1e-9, 'Vorzeichen'); }
assert(K.kammerrate(0, 1, 0, .02) / K.kammerrate(0, 1, 0, 0) < .6 && K.kammerrate(0, 0, 0, .02) / K.kammerrate(0, 0, 0, 0) > .95);
// Geschwindigkeitsfilter: Maximum bei B = E/v. Versetzte Spalte: Q/m = v/(B r)
const beste = f => folge(0, .44, 4400).reduce((a, B) => f(B) > f(a) ? B : a, 0), Bf = beste(B => K.kammerrate(0, 0, 3000, B)), Bs = beste(B => K.kammerrate(1, 0, 0, B));
nah(3000 / K.AKD.d / Bf / K.AKD.v, 1, .15, 'v aus dem Filter'); nah(K.AKD.v / (Bs * K.AKD.r) / K.QM, 1, .02, 'spezifische Ladung'); assert(K.kammerrate(1, 0, 0, 0) < .5);
{ const { v, br } = K.betateilchen(1); nah(v / 299792458, .941, .001, 'β mit 1 MeV'); nah(br, 4.74e-3, 2e-5, 'B r mit 1 MeV'); }
folge(0, 11, 22).map(K.flussdichte).reduce((a, b) => (assert(b >= a), b)); assert(K.luftdurchlass(.03) > .99 && K.luftdurchlass(1013) < .001); assert(K.zuendet(3000, 1) && !K.zuendet(3000, .02) && !K.zuendet(0, 1));
// Brownsche Bewegung: ⟨s²⟩ = 4 D t, kleine Teilchen sind schneller, Einsteins Formel mit Cunningham-Korrektur
const D = K.diffusion(.3); nah(D, 39.5 * 1.277, .5, 'Diffusionszahl bei 0,3 µm'); nah(K.verschiebungsquadrat(.3, 20, 10), 40 * D, 1e-9, 'vier D t'); assert(K.diffusion(.15) > 2 * D && K.diffusion(.3, 60) > D && K.sinkgeschwindigkeit(.6) > 3 * K.sinkgeschwindigkeit(.3));
{ let q = 0; const n = 20000; for (let i = 0; i < n; i++) q += 2 * D * 2 * (K.gauss() ** 2 + K.gauss() ** 2); nah(q / n / K.verschiebungsquadrat(.3, 20, 2), 1, .05, 'Zufallsschritte'); }
// Aufgaben, Geräteblätter und Einführungen
const L = [...ZAEHLKERN, ...NEBELKERN, ...ABLENKKERN, ...RAUCHKERN], B = JSON.parse(readFileSync(new URL('../daten/blaetter.json', import.meta.url))), S = JSON.parse(readFileSync(new URL('../daten/sprecher.json', import.meta.url)));
for (const v of L) { assert(v.titel && v.frage.endsWith('?') && v.schritte.length >= 3 && v.teile.length && v.schrank.length, v.id); assert(!/—|;/.test([v.titel, v.frage, v.merk, ...v.schritte, ...B[v.id].slice(0, 3), S.texte[v.id]].join(' ')), v.id + ': Satzzeichen'); assert.equal(B[v.id][3], v.id); assert(S.ton[v.id] && S.texte[v.id].length <= 200, v.id + ': Einführung'); }
console.log(L.length, 'Aufgaben zur Kernphysik und zur Brownschen Bewegung geprüft');
