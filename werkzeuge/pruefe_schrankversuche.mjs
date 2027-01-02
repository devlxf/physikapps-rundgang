// Prüft die Versuche aus den Glasschränken 2 bis 5 in A313 und die neuen aus A314 und A316: Aufgaben, Geräteblätter, Sprechertexte und Rechnungen.
// Aufruf: node werkzeuge/pruefe_schrankversuche.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as S from '../js/schrankauftraege.js';
import * as Z from '../js/schrankauftraege2.js';
import * as D from '../js/schrankauftraege3.js';
const lies = p => JSON.parse(readFileSync(new URL('../' + p, import.meta.url), 'utf8')), nahe = (x, y, e) => assert(Math.abs(x - y) <= e, x + ' ≠ ' + y), L = S.SCHRANKVERSUCHE, blaetter = lies('daten/blaetter.json'), titel = lies('daten/geraete.json').titel, { texte } = lies('daten/sprecher.json');
assert(L.length >= 25); assert.equal(new Set(L.map(v => v.id)).size, L.length);
for (const v of L) {
  assert(v.titel && v.frage.endsWith('?') && v.schritte.length >= 2 && v.teile.length && v.schrank.length, v.id); for (const s of v.schrank) assert(titel[s], v.id + ': Schrank ' + s);
  assert(!/—|;/.test([v.titel, v.frage, ...v.schritte, v.merk].join(' ')), v.id + ': Satzzeichen'); assert(texte[v.id], v.id + ': Sprechertext'); assert(blaetter[v.id === 'influenz' ? 'halbkugeln' : v.id], v.id + ': Geräteblatt');
}
// Elektrostatik: doppelte Spannung gibt doppelte Ladung und vierfache Kraft; gleichnamig auseinander, ungleichnamig zusammen
nahe(S.kugelladung(20) / S.kugelladung(10), 2, 1e-9); nahe(S.kugelladung(10), 2.225e-8, 1e-10); nahe(S.coulombkraft(1e-8, 1e-8, .1), 8.99e-5, 1e-7); assert(S.ballabstand(20, 20, .1) > S.ballabstand(10, 10, .1) && S.ballabstand(10, 10, .1) > .1 && S.ballabstand(10, -10, .15) < .15);
assert(S.schlagzahl(20, .1) > S.schlagzahl(12, .1)); assert(S.glockentakt(2) === 0 && S.glockentakt(6) > S.glockentakt(4));
// Kondensator: 26 cm Durchmesser und 2 mm Luft sind 235 pF; Glas und Wasser vergrößern die Kapazität
nahe(S.kapazitaet(S.PLATTEN.A, 2) * 1e12, 235, 1.5); nahe(S.kapazitaet(S.PLATTEN.A / 2, 2) * 2, S.kapazitaet(S.PLATTEN.A, 2), 1e-15); nahe(S.kondenergie(60e-6, 1000), 30, 1e-9); for (const s of S.STOFFE.slice(1)) assert(S.kapazitaet(S.PLATTEN.A, s.d, s) > S.kapazitaet(S.PLATTEN.A, s.d), s.n);
// Laden mit Strombegrenzung: erst gleichmäßig mit 2 mA, dann immer langsamer. Viele kleine Schritte ergeben dasselbe wie ein großer
nahe(S.lade(0, 1000, 60e-6, 6), 200, 1e-9); { let u = 0; for (let i = 0; i < 4000; i++) u = S.lade(u, 1000, 60e-6, .01); nahe(u, S.lade(0, 1000, 60e-6, 40), 1e-6); const g = [0, 10, 20, 30, 40].map(t => S.lade(0, 1000, 60e-6, t)), d = g.slice(1).map((v, i) => v - g[i]); assert(d.every((v, i) => !i || v < d[i - 1] + 1e-9) && g[4] < 1000); assert(S.lade(0, 1000, 120e-6, 20) < S.lade(0, 1000, 60e-6, 20)); nahe(S.ladestrom(1000, 0), 2e-3, 1e-12); nahe(S.ladestrom(1000, 970), 1e-4, 1e-12); }
// Induktion: geschlitzter Ring bleibt liegen, gekühlter springt höher, U = B l v, Waltenhofen, Rohr
assert(S.sprunghoehe(6, 0) > .1 && S.sprunghoehe(6, 1) === 0 && S.sprunghoehe(4, 2) > S.sprunghoehe(4, 0)); nahe(S.bewegungsspannung(2, .08, .2), .07 * .08 * .2, 1e-12);
const w = [0, 1, 2, 3].map(a => S.schwingungen(a, 1)); assert(w[0] < w[3] && w[2] < w[3] && w[3] < w[1] && S.schwingungen(0, 0) > w[1]); nahe(S.halbwert(0) * S.bremsrate(0), Math.log(2), 1e-12);
nahe(S.rohrzeit(3, true), Math.sqrt(2 * S.ROHRL / S.G), 1e-3); nahe(S.rohrzeit(0, false), S.rohrzeit(3, true), 1e-6); assert(S.rohrzeit(0, true) > 5 && S.rohrzeit(1, true) > S.rohrzeit(0, true) && S.rohrzeit(2, true) < S.rohrzeit(0, true));
{ const a = S.leitung(1, 30), b = S.leitung(10, 30); assert(b.PL > 3 * a.PL && b.PV < a.PV); }
// Kraft auf Ströme: F = B I s, Kompass unter dem Draht, Zange
nahe(S.stromkraft(.085, 10, .08), .068, 1e-9); nahe(S.drahtfeld(5, .03), 3.333e-5, 1e-8); nahe(S.nadelwinkel(5, .05) * 180 / Math.PI, 45, .1); assert.equal(S.zangenstrom(20, 100, 1, 1), 0); nahe(S.zangenstrom(20, 100, 0, 3), .6, 1e-9);
// Elektrische Sicherheit: barfuß 230 mA, mit Schuhen knapp 5 mA, der FI greift nur, wenn Strom zur Erde fließt
nahe(S.koerperstrom(0, false), .23, 1e-9); nahe(S.koerperstrom(1, false), .00479, 1e-4); assert(S.koerperstrom(0, false) > S.NETZ.FI && S.koerperstrom(2, false) < S.NETZ.FI && S.koerperstrom(2, true) > .2); assert(S.NETZ.U / S.NETZ.schleife > 5 * S.NETZ.LS && S.koerperstrom(0, false) < S.NETZ.LS);
// Neue Versuche: gleiche Regeln für Texte, dazu die Rechnungen
for (const v of [...Z.POTENTIAL, ...Z.MAGNET, ...Z.INDUKT2, ...Z.KAPAZ2, ...Z.PIEZO, ...Z.STRAHLUNG, ...D.FELD3, ...D.DREH3, ...D.MODELL3, ...D.HOERGRENZE, ...D.SALZFLAMME]) {
  assert(v.titel && v.frage.endsWith('?') && v.schritte.length >= 2 && v.teile.length && v.schrank.length, v.id); for (const q of v.schrank) assert(titel[q], v.id + ': Schrank ' + q);
  assert(!/—|;/.test([v.titel, v.frage, ...v.schritte, v.merk].join(' ')), v.id + ': Satzzeichen'); assert(texte[v.id] && texte[v.id].length <= 200, v.id + ': Sprechertext'); assert(blaetter[v.id], v.id + ': Geräteblatt');
}
{ const F = Z.potentialfeld(0), w = [-.045, -.022, 0, .022, .045].map(x => F.bei(x, 0)), auf = w[4] > w[0] ? 1 : -1; for (let i = 1; i < 5; i++) assert((w[i] - w[i - 1]) * auf > .1, 'Potential steigt von Streifen zu Streifen'); nahe(w[2], .5, .02); nahe(F.bei(0, .05), F.bei(0, -.05), .02); }
assert(Z.polkraft(.01) > Z.polkraft(.02) && Z.polkraft(.02) > 0); nahe(Z.nadelneigung(0, 0), 65, 1e-9); nahe(Z.nadelneigung(0, 90), 90, 1e-9); nahe(Z.nadelneigung(3, 0), 0, 1e-9); // Kompassnadel quer zur Nordrichtung steht senkrecht
nahe(Z.drehwinkel(2, 4) / Z.drehwinkel(1, 4), 2, 1e-9); nahe(Z.drehwinkel(1, 8) / Z.drehwinkel(1, 4), 2, 1e-9); assert(Z.schwingdauer() > 4 && Z.schwingdauer() < 9);
nahe(Z.flaechenspannung(8, 0, .08, .1) / Z.flaechenspannung(8, 0, .04, .1), 2, 1e-9); nahe(Z.flaechenspannung(8, 0, .04, .1) / Z.flaechenspannung(8, 2, .04, .1), 2, 1e-9); assert.equal(Z.flaechenspannung(8, 0, .04, .3), 0);
assert(Z.rinnenstrom(true) > 500 && Z.rinnenstrom(true) > 3 * Z.rinnenstrom(false)); assert(Z.kochzeit(1) > 1 && Z.kochzeit(1) < 300); { const n = { T: 21, durch: false }; let t = 0; while (!n.durch && t < 200) { Z.nagelschritt(n, true, true, .02); t += .02; } assert(n.durch && t > 1, 'Nagel schmilzt nach ' + t); }
nahe(Z.wickelspannung(10, 0) / Z.wickelspannung(5, 0), 2, 1e-9); assert(Z.wickelspannung(8, 0) > Z.wickelspannung(8, 1) && Z.lampenlicht(3.5) === 1 && Z.lampenlicht(.5) === 0);
nahe(Z.ladestrom(8e-6, 25), 2e-4, 1e-12); nahe(Z.ladestrom(Z.REIHE[1].C, 10), 4 * Z.ladestrom(Z.REIHE[2].C, 10), 1e-12); nahe(Z.plattenkapazitaet(0, 1, 0) * 1e12, 442.7, .5); assert(Z.plattenkapazitaet(0, 1, 1) > 2 * Z.plattenkapazitaet(0, 1, 0));
nahe(Z.piezoladung(20) / Z.piezoladung(10), 2, 1e-9); nahe(Z.piezospannung(10), .317, .005); nahe(S.enddrehzahl(20, 1) / S.enddrehzahl(10, 1), 2, 1e-9); assert(S.enddrehzahl(20, 2) < S.enddrehzahl(20, 1)); // Bremse mit Gewicht am Faden
assert(Z.kuerzeste(0, false) < 280 && Z.kuerzeste(2, false) > 330 && Z.kuerzeste(3, false) > 380); assert(Z.nachleuchten(0) === 1 && Z.nachleuchten(30) < .1);
assert(Z.thermospannung(.95, 90) > 10 * Z.thermospannung(.06, 90)); nahe(Z.thermospannung(.95, 90) / Z.thermospannung(.92, 90), .95 / .92, 1e-9); assert(Math.abs(Z.thermospannung(.95, 20)) < 1e-9 && Z.abkuehlung(90, 1700, true) < Z.abkuehlung(90, 1700, false));
// Fünfte Liste: Kompass im Spulenfeld, kleines Helmholtz-Paar, Käfigläufer, Magnetmodell, Glühdrahtröhre
D.KOMPASS.forEach((_, i) => { nahe(D.nadelgegen(i, D.strom45(i), 0)[0] * 180 / Math.PI, 45, 1e-6); nahe(D.spulenfeld(i, D.strom45(i)), D.BERDE, 1e-12); }); nahe(D.BERDE * 1e6, 20.3, .1);
nahe(D.paarfeld(1, 0), D.HELM * D.PAAR.n / D.PAAR.R, 1e-9); nahe(D.paarfeld(1, .01) / D.paarfeld(1, 0), 1, .001); nahe(D.paarfeld(1, 0, -1, 1), 0, 1e-12);
for (const [f, soll] of [[1, .89], [2, 1.86], [5, 4.7]]) { const x = D.laeuferfrequenz(0, f, 1, 0); assert(x < f && Math.abs(x - soll) < .3, 'Käfig bei ' + f + ' Hz: ' + x); } assert(D.laeuferfrequenz(1, 2, 1, 0) === 0 && D.laeuferfrequenz(0, 2, 1, 14e-6) < D.laeuferfrequenz(0, 2, 1, 0));
{ const t = Float64Array.from({ length: 117 }, (_, i) => (i * 2.399) % (2 * Math.PI)), w = new Float64Array(117), lauf = (I, s) => { for (let i = 0; i < s / .002; i++) D.nadelschritt(t, w, I * D.FELDJE, Math.PI / 4, .002); return D.magnetisierung(t, Math.PI / 4); }; assert.equal(D.NADELN.length, 117); lauf(0, 2); const voll = lauf(3, 2), rest = lauf(0, 2), um = lauf(-3, 2); assert(voll > .95 && rest > .3 && rest < .9 && um < -.95, [voll, rest, um].join(' ')); }
{ let g = 0; for (let l = 3; l < 12; l += .01) g = Math.max(g, D.rohrresonanz(D.galton(l), D.GLUEH.c0)); nahe(g, 1, .01); nahe(D.galton(6), 10220, 10); assert(D.gluehstrom(D.GLUEH.Rmax) < .5 && D.gluehstrom(0) > D.GLUEH.durch); nahe(D.gluehstelle(700, 0, 1e4, 343, 1), 700, 1e-9); assert(D.gluehstelle(700, 343 / 4e4, 1e4, 343, 1) < 400); }
// Salzflamme: Nur das Natriumlicht wird im Schatten deutlich dunkler, ohne Salz bleibt alles hell, mehr Salz macht den Schatten dunkler
for (const i of [0, 1, 2]) nahe(D.schattenhelle(i, 0), 1, 1e-9);
nahe(D.schattenhelle(0, 1), .32, .02); assert(D.schattenhelle(0, .5) > D.schattenhelle(0, 1)); nahe(D.schattenhelle(1, 1), 1, 1e-6); assert(D.schattenhelle(2, 1) > .999 && D.schattenhelle(2, 1) < 1);
console.log(L.length + ' Versuche in A313 und dazu die neuen aus A314 und A316 geprüft: Aufgaben, Geräteblätter, Sprechertexte und Rechnungen.');
