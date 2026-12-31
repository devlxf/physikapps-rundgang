// Rechnungen der Projektionsversuche in A316: Lissajous-Figuren, Diaprojektor, Raumbilder und Ball im Gitterkondensator.
//   node werkzeuge/pruefe_projektion.mjs
import { PROJEKTION, punkt, umlauf, vorDerWand, AUGE, HUB, DIA, diabild, gegenstandsweite, unschaerfe, uebersprechen, GITTER, ballladung, ballort, schattenmass } from '../js/projektionsauftraege.js';
let gut = 0, schlecht = 0; const nah = (was, ist, soll, tol = .01) => { const ok = Math.abs(ist - soll) <= tol * Math.max(1e-12, Math.abs(soll)); ok ? gut++ : (schlecht++, console.log('FEHLER', was, ist, 'statt', soll)); }, wahr = (was, b) => { b ? gut++ : (schlecht++, console.log('FEHLER', was)); };
// Figur: Verhältnis, Drehung und Ausschlag
const u = umlauf(142.59, 143.54); wahr('1 : 1 erkannt', u.a === 1 && u.b === 1); nah('Drehung bei 0,95 Hz Unterschied', u.T, 1 / .95); const v = umlauf(100, 150); wahr('2 : 3 steht still', v.a === 2 && v.b === 3 && v.T === Infinity);
const z = { g1: true, g2: true, u1: 6, u2: 4, f1: 100, f2: 200, fein: 0, p1: 0, p2: .4 }; let mx = 0, my = 0; for (let i = 0; i < 4000; i++) { const [x, y] = punkt(z, -i / 4000 * .01); mx = Math.max(mx, Math.abs(x)); my = Math.max(my, Math.abs(y)); } nah('Breite', mx, 6 * HUB); nah('Höhe', my, 4 * HUB); wahr('nur ein Generator gibt einen Strich', punkt({ ...z, g2: false }, .0012)[1] === 0);
// Raumbild: Strahlensatz aus beiden Augen gerechnet
for (const s of [-.12, -.05, .03]) { const D = 4.7, w = vorDerWand(s, D), e = AUGE; /* linker Strahl: Auge −e/2 → Bild −s/2, rechter: e/2 → s/2 */ const t = (D - w) / D, l = -e / 2 + (-s / 2 + e / 2) * t, r = e / 2 + (s / 2 - e / 2) * t; nah('Strahlen treffen sich, s = ' + s, l + 1, r + 1, 1e-9); wahr('Seite der Wand, s = ' + s, Math.sign(w) === -Math.sign(s)); } wahr('schielt nach außen', vorDerWand(.08, 4.7) === null);
// Diaprojektor
const f = .15, b = 7.7, g = gegenstandsweite(f, b); nah('Linsengleichung', 1 / g + 1 / b, 1 / f, 1e-9); nah('Abbildungsmaßstab', diabild(f, b).m, b / g, 1e-9); nah('Bildbreite', diabild(f, b).B, DIA.b * b / g, 1e-9); wahr('scharf ohne Fehlstellung', unschaerfe(f, b, 0) === 0); { const dx = 1e-4, g2 = g + dx, b2 = f * g2 / (g2 - f), kreis = f / 2.8 * Math.abs(b2 - b) / b2; nah('Unschärfekreis', unschaerfe(f, b, dx), kreis, .06); }
// Polfilter
wahr('Rot-Grün trennt immer', uebersprechen(0, 0, 40) < .05); nah('weiße Wand mischt', uebersprechen(1, 0, 0), .5); nah('Kopf um 45 Grad', uebersprechen(1, 1, 45), .5, .01); wahr('aufrecht sauber', uebersprechen(1, 1, 0) < .02);
// Ball
const q = ballladung(5), x = ballort(q, 8, .2), F = q * 8000 / .2; nah('Ladung bei 5 kV', q, 1.113e-8, .01); nah('Winkel aus Kraft und Gewicht', Math.tan(Math.asin(x / GITTER.L)), F / (GITTER.m * 9.81), 1e-6); nah('doppelte Spannung', ballort(q, 8, .2) / ballort(q, 4, .2), 2, .01); nah('doppelter Abstand', ballort(q, 8, .3) / ballort(q, 8, .15), .5, .01); wahr('Schatten kaum vergrößert', schattenmass(6.6) > 1.15 && schattenmass(6.6) < 1.25); wahr('vier Aufgaben', PROJEKTION.length === 4 && PROJEKTION.every(v => v.spalten.length === 4 && v.schritte.length >= 3));
console.log(`${gut} Prüfungen in Ordnung, ${schlecht} Fehler`); process.exit(schlecht ? 1 : 0);
