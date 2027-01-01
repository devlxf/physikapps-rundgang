// Tafelbilder zu Reibungselektrizität und Zubehör der Wimshurst-Maschine (schrankauftraege4.js)
const { PI, sin, cos } = Math;
const zeichen = (S, P, t, f = t === '+' ? 'rot' : 'blau', h = .042) => { for (const [x, y] of P) S.t(x, y + .014, t, h, f); };
const erde = (S, x, y) => S.l([[x - .045, y], [x + .045, y]], 'gruen').l([[x - .028, y + .018], [x + .028, y + .018]], 'gruen').l([[x - .012, y + .036], [x + .012, y + .036]], 'gruen');
const maschine = (S, x = .2, y = .3, r = .14) => { S.k(x, y, r, 'weiss', 1.2).k(x, y, .012); for (let i = 0; i < 10; i++) { const a = i * PI / 5; S.l([[x + r * .62 * cos(a), y + r * .62 * sin(a)], [x + r * .86 * cos(a), y + r * .86 * sin(a)]], 'gelb', { dick: 1.3 }); } S.k(x - .035, y - r - .05, .014, 'rot').k(x + .035, y - r - .05, .014, 'blau').l([[x - .016, y - r - .05], [x - .004, y - r - .062], [x + .004, y - r - .04], [x + .016, y - r - .05]], 'gelb'); };
const ballon = (S, x, y, f) => S.k(x, y, .1, f, 1.4).l([[x - .012, y - .1], [x, y - .118], [x + .012, y - .1]], f);
const elektroskop = (S, x, y, w, f = 'weiss') => { const a = w * PI / 180; S.k(x, y, .1, 'weiss', 1.2).l([[x, y - .1], [x, y - .16]]).k(x, y - .185, .025, 'weiss', 1.3).l([[x, y - .07], [x, y + .07]]).l([[x - .066 * sin(a), y - .066 * cos(a)], [x + .066 * sin(a), y + .066 * cos(a)]], f, { dick: 1.6 }); };
export const SKIZZE4 = {
  ballkabel: S => {
    S.boden(.08, .46, .05, 'weiss', -1).l([[.27, .05], [.27, .4]]).k(.27, .43, .032, 'weiss', 1.3).p(.24, .43, .15, .43, 'gelb').l([[.02, .43], [.1, .43]], 'rot', { dick: 1.6 }); zeichen(S, [[.06, .4], [.255, .425]], '+', 'rot', .034); S.t(.07, .35, 'Kabel', .034, 'rot').t(.27, .53, 'vorher: Anziehung', .036);
    S.boden(.66, 1.08, .05, 'weiss', -1).l([[.87, .05], [.98, .39]]).k(.99, .42, .032, 'rot', 1.3).t(.99, .434, '+', .042, 'rot').l([[.7, .43], [.8, .43]], 'rot', { dick: 1.6 }).t(.74, .415, '+', .034, 'rot').p(1.03, .42, 1.13, .42, 'gelb').t(.87, .53, 'nachher: Abstoßung', .036);
  },
  luftballons: S => {
    S.boden(.06, .46, .05, 'weiss', -1).l([[.24, .05], [.15, .24]]).l([[.28, .05], [.37, .24]]); ballon(S, .13, .36, 'blau'); ballon(S, .39, .36, 'blau'); zeichen(S, [[.08, .33], [.15, .3], [.11, .41], [.17, .38], [.35, .3], [.43, .33], [.36, .4], [.43, .41]], '-');
    S.boden(.66, 1.06, .05, 'weiss', -1).l([[.8, .05], [.765, .24]]).l([[.94, .05], [.975, .24]]); ballon(S, .755, .36, 'blau'); ballon(S, .985, .36, 'rot'); zeichen(S, [[.72, .32], [.79, .36], [.74, .42]], '-'); zeichen(S, [[.95, .32], [1.02, .36], [.96, .42]], '+');
    S.t(.26, .55, 'Abstoßung', .04, 'gelb').t(.87, .55, 'Anziehung', .04, 'gelb');
  },
  reibstaebe: S => {
    elektroskop(S, .28, .36, 35, 'gelb'); S.l([[.02, .13], [.17, .15]], 'blau', { dick: 2 }); zeichen(S, [[.05, .1], [.13, .11]], '-', 'blau', .038); zeichen(S, [[.24, .17], [.3, .125]], '+', 'rot', .034); zeichen(S, [[.24, .4], [.33, .33]], '-', 'blau', .034); S.t(.24, .55, 'Nähe: Influenz', .038);
    elektroskop(S, .82, .36, 35, 'gelb'); zeichen(S, [[.78, .17], [.86, .17], [.78, .4], [.87, .33]], '-', 'blau', .034); S.l([[.6, .1], [.735, .155]], 'blau', { dick: 2 }).p(.66, .2, .58, .26, 'gruen').t(.84, .55, 'Berührung: bleibt', .038);
  },
  wimpapier: S => {
    maschine(S, .2, .34); S.l([[.24, .15], [.42, .1], [.52, .5]], 'rot'); for (const [x, auf, f] of [[.6, 1, 'gelb'], [.98, 0, 'weiss']]) { S.l([[x - .05, .52], [x + .05, .52]], 'weiss', { dick: 1.5 }).l([[x, .52], [x, .26]]); for (const k of [-3, -2, -1, 1, 2, 3]) S.s(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return auf ? [x + k * .045 * t, .26 - .13 * t * (1 - Math.abs(k) * .22) + .03 * t * t] : [x + k * .014 * Math.sqrt(t), .26 - .02 * sin(PI * Math.min(1, t * 3)) + .16 * t]; }), f); }
    zeichen(S, [[.53, .1], [.6, .08], [.67, .1], [.78, .21]], '+', 'rot', .036); S.t(.6, .6, 'geladen', .036).t(.98, .6, 'nach dem Funken', .036);
  },
  wimglimm: S => {
    maschine(S, .2, .34); S.l([[.24, .15], [.42, .12], [.5, .3]], 'blau').t(.45, .1, 'Minuspol', .036, 'blau', 'l'); S.l([[.5, .3], [.6, .3]], 'blau').l([[.6, .24], [.86, .24]], 'weiss', { dick: 1.3 }).l([[.6, .36], [.86, .36]], 'weiss', { dick: 1.3 }).b(.6, .3, .06, 90, 270, 'weiss', 1.3).b(.86, .3, .06, -90, 90, 'weiss', 1.3); S.l([[.6, .3], [.68, .3]], 'blau', { dick: 1.6 }).l([[.78, .3], [.92, .3]], 'gruen', { dick: 1.6 }).l([[.68, .265], [.68, .335]], 'weiss', { dick: 1.8 }).l([[.78, .265], [.78, .335]], 'weiss', { dick: 1.8 });
    S.b(.68, .3, .05, 20, 340, 'gelb', 1.5).l([[.92, .3], [1, .3], [1, .46]], 'gruen'); erde(S, 1, .46); S.t(.68, .47, 'leuchtet', .038, 'gelb').p(.68, .425, .68, .365, 'gelb').p(.5, .53, .84, .53, 'blau').t(.67, .59, 'Elektronen', .036, 'blau');
  },
  wimkugeln: S => {
    S.l([[.2, .1], [.86, .1]], 'blau', { dick: 1.9 }).l([[.2, .5], [.86, .5]], 'rot', { dick: 1.9 }).l([[.2, .1], [.2, .5]], 'weiss', { dick: .8 }).l([[.86, .1], [.86, .5]], 'weiss', { dick: .8 }); for (const x of [.27, .42, .57, .72, .81]) zeichen(S, [[x, .07]], '-', 'blau', .04); for (const x of [.27, .42, .57, .72, .81]) zeichen(S, [[x, .545]], '+', 'rot', .04);
    for (const [x, y] of [[.32, .4], [.5, .3], [.74, .36]]) S.k(x, y, .024, 'rot').t(x, y + .013, '+', .034, 'rot').p(x, y - .035, x, y - .105, 'gelb'); for (const [x, y] of [[.4, .2], [.62, .24]]) S.k(x, y, .024, 'blau').t(x, y + .013, '-', .034, 'blau').p(x, y + .035, x, y + .105, 'gelb'); S.p(.94, .46, .94, .14, 'gruen').t(.99, .32, 'E', .046, 'gruen');
  },
  wimteller: S => {
    S.k(.36, .32, .25, 'blau', 1.9).k(.36, .32, .215, 'weiss').k(.36, .32, .02, 'weiss'); zeichen(S, [[.36, .045], [.085, .32], [.635, .32], [.36, .595]], '-', 'blau', .04); zeichen(S, [[.28, .22], [.45, .25], [.3, .42]], '+', 'rot', .04); S.k(.42, .36, .026, 'rot').p(.45, .375, .54, .42, 'gelb').k(.5, .2, .026, 'blau').p(.475, .215, .385, .265, 'gelb');
    S.t(.74, .2, 'Ring', .042, 'blau', 'l').t(.74, .3, 'Teller', .042, 'rot', 'l').t(.74, .42, 'Die Kugel lädt sich', .034, 'weiss', 'l').t(.74, .47, 'am Ring um', .034, 'weiss', 'l');
  },
};
