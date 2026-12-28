// Tafelbilder zu den Versuchen aus den Schränken A314-3 und A314-7: Wirkungsgrad der Bohrmaschine, Ölfleck
// und Schwingung im U-Rohr. Zeichenfläche und Schreibweise wie in tafelmechanik.js.
import { reihe } from './kreideskizze.js';

const { PI, sin, cos } = Math;
const wirkungsgrad = S => { // von vorn: Backen um den Zylinder, Arm nach links, Faden zum Kraftmesser
  const x = .94, y = .36; for (const v of [-1, 1]) S.box(x - .2, v > 0 ? y + .02 : y - .13, .4, .11, 'gelb', 1.5); S.k(x, y, .085, 'rot', 1.7).punkt(x, y, 'weiss', .01); S.b(x, y, .055, -PI * .15, -PI * .95, 'rot'); S.p(x - .054, y - .012, x - .054, y + .02, 'rot').t(x + .012, y - .03, 'n', .036, 'rot', 'l');
  S.l([[.3, y + .1], [x + .24, y + .1]], 'weiss', { dick: 1.7 }).l([[.32, y + .1], [.32, .17]], 'weiss', { dick: .8 }).box(.275, .02, .09, .15, 'blau', 1.5).t(.32, .095, 'F', .045, 'blau').p(.32, y + .08, .32, y - .06, 'blau').t(.29, y, 'F', .045, 'blau', 'r');
  S.p(.32, .57, x, .57, 'gruen', { doppelt: true }).t((.32 + x) / 2, .61, 'r', .045, 'gruen').d(x, y + .02, x, .57, 'weiss', .014).t(x, .145, 'Bremse', .038, 'gelb');
};
const urohr = S => { // Säule links tief, rechts hoch; Ruhelage gestrichelt
  const l = .52, r = .8, u = .5, w = .045, L = .36, R = .2, o = .04; for (const v of [-1, 1]) S.l([[l + v * w, o], [l + v * w, u]], 'weiss', { dick: 1.2 }).l([[r + v * w, o], [r + v * w, u]], 'weiss', { dick: 1.2 }); const m = (l + r) / 2, bogen = (q, f, d) => S.l(reihe(16, i => [m - q * cos(i * PI), u + q * .62 * sin(i * PI)]), f, { dick: d }); bogen(m - l + w, 'weiss', 1.2); bogen(m - l - w, 'weiss', 1.2);
  bogen(m - l, 'blau', 4); S.l([[l, u], [l, L]], 'blau', { dick: 4 }).l([[r, u], [r, R]], 'blau', { dick: 4 }); const y = (L + R) / 2; S.d(l - .16, y, r + .3, y, 'gelb', .016).p(r + .11, y, r + .11, R, 'rot').t(r + .135, (y + R) / 2, 'x', .045, 'rot', 'l').p(l - .1, y, l - .1, L, 'rot').t(l - .125, (y + L) / 2, 'x', .045, 'rot', 'r').d(r - .2, L, r + .3, L, 'weiss', .012).p(r + .24, L, r + .24, R, 'gruen', { doppelt: true }).t(r + .265, (L + R) / 2 + .02, '2x', .045, 'gruen', 'l');
};
const oelfleck = S => { // Schnitt durch die Wasseroberfläche, daneben der Fleck von oben
  S.l([[.03, .2], [.03, .5], [.66, .5], [.66, .2]], 'weiss', { dick: 1.6 }).l([[.04, .3], [.65, .3]], 'blau', { dick: 1.6 }); for (let i = 0; i < 14; i++) S.k(.16 + i * .029, .283, .013, 'gelb', 1.3); S.p(.1, .19, .1, .27, 'gelb').p(.1, .38, .1, .3, 'gelb').t(.1, .155, 'd', .045, 'gelb').t(.35, .41, 'Wasser', .042, 'blau').t(.35, .19, 'eine Lage Moleküle', .036, 'gelb');
  S.k(.98, .3, .2, 'weiss', 1.7).p(.78, .3, 1.18, .3, 'rot', { doppelt: true }).t(.98, .255, '2r', .045, 'rot').t(.98, .4, 'A', .055, 'gruen'); for (let i = 0; i < 26; i++) { const a = i * PI / 13; S.punkt(.98 + .225 * cos(a), .3 + .225 * sin(a), 'gelb', .006).punkt(.98 + .25 * cos(a + .1), .3 + .25 * sin(a + .1), 'gelb', .005); }
};
export const SCHRANKBILD = {
  urohr: { s: urohr, f: ['F = -2 · ρ · A · g · x', 'm = ρ · A · l', 'T = 2π · \\sqrt{\\frac{l}{2g}}'], l: ['rot|x: Auslenkung', 'gruen|2x: Höhenunterschied', 'blau|l: Länge der ganzen Säule'], m: 'Dichte und Querschnitt kürzen sich heraus. Nur die Länge der Säule bestimmt die Schwingungsdauer.', tab: ['l in cm', '5 T in s', 'T in s', 'T^2 in s^2'] },
  oelfleck: { s: oelfleck, f: ['V_{Öl} = \\frac{V_{Tropfen}}{2000}', 'A = π · r^2', 'd = \\frac{V_{Öl}}{A}'], l: ['gelb|d: Dicke der Schicht', 'gruen|A: Fläche des Flecks', 'rot|2r: Durchmesser'], m: 'Die Ölschicht ist nur ein Molekül dick, etwa ein Millionstel Millimeter.', tab: ['Mischung', 'Tropfen', '2r in cm', 'd in nm'] },
  wirkungsgrad: { s: wirkungsgrad, f: ['M = F · r', 'P_{ab} = 2π · n · M', 'η = \\frac{P_{ab}}{P_{auf}}'], l: ['blau|F: Kraft am Faden', 'gruen|r: Abstand Faden–Achse', 'rot|n: Drehzahl in 1/s'], m: 'Der Motor gibt nur einen Teil der elektrischen Leistung als Drehleistung ab. Der Rest wird zu Wärme.', tab: ['n in 1/min', 'F in N', 'P_{ab} in W', 'P_{auf} in W', 'η'] },
};
