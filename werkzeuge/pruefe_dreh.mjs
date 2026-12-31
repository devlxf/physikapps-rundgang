// Prüft die Rechnung der Versuche aus Schrank 1 in A316: node werkzeuge/pruefe_dreh.mjs
import * as D from '../js/rotationsphysik.js';
let fehler = 0; const { PI, abs, sqrt, cos, sin, acos } = Math, grad = PI / 180;
const pruefe = (was, ist, soll, tol) => { const ok = abs(ist - soll) <= tol; if (!ok) fehler++; console.log(`${ok ? '  ok ' : 'FEHLER'} ${was}: ${(+ist).toPrecision(5)} (erwartet ${(+soll).toPrecision(5)})`); };
const wahr = (was, w) => { if (!w) fehler++; console.log(`${w ? '  ok ' : 'FEHLER'} ${was}`); };
// Rotor
const f0 = D.rotorgrenze(.75); pruefe('Rotor: Reibungszahl aus der Grenzfrequenz', D.reibungszahl(f0), .75, 1e-9); wahr('Rotor: Grenzfrequenz zwischen 2 und 3,5 Hz', f0 > 2 && f0 < 3.5); pruefe('Stroboskop: f = f_Blitz zeigt eine Marke', D.stehbilder(3, 3), 1, 0); pruefe('Stroboskop: doppelte Blitzfrequenz zeigt zwei', D.stehbilder(3, 6), 2, 0); pruefe('Stroboskop: halbe Blitzfrequenz zeigt eine', D.stehbilder(3, 1.5), 1, 0); pruefe('Stroboskop: 2/3 zeigt zwei', D.stehbilder(3, 2), 2, 0);
// Die Diagonale aus Gewicht und Fliehkraft steht im Gleichgewicht senkrecht zur Rinne.
for(const f of [1.5,2,2.7]){
  const a=D.schwebewinkel(f,.15),k=D.schwebekraefte(a,f,.15);
  pruefe('Kräfteparallelogramm bei '+f+' Hz',Math.atan2(k.x,-k.y),a,1e-8);
}
// Kugelschwebe: Endlage der Bewegungsgleichung gegen cos α = g/(ω² R)
for (const f of [1.1, 1.5, 2.2]) { const q = { a: .02, v: 0 }; for (let i = 0; i < 3000; i++) D.schwebe(q, .01, f, .15); pruefe(`Kugelschwebe ${f} Hz: Winkel`, q.a, Math.max(.004, D.schwebewinkel(f, .15)), .003); } pruefe('Kugelschwebe: Höhe ist R − g/ω²', D.schwebehoehe(2, .15), .15 - 9.81 / (4 * PI) ** 2, 1e-9);
// Rotierendes Pendel: Schwingungsdauer, Ebene bleibt
{ const q = { x: .05, z: .02, vx: 0, vz: 0 }; let t = 0, n = 0, alt = q.x; while (n < 10) { D.pendel(q, .001, .2, 1e9); t += .001; if (alt < 0 && q.x >= 0) n++; alt = q.x; } pruefe('Pendel: Schwingungsdauer', (t - 0) / 9.75, 2 * PI * sqrt(.2 / 9.81), .01); pruefe('Pendel: Ebene unverändert', q.z / q.x, .4, .01); } pruefe('Foucault: 52° nördlicher Breite', D.foucault(52 * grad), 30.4, .1);
// Küvette: Volumen erhalten, Kreuzungspunkt der drei Parabeln, Angaben des Geräteblatts
const b = .0695, w0 = sqrt(981) / 2 / (2 * PI) * 1; for (const f of [1, 2.49, 4, 5, 6]) { const y = D.wasserlinie(f, b, .1), n = 4000; let V = 0; for (let i = 0; i < n; i++) V += y((i + .5) / n * b) / n; pruefe(`Küvette ${f} Hz: Volumen`, V, .1, 2e-4); }
pruefe('Küvette: ω₀ in Hz', w0, 2.49, .005); [1, 1.5, 2].forEach((k, i) => { pruefe(`Küvette: Scheitel bei ${k} ω₀ in cm`, 100 * D.scheitel(k * w0, b, .1), [8, 5.5, 2][i], .06); pruefe(`Küvette: Höhe bei 4 cm für ${k} ω₀`, 100 * D.wasserlinie(k * w0, b, .1)(.04), 10, .06); });
// Seil: Anfang, Ende, Zahl der Bäuche bei den Eigenfrequenzen
for (const n of [1, 3, 6]) { const F = 2, f = D.eigenfrequenz(n, F), A = x => Math.hypot(...D.seilwelle(x, f, F)); pruefe(`Seil n = ${n}: Auslenkung am Anfang`, A(0), 1, 1e-9); pruefe(`Seil n = ${n}: Ende fest`, A(D.NW.L), 0, 1e-9); let bauch = 0; for (let i = 1; i < 999; i++) { const x = i / 1000 * D.NW.L; if (A(x) > A(x - .001) && A(x) >= A(x + .001)) bauch++; } pruefe(`Seil n = ${n}: Bäuche`, bauch, n, 0); wahr(`Seil n = ${n}: Bauch deutlich größer als die Erregung (${Math.max(...[...Array(400)].map((_, i) => A(i / 400 * D.NW.L))).toFixed(2)}-fach)`, Math.max(...[...Array(400)].map((_, i) => A(i / 400 * D.NW.L))) > 1.8); const daneben = D.eigenfrequenz(n + .5, F); wahr(`Seil n = ${n}: daneben kleiner`, Math.max(...[...Array(400)].map((_, i) => Math.hypot(...D.seilwelle(i / 400 * D.NW.L, daneben, F)))) < 1.3); }
wahr('Nutrolle: Bohrung 1 und 90° gibt Kreis', D.schwingform(D.nutbewegung(1, true, PI / 2)) === 'zirkular'); wahr('Nutrolle: Bohrung 2 und 90° gibt Ellipse', D.schwingform(D.nutbewegung(2, true, PI / 2)) === 'elliptisch');
// Reifen: gleicher Umfang
for (const f of [3, 6]) { const e = D.abplattung(f), { a, b } = D.ellipse(e, .112); let U = 0, n = 2000; for (let i = 0; i < n; i++) { const w = 2 * PI * (i + .5) / n; U += Math.hypot(a * sin(w), b * cos(w)) * 2 * PI / n; } pruefe(`Reifen ${f} Hz: Umfang`, U, 2 * PI * .112, 2e-5); }
// Fliehkraftregler: Hub wächst mit f, ohne Feder und Hülse wie ein Kegelpendel
{ const P = { ...D.FL, D: 0, huelse: 0, r0: 0 }; pruefe('Regler ohne Feder: Kegelpendel', cos(D.reglerwinkel(2.5, P)), 9.81 / ((5 * PI) ** 2 * .1), 1e-6); const h = [1, 2, 3, 4, 5].map(f => D.reglerhub(f)); wahr('Regler: Hub wächst: ' + h.map(x => (x * 1000).toFixed(1)).join(' / ') + ' mm', h.every((x, i) => !i || x > h[i - 1])); }
// Kugelpaar: Gleichgewicht bei m₁ r₁ = m₂ r₂, daneben rutscht es zum schwereren Produkt
{ const r1 = D.ausgewogen(); pruefe('Kugelpaar: m₁ r₁ = m₂ r₂', .025 * r1, .058 * (.11 - r1), 1e-12); const lauf = x => { const q = { x, v: 0 }; for (let f = 0; f < 3; f += .002) D.kugelpaar(q, .02, f); return q.x; }; pruefe('Kugelpaar: ausgewogen bleibt liegen', lauf(r1), r1, 1e-9); wahr('Kugelpaar: 5 mm weiter außen fliegt nach links', lauf(r1 + .005) > .13); wahr('Kugelpaar: 5 mm weiter innen zieht die schwere Kugel', lauf(r1 - .005) < 0); }
// Trägheitsmoment
{ const t = r => D.fallzeit(D.stabmoment(r), .05), s = (t(.16) ** 2 - t(.04) ** 2) / (.16 ** 2 - .04 ** 2), s2 = (t(.1) ** 2 - t(.04) ** 2) / (.1 ** 2 - .04 ** 2); pruefe('Drehstab: t² wächst linear mit r²', s / s2, 1, 1e-9); wahr(`Drehstab: Fallzeiten ${[.04, .1, .16].map(r => t(r).toFixed(1)).join(' / ')} s`, t(.04) > 1.5 && t(.16) < 9); wahr(`Scheiben: Fallzeiten ${[0, 1, 2].map(i => D.fallzeit(D.scheibenmoment(i), .05).toFixed(1)).join(' / ')} s`, true); }
// Hohlspiegel
wahr(`Hohlspiegel: glühende Kugel im Brennpunkt ${D.sensorwaerme(1100, 1).toFixed(0)} K, 2 cm daneben ${D.sensorwaerme(1100, D.buendelung(D.HP.f, D.HP.f + .02, 'warm')).toFixed(0)} K, Eis ${D.sensorwaerme(273, 1).toFixed(2)} K`, D.sensorwaerme(1100, 1) > 300); wahr(`Hohlspiegel: Ticken ${[0, .06, .16].map(d => [D.HP.f, D.HP.f + d]).map(([q, e]) => D.schallpegel(D.buendelung(q, e, 'schall')).toFixed(0)).join(' / ')} dB`, D.schallpegel(1) > D.schallpegel(.1) + 6);
// Erde und Himmel
pruefe('Tageslänge 52,3° am 21. Juni', D.tagbogen(52.3 * grad, D.deklination(172)), 16.55, .1); pruefe('Tageslänge am Äquator', D.tagbogen(0, D.deklination(172)), 12, 1e-9); pruefe('Polarkreis im Winter', D.tagbogen(70 * grad, D.deklination(355)), 0, 0); pruefe('Mittagshöhe am 21. Juni', D.sonnenhoehe(52.3 * grad, D.deklination(172), 12) / grad, 61.1, .1); pruefe('Polarstern steht so hoch wie die Breite', D.sternhoehe(52 * grad, PI / 2, 1) / grad, 52, 1e-9);
pruefe('Wassereimer: Grenzfrequenz bei 1 m', D.eimergrenze(1), .4985, .001); pruefe('Wassereimer: keine Kraft am höchsten Punkt', D.eimerkraft(3, D.eimergrenze(1), 1, 0), 0, 1e-9);
console.log(fehler ? `\n${fehler} Fehler` : '\nAlles in Ordnung'); process.exit(fehler ? 1 : 0);
