// Schrank A313-3: Elektrostatik. Was dort bisher nur auf dem Foto zu sehen war, dazu das Einräumen des ganzen Schranks.
import { einlage } from './elektrostatik.js';
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { flaeche, schrift, bild, drehteil, kugel, ring, seiten, tief, quer } from './nachbau.js';
import { einraeumen } from './schrankvorbereitung.js';
import { insFach, fototeil } from './fachkoerper.js';

const { PI, sin, cos } = Math;
neueMaterialien({
  esKiste: { color: '#3a55cf', roughness: .45 }, esKisteHell: { color: '#a9cfe2', roughness: .45 }, esKlar: { color: '#e4eef2', transparent: true, opacity: .3, roughness: .1 }, esGold: { color: '#a89b78', metalness: .6, roughness: .34 },
  esPorzellan: { color: '#b9bcae', roughness: .28 }, esGrafit: { color: '#55534f', roughness: .45, metalness: .35 }, esKarton: { color: '#d8c9a4', roughness: .85 }, esHolz: { color: '#c98f3f', roughness: .6 }, esBernstein: { color: '#cdb53f', transparent: true, opacity: .82, roughness: .2 }, esStyropor: { color: '#f4f4f0', roughness: .95 },
  esElektrode: { color: '#6b3a26', roughness: .5 }, esTuerkis: { color: '#2a7f9c', roughness: .5 }, esStahl: { color: '#5d6268', roughness: .32, metalness: .5 }, esWasser: { color: '#9fd0e6', transparent: true, opacity: .45, roughness: .05 },
  esAufdruck: flaeche(420, 160, '#d8c9a4', g => { g.fillStyle = '#efeee8'; g.fillRect(20, 8, 380, 60); g.fillRect(0, 84, 420, 64); schrift(g, 'PHYWE', 200, 40, 52, '#111', 900); schrift(g, 'PHYWE  PHYWE', 210, 118, 52, '#111', 900); }, { roughness: .85 }),
  esFliegstab: flaeche(200, 640, '#4a2a86', g => { g.fillStyle = '#2b5fae'; g.fillRect(0, 0, 200, 120); g.fillStyle = '#f0c531'; g.fillRect(0, 118, 200, 8); g.save(); g.translate(100, 380); g.rotate(-PI / 2); schrift(g, 'Fun Fly Stick', 0, -16, 62, '#f0c531', 800); schrift(g, 'Magic Levitation Wand', 0, 46, 30, '#fff', 600); g.restore(); }, { roughness: .5 }),
});
// Offene Wanne: Boden bei y = 0
export function wanne(s, m, b, h, t, w = .003) { s.kasten(m, b, w, t, 0, w / 2, 0); for (const a of seiten) s.kasten(m, w, h, t, a * (b - w) / 2, h / 2, 0).kasten(m, b, h, w, 0, h / 2, a * (t - w) / 2).kasten(m, .008, .004, t + .012, a * (b / 2 + .002), h, 0).kasten(m, b + .012, .004, .008, 0, h, a * (t / 2 + .002)); }
// Tischtennisball mit Grafit überzogen, Mitte bei (x, y, z)
export const BALL = .02;
export const ball = (s, x, y, z, m = 'esGrafit') => kugel(s, m, BALL, x, y, z, 32);
// Halbkugel mit der Wölbung nach oben und einem Stiel in der Mitte
export function halbkugel(s, r = .052, stiel = .13) { s.dazu('esGold', new THREE.SphereGeometry(r, 44, 18, 0, 2 * PI, 0, PI / 2), 0, .001, 0); ring(s, 'esGold', r, .0016, 0, .0022, 0, PI / 2); if (stiel) s.zyl('chrom', .0033, stiel, 0, r + stiel / 2 - .002, 0, { n: 14 }).zyl('esGold', .007, .006, 0, r + .002, 0); }
// Kugel auf isolierendem Stab mit Stativfuß; y: Höhe der Kugelmitte
export function standkugel(s, r, y, m = 'esGold', fuss = true) { kugel(s, m, r, 0, y, 0, 44); s.zyl('acryl', .005, y - r - .02, 0, (y - r + .02) / 2 + .002, 0, { n: 18 }).zyl('chrom', .0062, .014, 0, y - r - .004, 0); if (fuss) s.zyl('labguss', .042, .018, 0, .009, 0, { n: 36, r2: .036 }).zyl('schwarz', .009, .02, 0, .028, 0); }
// Runde Kondensatorplatte an einem Isolierstiel nach hinten
Object.assign(MODELLE, {
  esBandohne: { baue: s => {
    s.kasten('hammer', .13, .016, .3, 0, .01, 0).kasten('schwarz', .1, .17, .15, 0, .103, .055); for (let i = 0; i < 6; i++) s.kasten('anthrazit', .002, .09, .004, .0505, .1, .02 + i * .014);
    s.zyl('messing', .005, .003, -.02, .15, .131, tief).zyl('chrom', .0032, .04, .02, .205, .06).kasten('acryl', .066, .38, .066, 0, .208, -.085).kasten('beige', .05, .35, .036, 0, .225, -.085).zyl('weiss', .02, .06, 0, .39, -.085, { ...quer, n: 28 }).zyl('schwarz', .008, .062, 0, .39, -.085, { ...quer, n: 18 }); kugel(s, 'chrom', .014, .02, .238, .06, 26);
    for (const a of seiten) s.zyl('messing', .004, .05, a * .02, .43, -.085, { n: 12 });
  }, schatten: [.42] },
  esHaube: { baue: s => { s.dazu('chrom', new THREE.SphereGeometry(.105, 52, 30, 0, 2 * PI, 0, 2.45), 0, .082, 0).zyl('schwarz', .011, .012, 0, .192, 0, { n: 24 }).zyl('schwarz', .006, .01, 0, .184, 0); ring(s, 'chrom', .067, .002, 0, .0025, 0, PI / 2); }, schatten: [.4] },
  esHalbkugel: { baue: s => halbkugel(s), schatten: [.4] },
  esInfluenzkugel: { baue: s => standkugel(s, .048, .2), schatten: [.42] },
  esPhywekarton: { baue: s => { s.kasten('esKarton', .19, .075, .13, 0, .0385, 0); bild(s, 'esAufdruck', .186, .0705, 0, .0385, .0655); bild(s, 'esAufdruck', .186, .126, 0, .0764, 0, -PI / 2); }, schatten: [.45] },
  esFeldmeter: { baue: s => {
    s.zyl('chrom', .036, .07, -.02, .038, 0, { ...quer, n: 40 }).zyl('schwarz', .039, .034, .03, .039, 0, { ...quer, n: 40 }).zyl('chrom', .026, .012, .053, .038, 0, { ...quer, n: 36 }).zyl('chrom', .003, .05, .08, .038, 0, quer).zyl('esStahl', .037, .002, -.056, .038, 0, { ...quer, n: 40 });
    for (let i = 0; i < 4; i++) { const w = i * PI / 2; s.kasten('messing', .0015, .02, .012, -.058, .038 + .02 * cos(w), .02 * sin(w), w); } s.kasten('schwarz', .03, .03, .034, -.03, .083, 0).zyl('chrom', .004, .016, -.03, .105, 0); s.rohr('schwarz', [[.02, .02, .036], [.05, .006, .07], [.0, .005, .095], [-.06, .005, .08]], .0026);
  }, schatten: [.4] },
  esPlatte: { baue: s => { s.kasten('esStahl', .26, .0025, .22, 0, .0016, 0).kasten('schwarz', .026, .028, .032, .04, .017, -.06).zyl('chrom', .0028, .024, .04, .02, -.036, tief).kasten('chrom', .012, .012, .004, -.12, .008, .108).zyl('messing', .003, .012, -.12, .008, .112, tief); }, schatten: [.45] },
  // Holzblock mit einer einzigen Reihe Isolatoren: vorn zwei aus Bernsteinharz, dann ein glatter weißer, dahinter die Rillenisolatoren (Foto 122113)
  esHolzblock: { baue: s => {
    s.kasten('esHolz', .118, .092, .33, 0, .047, 0).kasten('schwarz', .012, .0006, .05, .03, .0933, .1); const zapfen = (z, y) => s.zyl('chrom', .0052, .05, 0, y + .022, z, { n: 18 }).zyl('chrom', .0066, .02, 0, y + .012, z, { n: 18 }).zyl('schwarz', .0015, .0005, 0, y + .04, z + .0052, { ...tief, n: 10 }).zyl('chrom', .002, .012, .009, y + .012, z, { ...quer, n: 10 });
    for (const z of [.142, .112]) { drehteil(s, 'esBernstein', [[0, 0], [.0125, 0], [.0125, .008], [.0095, .012], [.0095, .032], [.0125, .036], [.0125, .044], [.006, .046]], 0, .093, z, 0, 0, 0, 34); s.zyl('esBernstein', .006, .03, 0, .112, z, { n: 18 }); zapfen(z, .139); }
    drehteil(s, 'weiss', [[0, 0], [.0125, 0], [.013, .003], [.013, .036], [.0115, .04], [.005, .041]], 0, .093, .078, 0, 0, 0, 34); zapfen(.078, .134);
    for (let i = 0; i < 8; i++) { const z = .046 - i * .0275, p = [[0, 0], [.011, 0]]; for (let k = 0; k < 6; k++) p.push([.0082, .003 + k * .0068], [.0118, .005 + k * .0068], [.0118, .0072 + k * .0068], [.0082, .0092 + k * .0068]); p.push([.007, .045], [.004, .046]); drehteil(s, 'esPorzellan', p, 0, .093, z, 0, 0, 0, 28); zapfen(z, .138); }
  }, schatten: [.45] },
  esFliegstabkarton: { baue: s => { s.kasten('esTuerkis', .055, .215, .2, 0, .1085, 0); bild(s, 'esFliegstab', .053, .213, 0, .1085, .1006); }, schatten: [.45] },
  esFeldlinienkiste: { baue: s => {
    wanne(s, 'esKiste', .2, .1, .36); s.kasten('esKlar', .17, .004, .23, 0, .06, .045).kasten('esKlar', .17, .004, .23, 0, .072, .04); for (const [x, z] of [[.02, .02], [-.045, .1], [.05, .1]]) s.zyl('chrom', .0035, .012, x, .08, z).zyl('chrom', .002, .05, x - .02, .076, z, quer);
    ring(s, 'esElektrode', .032, .0025, .02, .076, .03, PI / 2); s.zyl('esElektrode', .009, .002, .02, .076, .03, { n: 26 }).zyl('esKlar', .026, .11, -.06, .06, -.12, { n: 30 }).zyl('esBernstein', .0245, .07, -.06, .04, -.12, { n: 30 }).zyl('schwarz', .012, .025, -.06, .128, -.12, { n: 24 }); s.kasten('papier', .05, .07, .05, .03, .06, -.12).kasten('blau', .051, .02, .051, .03, .075, -.12);
  }, schatten: [.45] },
  esScheibe: { baue: (s, _, e = {}) => { const d = e.d || .005; s.kasten(e.m || 'esKlar', d, e.h || .26, e.t || .26, 0, (e.h || .26) / 2 + .001, 0); }, schatten: [.35] },
  esTrog: { baue: s => { for (const a of seiten) s.kasten('esKlar', .003, .24, .24, a * .015, .121, 0).kasten('esKlar', .027, .24, .003, 0, .121, a * .1185); s.kasten('esKlar', .03, .003, .24, 0, .0025, 0); }, schatten: [.35] },
  // Zwei grafitierte Tischtennisbälle an Fäden, die von einem Bananenkabel herunterhängen. Nullpunkt: unten am Ball
  esBaelle: { baue: s => { s.rohr('rot', [[-.012, .6, 0], [.018, .59, .002], [.026, .48, .004], [.004, .4, .002], [-.004, .35, 0]], .0022, 8).zyl('rot', .0052, .036, -.022, .602, 0, { rz: PI / 2 - .2, n: 16 }).zyl('rot', .0052, .036, -.005, .338, 0, { n: 16 }); for (const a of seiten) { ball(s, a * .0205, .021, 0); s.zyl('papier', .0005, .285, a * .012, .18, 0, { rz: a * .055, n: 5 }); } }, schatten: [0] },
  esBallpaar: { baue: s => { for (const a of seiten) { ball(s, a * .035, .0205, 0); s.rohr('papier', [[a * .035, .041, 0], [a * .05, .02, .03], [a * .02, .002, .05], [-a * .03, .002, .06]], .0005, 5); } }, schatten: [.3] },
});
// Einzelteil quer oder längs ins Fach, ohne es auf Fachmaß zu stauchen
export function lege(app, s, boeden) { return (fach, t, x, tiefe, w = 0, o = {}) => insFach(app, s, t, [x, (boeden[fach] || 0) + (o.y || 0), -tiefe], w, o); }
export function elektrostatikschrank(app, s) {
  const B = '122113', T = (j, modell, n) => { const t = fototeil(B, j); if (modell) t.modell = modell; if (n) t.n = n; return t; }, neu = (n, modell, u = [], extra) => ({ n, modell, u, ...extra && { extra } });
  const y = s.daten.boeden, stell = einraeumen(app, s, B), leg = lege(app, s, y), q = PI / 2;
  // Ganz oben: Bandgenerator ohne Haube, weil er sonst nicht ins Fach passt
  leg(0, T(2, 'funkenkugel', 'Kugel auf Stativstab, geerdet (zum Bandgenerator)'), .085, .33); leg(0, T(6), .2, .2, 0, { imFach: 'esBandohne', fachmass: [.13, .46, .32] }); leg(0, neu('Haube des Bandgenerators', 'esHaube', ['sammlung-bandgenerator', 'efeld1']), .374, .35); leg(0, T(7), .385, .1, 0, { fachmass: [.16, .41, .1] });
  leg(0, T(3), .652, .345, 0, { fachmass: [.34, .4, .22] }); for (const [j, x] of [[4, .525], [8, .635]]) leg(0, T(j, 'esHalbkugel', 'Halbkugelschale mit Stiel (Influenz)'), x, .085); leg(0, neu('Kugel auf Isolierstab für den Influenzversuch', 'esInfluenzkugel', ['isolator', 'efeld1']), .585, .2);
  leg(0, T(9), .725, .1); leg(0, T(1), .8, .2); leg(0, T(0), .955, .2);
  // Hall-Versuch, Feldmeter, Platten, Glimmlampenkiste und Isolatoren
  { const K = leg(1, neu('Hall-Effekt-Platinen im Karton PHYWE', 'esPhywekarton', ['hallgermanium']), .11, .1, .05); for (const [n, m] of [['n-Germanium auf Leiterplatte LEYBOLD 586 853', 'hgPlatine'], ['n-Germanium auf Trägerplatine PHYWE 11802.01', 'hgPhywe']]) einlage(app, K, n, m).u = ['hallgermanium']; } leg(1, neu('Hall-Effekt-Grundgerät LEYBOLD 586 850', 'hgGrundgeraet', ['hallgermanium']), .11, .16, 0, { y: .078 }); leg(1, neu('Elektrofeldmeter', 'esFeldmeter', ['efeld1', 'efeld2']), .4, .3, .35); leg(1, T(11, 'esPlatte', 'Kondensatorplatte mit Halter, quadratisch'), .27, .33); leg(1, neu('Kondensatorplatte mit Halter, quadratisch', 'esPlatte', ['kondensator']), .455, .13, .08); 
  stell(1, 12, .76, .2, .3); leg(1, T(13, 'esHolzblock'), .99, .235);
  // Reibzeug, Stäbe und Ladungslöffel
  leg(2, T(17), .12, .215, .04); leg(2, T(14), .305, .2, -.05); leg(2, T(15), .492, .2, .02); leg(2, T(16), .68, .205, -.03); leg(2, T(18), .815, .135, -.08); leg(2, neu('Acrylglasstab mit Anschluss', 'reibstab', ['sammlung-reibstab'], { l: .3 }), .888, .2, q - .12);
  leg(2, neu('Schwebestab „Fun Fly Stick“ im Karton', 'esFliegstabkarton', ['efeld1']), .975, .21, -.1); // davon gibt es nur einen
  // Coulomb-Kiste, Feldlinienbilder, Plattenkondensator und Scheiben
  stell(3, 21, .26, .22, .42); leg(3, T(22, 'esFeldlinienkiste', 'Elektroden auf Kunstharzplatten für Feldlinienbilder LEYBOLD 442 64'), .59, .2); leg(3, T(20), .79, .19, q, { fachmass: [.33, .35, .24] });
  leg(3, neu('Wasserbehälter für den Plattenkondensator', 'esTrog', ['kondensator']), .925, .18, .03); leg(3, T(23, 'esScheibe', 'Plexiglasscheibe'), .962, .19, .02); leg(3, neu('Glasscheibe', 'esScheibe', ['kondensator'], { m: 'thGlas', d: .004 }), .982, .18, -.02); leg(3, neu('Styroporscheibe', 'esScheibe', ['kondensator'], { m: 'esStyropor', d: .02 }), 1.007, .2, .02); leg(3, neu('Hartpapierscheibe', 'esScheibe', ['kondensator'], { m: 'esElektrode', d: .004 }), 1.032, .19, -.02);
  // Stativmaterial
  leg(4, T(24, 'stativA', 'Stativfuß in A-Form, groß'), .19, .24, .5); leg(4, T(26, 'stativA', 'Stativfuß in A-Form, groß'), .19, .24, .42, { y: .062 }); leg(4, neu('Stativfuß in A-Form, klein', 'stativA', ['stativfuesse']), .46, .2, -.4, { fachmass: [.21, .06, .21] }); leg(4, neu('Stativfuß in A-Form, klein', 'stativA', ['stativfuesse']), .46, .2, -.5, { y: .05, fachmass: [.21, .06, .21] });
  leg(4, T(27, 'dreibein', 'Dreibeiniger Stativfuß'), .72, .33, .3, { fachmass: [.24, .07, .2] }); leg(4, neu('Dreibeiniger Stativfuß', 'dreibein', ['stativfuesse']), .69, .13, -.6, { fachmass: [.24, .07, .2] }); leg(4, T(25), .94, .23, q + .06, { fachmass: [.44, .1, .1] });
  for (const [x, seite] of [[.032, 'links'], [1.038, 'rechts']]) insFach(app, s, neu('Zwei grafitierte Tischtennisbälle, Aufhängung ' + seite, 'esBallpaar', ['efeld1']), [x, 1.02, -.018], x < .5 ? 1.2 : -1.2, { imFach: 'esBaelle', schatten: 0 });
}
