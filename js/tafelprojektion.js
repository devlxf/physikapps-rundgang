// Tafelbilder zu den Projektionen in A316 (projektionsauftraege.js)
import { PROJEKTION } from './projektionsauftraege.js';
import { kreide } from './tafelatom.js';

const { PI, sin, cos } = Math, folge = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const auge = (S, x, y, f) => S.k(x, y, .024, f).punkt(x + .008, y, f, .006);
const SKIZZE = {
  lissajous: S => {
    S.box(.05, .5, .11, .05, 'rot').t(.105, .62, 'Laser', .04, 'rot').l([[.16, .525], [.36, .525], [.36, .2]], 'rot', { dick: 1.5 }).p(.36, .2, .74, .2, 'rot'); S.l([[.33, .555], [.39, .495]], 'blau', { dick: 1.8 }).p(.41, .56, .47, .62, 'blau', { doppelt: true }).t(.56, .56, 'f_1', .046, 'blau'); S.l([[.33, .23], [.39, .17]], 'gelb', { dick: 1.8 }).p(.3, .19, .24, .13, 'gelb', { doppelt: true }).t(.2, .12, 'f_2', .046, 'gelb');
    S.wand(.78, .04, .4, 1); S.s(folge(120, t => [.98 + .12 * sin(2 * PI * 2 * t), .22 - .13 * sin(2 * PI * 3 * t + .5)]), 'rot', 1.3); S.t(.98, .44, 'f_1 : f_2 = 2 : 3', .042).t(.98, .53, 'steht still', .036, 'gruen');
  },
  diaschau: S => {
    S.d(.06, .3, 1.12, .3); S.linse(.4, .3, .17); S.p(.2, .3, .2, .37, 'gelb').t(.2, .44, 'Dia G', .042, 'gelb').p(1.08, .3, 1.08, .06, 'gelb').t(1.0, .1, 'B', .046, 'gelb'); S.l([[.2, .37], [.4, .37], [1.08, .06]], 'rot').l([[.2, .37], [.4, .3], [1.08, .062]], 'rot');
    S.l([[1.1, .02], [1.1, .52]], 'weiss', { dick: 1.8 }).p(.21, .54, .39, .54, 'gruen', { doppelt: true }).t(.3, .6, 'g', .044, 'gruen').p(.41, .54, 1.09, .54, 'blau', { doppelt: true }).t(.75, .6, 'b', .044, 'blau').punkt(.29, .3, 'weiss').t(.29, .25, 'F', .04);
  },
  raumbild: S => {
    S.wand(.12, .06, .58, -1); auge(S, 1.02, .22, 'weiss'); auge(S, 1.02, .42, 'weiss'); S.l([[1.0, .22], [.13, .42]], 'rot', { dick: 1.4 }).l([[1.0, .42], [.13, .22]], 'gruen', { dick: 1.4 }); S.punkt(.565, .32, 'gelb', .013).t(.565, .2, 'Raumbild', .042, 'gelb').t(.24, .52, 'links', .036, 'rot').t(.24, .16, 'rechts', .036, 'gruen');
    S.p(1.08, .23, 1.08, .41, 'weiss', { doppelt: true }).t(1.14, .335, 'e', .046).p(.05, .23, .05, .41, 'blau', { doppelt: true }).t(.03, .5, 's', .046, 'blau').p(.14, .61, 1.0, .61, 'weiss', { doppelt: true }).t(.86, .55, 'D', .044);
  },
  ballgitter: S => {
    S.lampe(.07, .3).t(.07, .42, 'Lampe', .036); S.d(.84, .06, .84, .13, 'blau').d(.84, .4, .84, .47, 'blau').t(.76, .1, 'Gitter', .034, 'blau'); S.k(.84, .3, .022, 'weiss').k(.84, .208, .022, 'rot').t(.74, .39, 'Ball', .038, 'rot'); S.l([[.1, .3], [1.06, .3]], 'gelb').l([[.1, .3], [1.06, .181]], 'gelb'); S.wand(1.07, .02, .56, 1); S.p(1.03, .3, 1.03, .185, 'rot', { doppelt: true }).t(.98, .255, 'X', .044, 'rot').p(.9, .3, .9, .205, 'rot', { doppelt: true }).t(.94, .16, 'x', .042, 'rot');
    S.p(.09, .5, .82, .5, 'gruen', { doppelt: true }).t(.45, .56, 'l_{Ball}', .036, 'gruen').p(.09, .62, 1.05, .62, 'gruen', { doppelt: true }).t(.72, .58, 'l_{Wand}', .036, 'gruen');
  },
};
const kurz = t => { const [a, ...rest] = t.split(/(?<=\.) /); let o = a; for (const q of rest) { if (o.length + q.length > 96) break; o += ' ' + q; } return o; };
export const PROJEKTIONSTAFEL = Object.fromEntries(PROJEKTION.map(v => [v.id, { s: S => SKIZZE[v.id](S), f: v.formeln.map(kreide), m: kreide(kurz(v.merk)), tab: v.spalten.map(kreide) }]));
