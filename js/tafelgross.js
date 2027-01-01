// Tafelbilder zu den großen 3D-Projektionen in A314 (grossprojektion.js): Weltraum, Licht, Motoren und Kraftwerke.
// Zeichenfläche und Schreibweise wie in tafelmechanik.js. Strom, Energie, Bauwerke und Raketen stehen in tafelgross2.js
import { reihe } from './kreideskizze.js';

const { PI, sin, cos, sqrt, exp, min } = Math, G = PI / 180;
const kreis = (x, y, r, w) => [x + r * cos(w * G), y - r * sin(w * G)];

// ---------------------------------------------------------------- Weltraum
const umfang = S => {
  const x = .46, y = .64, r = .4; S.b(x, y, r, 18, 162, 'blau', 1.4).punkt(x, y, 'blau'); for (const X of [.06, .62, .74, .86]) S.p(X, -.02, X, .12, 'gelb');
  const A = kreis(x, y, r, 124), B = kreis(x, y, r + .1, 124); S.l([[x, y], [x, y - r - .1]], 'weiss', { dick: .9 }).l([[x, y], B], 'weiss', { dick: .9 }).l([[x, y - r], [x, y - r - .1]], 'rot', { dick: 2 }).l([A, B], 'rot', { dick: 2 }).p(x, -.02, x, .1, 'gelb').p(B[0], -.02, B[0], B[1] - .01, 'gelb').l([B, [B[0], .315]], 'gelb', { dick: .9 });
  S.b(x, y, .14, 90, 124, 'gruen').t(x - .055, y - .17, 'α', .045, 'gruen').b(...B, .09, 270, 304, 'gruen').t(B[0] + .035, B[1] + .135, 'α', .04, 'gruen').t(x + .03, .225, 'Syene', .034, 'rot', 'l').t(.165, .215, 'Alexandria', .034, 'rot', 'r').t(.32, .235, 'd', .042, 'blau');
  S.l([[.98, .5], [1.26, .5]]).l([[1.2, .5], [1.2, .18]], 'rot', { dick: 2.2 }).l([[1.2, .18], [1.02, .5]], 'gelb').l([[1.02, .5], [1.2, .5]], 'gruen', { dick: 2 }).b(1.2, .18, .1, 240, 270, 'gruen').t(1.165, .34, 'α', .042, 'gruen').t(1.225, .36, 'h', .042, 'rot', 'l').t(1.11, .56, 's', .042, 'gruen').t(1.08, .635, 'Stab und Schatten', .03);
};
const E_ = .8, ell = e => [.56 - .47 * cos(e), .27 - .47 * sqrt(1 - E_ * E_) * sin(e)];
const keplerbild = S => {
  const F = [.56 - .47 * E_, .27]; S.s(reihe(60, t => ell(t * 2 * PI + .3)), 'weiss', 1.2); S.sonne(...F, .032); S.punkt(.56 + .47 * E_, .27, 'weiss', .006);
  for (const [a, b] of [[-.97, .97], [PI - .18, PI + .18]]) { S.l([F, ...reihe(14, t => ell(a + (b - a) * t)), F], 'gruen', { dick: 1.3 }); } S.t(.2, .165, 'A_1', .038, 'gruen').t(.86, .286, 'A_2', .038, 'gruen');
  const P = ell(2.1); S.l([F, P], 'blau').l([[.56 + .47 * E_, .27], P], 'blau').punkt(...P, 'blau', .012).t(.4, .1, 'r_1', .042, 'blau').t(.835, .18, 'r_2', .042, 'blau', 'r').p(.56, .61, 1.03, .61, 'rot', { doppelt: true }).t(.9, .59, 'a', .042, 'rot').l([[.56, .57], [.56, .625]], 'rot', { dick: .7 }).l([[1.03, .32], [1.03, .625]], 'rot', { dick: .7 });
  S.p(...ell(3.6), ...ell(3.95), 'weiss');
};
const planeten = S => {
  S.b(-.03, .3, .11, -62, 62, 'gelb', 1.6).b(-.03, .3, .085, -62, 62, 'gelb'); const P = [['Merkur', .16, .011, 'blau'], ['Venus', .24, .018, 'blau'], ['Erde', .325, .019, 'blau'], ['Mars', .41, .014, 'blau'], ['Jupiter', .565, .066, 'gelb'], ['Saturn', .765, .055, 'gelb'], ['Uranus', .965, .036, 'gelb'], ['Neptun', 1.14, .035, 'gelb']];
  P.forEach(([n, x, r, f], i) => { { const w = Math.asin(.105 / (x + .25)) / G; S.b(-.25, .3, x + .25, -w, w, 'weiss', .6); } S.k(x, .3, r, f, 1.3); S.t(x, i % 2 ? .165 : .475, n, .034, f); }); S.l([[.69, .325], [.84, .275]], 'gelb', { dick: 1.3 }); S.p(.13, .575, .43, .575, 'blau', { doppelt: true }).t(.28, .635, 'Gestein', .036, 'blau').p(.5, .575, 1.18, .575, 'gelb', { doppelt: true }).t(.84, .635, 'Gas und Eis', .036, 'gelb').t(.03, .1, 'Sonne', .036, 'gelb');
};
const kanone = S => {
  const x = .44, y = .24, r = .13, R = .17; S.k(x, y, r, 'blau', 1.5).t(x, y + .016, 'Erde', .038, 'blau').l([[x - .035, y - r + .004], [x, y - R], [x + .035, y - r + .004]], 'weiss', { dick: 1.2 });
  const bahn = (p, e, a, b, v = 1) => reihe(40, t => { const w = a + (b - a) * t, q = p / (1 + v * e * cos(w * G)); return [x + q * sin(w * G), y - q * cos(w * G)]; });
  S.s(bahn(R * .5, .5, 0, 43, -1), 'rot', 1.3).s(bahn(R, 0, 0, 360), 'gelb', 1.3).s(bahn(R * 1.35, .35, 0, 360), 'gruen', 1.3).s(bahn(R * 2, 1, 0, 116), 'blau', 1.3).p(...bahn(R * 2, 1, 112, 116)[0], ...bahn(R * 2, 1, 112, 116)[40], 'blau');
  S.p(x, y - R, x + .12, y - R, 'weiss').t(x + .1, .03, 'v', .042); S.t(.44, .47, '1', .042, 'gelb').t(.7, .42, '2', .042, 'gruen', 'l').t(.93, .28, '3', .042, 'blau', 'l').t(.95, .07, 'v wird größer', .034).p(.82, .11, 1.06, .11, 'weiss');
};
const radialfeld = S => {
  const x = .34, y = .29, r = .085; S.k(x, y, r, 'blau', 1.5).t(x, y + .018, 'M', .045, 'blau'); for (let i = 0; i < 12; i++) S.p(...kreis(x, y, .3, i * 30 + 15), ...kreis(x, y, r + .012, i * 30 + 15), 'gelb'); for (const R of [.14, .2, .28]) for (let i = 0; i < 24; i += 2) S.b(x, y, R, i * 15, i * 15 + 15, 'gruen');
  S.t(.36, .645, 'V = konstant', .036, 'gruen').punkt(...kreis(x, y, .28, 0), 'rot', .013).t(.66, .305, 'm', .042, 'rot'); S.bild(.84, .55, .42, .45, 'r', 'F', t => min(1, .11 / (.32 + t) ** 2), 'rot'); S.d(.84 + .055, .55, .84 + .055, .2, 'weiss').t(.9, .605, 'r_E', .034);
};
const saalbild = S => {
  S.l([[.02, .02], [.02, .56], [.62, .56], [.62, .02], [.02, .02]], 'weiss', { dick: 1.3 }); for (let i = 0; i < 5; i++) S.p(.07 + i * .125, .05, .07 + i * .125, .53, 'gelb'); for (const y of [.17, .3, .43]) S.d(.03, y, .61, y, 'gruen'); S.box(.29, .225, .06, .06, 'rot', 1.8).p(.32, .285, .32, .41, 'rot', { dick: 1.6 }).t(.345, .4, 'F_G', .042, 'rot', 'l').p(.65, .56, .65, .3, 'blau', { doppelt: true }).t(.67, .45, 'h', .042, 'blau', 'l').t(.32, .625, 'im Saal', .036);
  for (let i = 0; i < 5; i++) { const w = 68 + i * 11; S.p(...kreis(1, .82, .74, w), ...kreis(1, .82, .34, w), 'gelb'); } S.b(1, .82, .32, 46, 134, 'blau', 1.5).b(1, .82, .56, 64, 116, 'gruen').t(1, .625, 'im Großen', .036);
};
export const WELTRAUM = {
  erdumfang: { s: umfang, f: ['U = d · \\frac{360°}{α}', 'tan α = \\frac{s}{h}'], l: ['gelb|Sonnenstrahlen sind parallel', 'blau|d: Abstand der beiden Städte', 'gruen|α: überall derselbe Winkel'], m: 'Gleiche Zeit, verschiedene Schatten: So verrät die Erde ihre Krümmung.', tab: ['d in km', 's in cm', 'α in °', 'U in km'] },
  kepler: { s: keplerbild, f: ['\\frac{T^2}{a^3} = konstant', 'A_1 = A_2', 'r_1 + r_2 = 2a'], l: ['gelb|Sonne in einem Brennpunkt', 'gruen|gleiche Zeit, gleiche Fläche'], m: 'Je näher ein Planet der Sonne ist, desto schneller läuft er.', tab: ['a in AE', 'T in Jahren', 'T^2', 'a^3', 'T^2 : a^3'] },
  sonnensystem: { s: planeten, f: ['t_{Licht} = \\frac{r}{c}'], l: ['weiss|1 AE = 149,6 Mio. km', 'blau|innen: klein, schnell', 'gelb|außen: groß, langsam', 'weiss|Abstände und Größen gestaucht'], m: 'Vier kleine Gesteinsplaneten innen, vier große Riesen außen.', tab: ['Planet', 'r in AE', 'T in Jahren', 'd in km', 't_{Licht}'] },
  newtonkanone: { s: kanone, f: ['v_1 = \\sqrt{\\frac{G · M}{r}}', 'v_2 = \\sqrt{2} · v_1'], l: ['rot|zu langsam: zurück zum Boden', 'gelb|1: Kreis bei v_1', 'gruen|2: Ellipse zwischen v_1 und v_2', 'blau|3: ab v_2 für immer fort'], m: 'Ein Satellit fällt ständig, aber immer an der Erde vorbei.', tab: ['v in km/s', 'Bahn', 'Weite in km'] },
  erdfeld: { s: radialfeld, f: ['F = G · \\frac{m · M}{r^2}', 'V = -\\frac{G · M}{r}'], l: ['gelb|Feldlinien: Richtung der Kraft', 'gruen|Flächen gleichen Potenzials'], m: 'Doppelter Abstand vom Erdmittelpunkt, ein Viertel der Kraft.', tab: ['r in r_E', 'F in N', 'F · r^2'], ax: ['r', 'F'] },
  saalfeld: { s: saalbild, f: ['F_G = m · g', 'E_H = m · g · h', 'g = 9,81 \\frac{N}{kg}'], l: ['gelb|Feldlinien: parallel, gleich dicht', 'gruen|gleiches Potenzial: waagerecht'], m: 'In einem Zimmer ist das Gravitationsfeld homogen.', tab: ['h in m', 'F_G in N', 'E_H in J'] },
};

// ---------------------------------------------------------------- Licht
const interfero = S => {
  const x = .5, y = .33; S.box(.02, y - .035, .17, .07, 'rot', 1.3).t(.105, y + .014, 'Laser', .034, 'rot').p(.19, y, .4, y, 'gelb').l([[.4, y], [.98, y]], 'gelb').l([[x, y], [x, .05]], 'gelb').p(x + .012, .1, x + .012, .24, 'gelb').p(.85, y + .012, .68, y + .012, 'gelb').p(x, y, x, .53, 'gelb').l([[x - .055, y + .055], [x + .055, y - .055]], 'blau', { dick: 2 }).l([[x - .07, .045], [x + .07, .045]], 'weiss', { dick: 2.4 }).l([[.985, y - .07], [.985, y + .07]], 'weiss', { dick: 2.4 });
  S.t(x + .09, .06, 'Spiegel', .034, 'weiss', 'l').t(1.02, y - .03, 'Spiegel', .034, 'weiss', 'l').t(x - .07, y - .06, 'Strahlteiler', .034, 'blau', 'r').box(x - .1, .535, .2, .1, 'weiss'); for (let i = 0; i < 6; i++) S.l([[x - .08 + i * .032, .55], [x - .08 + i * .032, .62]], 'gelb', { dick: 2 }); S.t(x + .13, .6, 'Streifenbild', .034, 'weiss', 'l').p(1.24, .5, .93, .5, 'gruen').p(1.24, .55, .93, .55, 'gruen').t(1.08, .47, 'Ätherwind?', .034, 'gruen').t(x + .04, .2, 'L', .042, 'weiss', 'l').t(.76, y - .03, 'L', .042);
};
const holobild = S => {
  for (let i = 0; i < 5; i++) S.l([[.06 + i * .05, .08], [.06 + i * .05, .24]], 'gelb'); S.p(.28, .16, .5, .25, 'gelb').t(.14, .035, 'Referenzwelle', .036, 'gelb').box(.08, .44, .1, .1, 'blau', 1.5).t(.1, .595, 'Gegenstand', .034, 'blau'); for (const r of [.12, .19, .26, .33]) S.b(.16, .49, r, -18, 52, 'blau'); S.t(.34, .645, 'Objektwelle', .034, 'blau');
  S.box(.56, .06, .022, .54, 'weiss', 1.6).t(.57, .035, 'Fotoplatte', .034); S.l([[.59, .2], [.73, .08]], 'weiss', { dick: .6 }).l([[.59, .24], [.73, .36]], 'weiss', { dick: .6 }).k(.86, .22, .15, 'weiss', 1.2); for (let i = 0; i < 7; i++) { const u = -.105 + i * .035, h = sqrt(.0195 - u * u); S.s([[.86 + u - .015, .22 - h * .9], [.86 + u + .012, .22], [.86 + u - .015, .22 + h * .9]], 'gruen', 1.8); } S.t(.88, .43, 'Streifenmuster', .034, 'gruen').t(.88, .48, 'stark vergrößert', .03).s([[1.14, .24], [1.19, .205], [1.25, .2]], 'weiss').s([[1.14, .24], [1.19, .275], [1.25, .28]], 'weiss').k(1.165, .24, .018, 'blau', 1.6).t(1.16, .34, 'Auge', .032);
};
const augenbild = S => {
  S.b(.86, .3, .235, -148, 148, 'weiss', 1.5); S.s([[.66, .175], [.605, .24], [.59, .3], [.605, .36], [.66, .425]], 'blau', 1.5).s([[.69, .21], [.725, .3], [.69, .39]], 'gruen', 1.5).s([[.69, .21], [.655, .3], [.69, .39]], 'gruen', 1.5); S.p(.1, .3, .1, .12, 'rot'); S.l([[.1, .12], [.66, .22], [1.088, .37]], 'gelb').l([[.1, .12], [.69, .3], [1.088, .37]], 'gelb').l([[.02, .3], [1.095, .3]], 'weiss', { dick: .6 }).p(1.088, .3, 1.088, .37, 'rot').p(.1, .48, .66, .48, 'weiss', { doppelt: true }).t(.38, .53, 'g', .042).p(.69, .585, 1.09, .585, 'weiss', { doppelt: true }).t(.89, .635, 'b', .042);
  S.t(.5, .1, 'Hornhaut', .034, 'blau').l([[.55, .115], [.62, .19]], 'blau', { dick: .6 }).t(.74, .02, 'Augenlinse', .034, 'gruen').l([[.73, .035], [.7, .2]], 'gruen', { dick: .6 }).t(1.16, .06, 'Netzhaut', .034).l([[1.14, .075], [1.075, .19]], 'weiss', { dick: .6 });
};
const fernrohr = S => {
  const y = .3, f1 = .56, f2 = .2, a = .22, x = a + f1, X = x + f2, z = .07; for (const u of [-.13, 0, .13]) { const h = y + u, e = y + z + (y + z - h) * f2 / f1; S.l([[.02, h - .2 * z / f1], [a, h]], 'gelb').l([[a, h], [x, y + z], [X, e]], 'gelb').p(X, e, X + .17, e + .17 * -z / f2 * 1, 'gelb'); }
  S.linse(a, y, .18, true, 'blau').linse(X, y, .12, true, 'gruen').l([[.02, y], [1.2, y]], 'weiss', { dick: .6 }).p(x, y, x, y + z, 'rot').t(x - .01, y + z + .095, 'Zwischenbild', .032, 'rot', 'r').p(a, .545, x, .545, 'blau', { doppelt: true }).t((a + x) / 2, .61, 'f_1', .045, 'blau').p(x, .545, X, .545, 'gruen', { doppelt: true }).t((x + X) / 2, .61, 'f_2', .045, 'gruen').t(a, .08, 'Objektiv', .036, 'blau').t(X, .14, 'Okular', .036, 'gruen').t(.08, y - .055, 'α', .038).t(1.19, .245, 'β', .042);
};
export const LICHT = {
  michelsonmorley: { s: interfero, f: ['Δs = 2 · L · \\frac{v^2}{c^2}'], l: ['weiss|L = 11 m,  v = 30 km/s', 'gruen|erwartet: 0,4 Streifen', 'rot|gemessen: fast nichts'], m: 'Licht ist in jeder Richtung gleich schnell. Ein Äther wird nicht gebraucht.', tab: ['Drehung in °', 'erwartet', 'gemessen'] },
  holographie: { s: holobild, f: ['d = \\frac{λ}{sin α}'], l: ['gelb|Referenzwelle: direkt vom Laser', 'blau|Objektwelle: vom Gegenstand', 'gruen|d: Abstand der Streifen', 'weiss|α: Winkel zwischen den Wellen'], m: 'Das Streifenmuster speichert Helligkeit und Phase. Ein Foto kennt nur die Helligkeit.' },
  augegross: { s: augenbild, f: ['\\frac{1}{f} = \\frac{1}{g} + \\frac{1}{b}', 'D = \\frac{1}{f}'], l: ['weiss|b bleibt gleich, f passt sich an', 'weiss|D in Dioptrien (dpt)'], m: 'Für nahe Dinge wird die Augenlinse dicker. Das Bild steht auf dem Kopf.', tab: ['g in cm', 'D in dpt', 'Linse'] },
  teleskopgross: { s: fernrohr, f: ['V = \\frac{f_1}{f_2} = \\frac{β}{α}'], l: ['blau|Objektiv: sammelt das Licht', 'gruen|Okular: wirkt wie eine Lupe', 'weiss|α, β: Winkel vorher, nachher'], m: 'Das Fernrohr vergrößert den Winkel, unter dem wir die Dinge sehen.', tab: ['f_1 in mm', 'f_2 in mm', 'V', 'β : α'] },
};

// ---------------------------------------------------------------- Motoren und Kreisprozesse
const zylinder = (S, x, k, w, auf = '', f = 'weiss') => { // Zylinder mit Kolben auf Höhe k, Kurbelwinkel w, offenes Ventil links oder rechts
  S.l([[x - .07, .05], [x - .07, .36]]).l([[x + .07, .05], [x + .07, .36]]).l([[x - .07, .05], [x + .07, .05]]); for (const v of [-1, 1]) { const o = (v < 0 ? 'l' : 'r') === auf, y = o ? .085 : .058; S.l([[x + v * .038, y - .05], [x + v * .038, y]], 'gruen').l([[x + v * .038 - .022, y], [x + v * .038 + .022, y]], 'gruen', { dick: 1.8 }); }
  S.box(x - .062, k, .124, .05, f, 1.4); const q = kreis(x, .46, .055, w); S.l([[x, k + .025], q], 'weiss', { dick: 1.5 }).k(x, .46, .055, 'weiss').punkt(...q, 'weiss', .009);
};
const takte = S => {
  [['Ansaugen', .2, 30, 'l'], ['Verdichten', .16, 150, ''], ['Arbeiten', .15, 40, ''], ['Ausstoßen', .22, 150, 'r']].forEach(([t, k, w, a], i) => { const x = .13 + i * .33; zylinder(S, x, k, w, a, i === 2 ? 'rot' : 'weiss'); S.t(x, .595, t, .036, i === 2 ? 'rot' : 'weiss').t(x - .1, .47, String(i + 1), .05, 'gelb'); const ab = i % 2 === 0; S.p(x + .1, ab ? .17 : .29, x + .1, ab ? .29 : .17, 'gelb'); });
  S.p(.03, -.03, .085, .03, 'blau').p(1.165, .03, 1.24, -.03, 'blau'); S.l([[.79, .05], [.79, .085]], 'gelb', { dick: 1.6 }); for (const u of [-1, 0, 1]) S.l([[.79 + u * .012, .095], [.79 + u * .03, .125]], 'rot', { dick: 1.2 });
};
// Kreisprozess im p-V-Diagramm: Folge von Kurven [Farbe, Funktion von 0…1]
const pv = (S, x, y, b, h, L, N, t = 'W') => { S.achse(x, y, b, h, 'V', 'p'); for (const [f, q] of L) { S.s(reihe(24, q), f, 1.5); const m = q(.5), n = q(.56); S.p(...m, ...n, f, { g: .03 }); } N.forEach(([X, Y, n]) => S.punkt(X, Y, 'weiss', .008).t(X + .022, Y - .018, n, .038, 'weiss', 'l')); };
const iso = (V, W, c) => t => { const v = V + (W - V) * t; return [v, c / v]; };
const stirlingbild = S => {
  const x = .08, y = .58, c1 = .078, c2 = .038, P = (v, c) => [x + v, y - c / v], v1 = .17, v2 = .46, L = (a, b) => t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], I = (V, W, c) => t => P(V + (W - V) * t, c);
  pv(S, x, y, .56, .58, [['rot', I(v1, v2, c1)], ['weiss', L(P(v2, c1), P(v2, c2))], ['blau', I(v2, v1, c2)], ['weiss', L(P(v1, c2), P(v1, c1))]], [[...P(v1, c1), '1'], [...P(v2, c1), '2'], [...P(v2, c2), '3'], [...P(v1, c2), '4']]); S.t(.345, .385, 'W', .05, 'gelb').t(.4, .29, 'T_h', .038, 'rot', 'l').t(.29, .535, 'T_k', .038, 'blau');
  S.box(.74, .14, .44, .17, 'weiss', 1.3).box(.83, .155, .14, .14, 'weiss', 1.2).l([[.97, .225], [1.24, .225]], 'weiss').box(1.1, .147, .035, .156, 'gruen', 1.4).t(.77, .1, 'heiß', .036, 'rot').t(1.04, .1, 'kalt', .036, 'blau').t(.97, .365, 'Verdränger', .034).t(1.13, .42, 'Arbeitskolben', .034, 'gruen'); for (let i = 0; i < 3; i++) S.s(reihe(8, t => [.765 + i * .025, .28 - .1 * t].map((v, j) => j ? v : v + .006 * sin(t * 2 * PI))), 'rot'); for (let i = 0; i < 4; i++) S.s([[.755 + i * .03, .43], [.76 + i * .03, .39], [.755 + i * .03, .35]], 'rot', 1.2); S.p(.96, .5, .8, .5, 'weiss').p(.8, .53, .96, .53, 'weiss').t(.94, .6, 'dieselbe Luft, hin und her', .032);
};
const carnotbild = S => {
  const x = .12, y = .59, k = 1.67, P = (v, p) => [x + v, y - p * .93], c1 = .1, c2 = .07, v1 = .17, v2 = .36, a = (c1 / c2) ** (1 / (k - 1)), v3 = v2 * a, v4 = v1 * a; // Adiabaten: T·V^(κ−1) = konstant
  const I = (V, W, c) => t => { const v = V + (W - V) * t; return P(v, c / v); }, A = (V, W, c) => t => { const v = V + (W - V) * t; return P(v, c / v * (V / v) ** (k - 1)); };
  pv(S, x, y, .78, .6, [['rot', I(v1, v2, c1)], ['weiss', A(v2, v3, c1)], ['blau', I(v3, v4, c2)], ['weiss', A(v4, v1, c2)]], [[...P(v1, c1 / v1), '1'], [...P(v2, c1 / v2), '2'], [...P(v3, c2 / v3), '3']]); const q = P(v4, c2 / v4); S.punkt(...q, 'weiss', .008).t(q[0] - .025, q[1] + .035, '4', .038).t(.455, .353, 'W', .045, 'gelb'); S.p(.46, .08, .375, .155, 'rot').t(.48, .09, 'Q_{zu}', .042, 'rot', 'l').p(.55, .46, .6, .54, 'blau').t(.625, .55, 'Q_{ab}', .042, 'blau', 'l');
  S.box(1.0, .06, .22, .09, 'rot', 1.4).t(1.11, .122, 'heiß T_h', .036, 'rot').k(1.11, .31, .065, 'weiss', 1.4).p(1.11, .15, 1.11, .24, 'rot').p(1.11, .375, 1.11, .47, 'blau').box(1.0, .475, .22, .09, 'blau', 1.4).t(1.11, .537, 'kalt T_k', .036, 'blau').p(1.175, .31, 1.265, .31, 'gelb').t(1.225, .285, 'W', .04, 'gelb');
};
export const MOTOREN = {
  ottomotor: { s: takte, f: ['η = 1 - \\frac{1}{ε^{0,4}}', 'ε = \\frac{V_{max}}{V_{min}}'], l: ['rot|nur in Takt 3 treibt das Gas an', 'gruen|Ventile,  blau: Gas strömt', 'weiss|4 Takte = 2 Umdrehungen'], m: 'Nur einer von vier Takten verrichtet Arbeit. Die Schwungmasse hilft über den Rest.', tab: ['Takt', 'Ventile', 'Kolben', 'Energie'] },
  stirlingmotor: { s: stirlingbild, f: ['η = \\frac{W}{Q_{zu}}', 'η_{max} = 1 - \\frac{T_k}{T_h}'], l: ['rot|1 nach 2: heiß ausdehnen', 'blau|3 nach 4: kalt zusammendrücken', 'gelb|W: Arbeit = Fläche'], m: 'Heiße Luft arbeitet mehr, als kalte Luft beim Zusammendrücken verbraucht.', tab: ['T_h in °C', 'T_k in °C', 'W in J', 'η in %'] },
  carnotprozess: { s: carnotbild, f: ['η = 1 - \\frac{T_k}{T_h}'], l: ['rot|1 nach 2: Wärme vom heißen Bad', 'weiss|2 nach 3: gedämmt, kühlt ab', 'blau|3 nach 4: Wärme ans kalte Bad', 'weiss|4 nach 1: gedämmt, wird heiß'], m: 'Keine Maschine zwischen zwei Wärmebädern kann besser sein als diese.', tab: ['T_h in K', 'T_k in K', 'η in %'] },
};

// ---------------------------------------------------------------- Kraftwerke
const turbine = (S, x, y, f = 'weiss') => S.l([[x - .05, y - .03], [x + .05, y - .07], [x + .05, y + .07], [x - .05, y + .03], [x - .05, y - .03]], f, { dick: 1.5 }), gen = (S, x, y) => S.k(x, y, .045, 'gruen', 1.4).t(x, y + .02, 'G', .048, 'gruen');
const kohle = S => {
  S.box(.06, .16, .2, .34, 'rot', 1.5).t(.2, .13, 'Kessel', .036, 'rot'); for (let i = 0; i < 4; i++) S.s([[.1 + i * .04, .485], [.108 + i * .04, .44], [.1 + i * .04, .4]], 'rot', 1.4); S.s(reihe(30, t => [.1 + .12 * (.5 - .5 * cos(t * 6 * PI)), .37 - .17 * t]), 'blau', 1.4).l([[.1, .2], [.1, .06], [.52, .06], [.52, .13]], 'gelb', { dick: 1.5 }).p(.3, .06, .4, .06, 'gelb').t(.36, .02, 'Dampf', .034, 'gelb'); turbine(S, .57, .17); S.t(.61, .29, 'Turbine', .034).l([[.62, .17], [.76, .17]], 'weiss', { dick: 1.7 }); gen(S, .805, .17); S.t(.805, .265, 'Generator', .034, 'gruen').p(.85, .17, 1.0, .17, 'gruen').t(1.02, .185, 'Netz', .038, 'gruen', 'l');
  S.l([[.5, .21], [.5, .4]], 'gelb', { dick: 1.5 }).box(.42, .4, .2, .1, 'blau', 1.5).t(.52, .555, 'Kondensator', .034, 'blau').l([[.42, .47], [.33, .47]], 'blau', { dick: 1.5 }).k(.305, .47, .026, 'blau', 1.3).l([[.279, .47], [.22, .47], [.22, .37]], 'blau', { dick: 1.5 }).t(.335, .425, 'Pumpe', .034, 'blau').p(.62, .43, .86, .43, 'rot').p(.86, .475, .62, .475, 'blau').s([[.88, .58], [.935, .43], [.92, .3]], 'weiss', 1.4).s([[1.14, .58], [1.085, .43], [1.1, .3]], 'weiss', 1.4).l([[.88, .58], [1.14, .58]]).t(1.01, .635, 'Kühlturm', .034).s([[.96, .28], [.99, .24], [1.02, .28], [1.06, .24]], 'weiss').t(.06, .59, 'Kohle, Luft', .034, 'rot', 'l').p(.13, .55, .13, .505, 'rot');
};
const gasbild = S => {
  S.l([[.16, .06], [.16, .24], [.26, .19], [.26, .11], [.16, .06]], 'blau', { dick: 1.5 }).t(.2, .3, 'Verdichter', .034, 'blau').p(.03, .15, .14, .15, 'blau').t(.07, .11, 'Luft', .034, 'blau').l([[.23, .11], [.23, .04], [.3, .04]], 'blau').box(.3, -.01, .15, .09, 'rot', 1.5).t(.375, .05, 'brennt', .032, 'rot').p(.375, -.035, .375, -.012, 'rot').t(.5, -.005, 'Erdgas', .034, 'rot', 'l').l([[.45, .04], [.5, .04], [.5, .11]], 'rot').l([[.5, .11], [.6, .06], [.6, .24], [.5, .19], [.5, .11]], 'rot', { dick: 1.5 }).t(.54, .3, 'Gasturbine', .034, 'rot').l([[.26, .15], [.5, .15]], 'weiss', { dick: 1.7 }).l([[.6, .15], [.72, .15]], 'weiss', { dick: 1.7 }); gen(S, .765, .15); S.p(.81, .15, .92, .15, 'gruen').t(.94, .165, '39 %', .042, 'gruen', 'l');
  S.l([[.6, .2], [.67, .2], [.67, .35], [.36, .35], [.36, .41]], 'rot', { dick: 1.3 }).t(.69, .345, 'Abgas 600 °C', .032, 'rot', 'l').box(.2, .41, .3, .12, 'gelb', 1.5).t(.35, .485, 'Abhitzekessel', .032, 'gelb').p(.5, .44, .605, .44, 'gelb').t(.55, .41, 'Dampf', .03, 'gelb'); turbine(S, .66, .46, 'gelb'); S.t(.67, .595, 'Dampfturbine', .032, 'gelb', 'l').l([[.71, .46], [.77, .46]], 'weiss', { dick: 1.7 }); gen(S, .815, .46); S.p(.86, .46, .95, .46, 'gruen').t(.97, .475, '+ 21 %', .042, 'gruen', 'l').l([[.63, .5], [.63, .62], [.28, .62], [.28, .535]], 'blau', { dick: 1.2 }).p(.44, .62, .36, .62, 'blau');
};
const kernbild = S => {
  S.punkt(.03, .22, 'blau', .012).p(.05, .22, .14, .22, 'blau').t(.05, .17, 'n', .042, 'blau').k(.21, .22, .055, 'gelb', 1.5).t(.21, .236, 'U', .05, 'gelb').p(.26, .18, .34, .1, 'rot').p(.26, .26, .34, .36, 'rot').k(.38, .07, .037, 'rot', 1.3).t(.38, .085, 'Kr', .036, 'rot').k(.385, .4, .045, 'rot', 1.3).t(.385, .415, 'Ba', .038, 'rot'); [[.18, 'gelb'], [.235, 'gruen'], [.29, 'gelb']].forEach(([y], i) => { S.p(.275, .22, .42, [.14, .225, .31][i], 'blau').punkt(.44, [.135, .225, .315][i], 'blau', .011); });
  S.p(.46, .225, .53, .225, 'blau').k(.585, .225, .045, 'gelb', 1.4).t(.585, .24, 'U', .042, 'gelb').l([[.53, .03], [.53, .16]], 'gruen', { dick: 3 }).t(.56, .06, 'Steuerstab', .034, 'gruen', 'l').t(.3, .54, 'zwei neue Kerne,', .034).t(.3, .6, '2 bis 3 Neutronen, Energie', .034);
  S.box(.7, .16, .16, .3, 'rot', 1.5).t(.78, .32, 'Reaktor', .027, 'rot').l([[.86, .2], [.95, .2], [.95, .42], [.86, .42]], 'rot', { dick: 1.5 }).l([[1.01, .1], [.98, .1], [.98, .44], [1.14, .44], [1.14, .1], [1.11, .1]], 'gelb', { dick: 1.5 }); turbine(S, 1.06, .1); S.p(1.25, .44, 1.17, .44, 'blau').l([[1.17, .44], [1.17, .32]], 'blau', { dick: 1.5 }).p(1.17, .32, 1.25, .32, 'blau').t(.905, .52, '1', .045, 'rot').t(1.06, .52, '2', .045, 'gelb').t(1.21, .52, '3', .045, 'blau').t(.98, .6, 'drei getrennte Kreisläufe', .034);
};
export const KRAFTWERKE = {
  kohlekraftwerk: { s: kohle, f: ['η = \\frac{E_{el}}{E_{zu}}'], l: ['rot|chemische → innere Energie', 'gelb|innere → Bewegungsenergie', 'gruen|Bewegung → elektrische Energie', 'blau|Abwärme ins Kühlwasser'], m: 'Mehr als die Hälfte der Energie verlässt das Kraftwerk als Abwärme.', tab: ['E_{zu} in MJ', 'E_{el} in MJ', 'Abwärme in MJ', 'η in %'] },
  gaskraftwerk: { s: gasbild, f: ['η = \\frac{P_{Gas} + P_{Dampf}}{P_{zu}}'], l: ['rot|Gasturbine: nutzt 1500 bis 600 °C', 'gelb|Dampfturbine: nutzt den Rest', 'gruen|zusammen etwa 60 %'], m: 'Die Abwärme der ersten Turbine treibt die zweite an.', tab: ['Betrieb', 'P_{zu} in MW', 'P_{el} in MW', 'η in %', 'CO_2'] },
  kernkraftwerk: { s: kernbild, f: ['^{235}U + n → ^{144}Ba + ^{89}Kr + 3 n', 'E = Δm · c^2'], l: ['gruen|Steuerstäbe schlucken Neutronen', 'blau|Wasser bremst und kühlt', 'rot|1: führt durch den Reaktor'], m: 'Löst jede Spaltung genau eine weitere aus, bleibt die Leistung gleich.', tab: ['Steuerstäbe', 'Spaltungen', 'Leistung'] },
};
export const GROSSBILD = { ...WELTRAUM, ...LICHT, ...MOTOREN, ...KRAFTWERKE };
