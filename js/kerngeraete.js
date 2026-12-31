// Geräte zur Kernphysik aus Schrank 7 in A316, gebaut nach den Fotos des Fachs und den Anleitungen der Hersteller:
// Kernstrahlungsmessgerät NEVA 7140, Nebelkammer NEVA 7121, Ablenkkammern LEYBOLD 559 22. Maße in m, Vorderseite nach +z.
// Versuche damit: zaehlkern.js, nebelversuch.js, ablenkversuch.js. Rechnung: kernphysik.js.
import * as THREE from 'three';
import { MODELLE } from './modelle.js';
import { neueMaterialien } from './material.js';
import { bild, ring, drehteil, seiten, reihe, quer, tief } from './nachbau.js';
import { front } from './versuchsaufbau.js';
import { lage } from './mechanikteile.js';
import { rundkasten } from './moebel.js';
import { geraet, FRONT } from './fronten.js';

const { PI, sin, cos } = Math, D = '#26292c', M = (id, baue, blick = .4) => { MODELLE[id] = { baue, blick, schatten: [.34] }; };
const klar = o => ({ transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .08, ...o });
neueMaterialien({
  kgHaube: { color: '#b9bbbb', roughness: .38, metalness: .3 }, kgGriff: { color: '#9ea3aa', roughness: .5 }, kgRot: { color: '#d8263a', roughness: .45 }, kgBlau: { color: '#2f9bcf', roughness: .45 }, kgKnopf: { color: '#9aa09c', roughness: .42 }, kgScheibe: klar({ color: '#e9ece3', opacity: .42, roughness: .2 }),
  kgAlu: { color: '#c3c5c4', roughness: .36, metalness: .55 }, kgKabel: { color: '#8f8c86', roughness: .6 }, kgFuss: { color: '#7d807f', roughness: .55, metalness: .15 }, kgGold: { color: '#e2b64a', roughness: .25, metalness: .8 },
  kgPlatte: { color: '#1d1e20', roughness: .72 }, kgGummi: { color: '#dd5426', roughness: .78 }, kgPlexi: klar({ color: '#dfe9ea', opacity: .2 }), kgSchaum: { color: '#101113', roughness: 1 }, kgPolgrau: { color: '#babcb2', roughness: .5 }, kgPolblank: { color: '#a9acac', roughness: .25, metalness: .75 },
  kgTablett: { color: '#8d918a', roughness: .75 }, kgMulde: { color: '#767a74', roughness: .85 }, kgGlas: klar({ color: '#cfe4ea', opacity: .3 }), kgMessing: { color: '#b98f4a', roughness: .32, metalness: .75 }, kgPunkt: { color: '#c4382e', roughness: .6 }, kgFensterfolie: { color: '#e8e2d2', roughness: .3, metalness: .3 },
  kgGelbetikett: front(300, 170, '#f3d311', [['Nebelkammer', 150, 46, 34, '#1a1a16', 700], ['flüssigkeit', 150, 84, 34, '#1a1a16', 700], ['Methylalkohol und Wasser', 150, 130, 20, '#1a1a16', 600]]), kgFluessig: klar({ color: '#e6e2cf', opacity: .5 }), kgFlasche: klar({ color: '#dfe8e4', opacity: .34 }), kgRotfluessig: { color: '#d8604c', roughness: .3 },
  kgWeissetikett: front(200, 260, '#f2f0ea', [['Nebel', 100, 70, 40, '#33363a', 600], ['7 2', 100, 130, 34, '#33363a', 600]]), kgInventar: front(360, 90, '#8d918a', [['72 M - 9', 180, 48, 62, '#9b3b2c', 700]]), 
  kgKork: { color: '#c08a5e', roughness: .85 }, kgSchliff: klar({ color: '#e4edf1', opacity: .62, roughness: .7 }),
  kgLampe: { color: '#4b4f53', roughness: .45, metalness: .3 }, kgLinse: klar({ color: '#e6f2f6', opacity: .4 }),
});
// ================================================================ NEVA 7143, Betriebsgerät für den Halbleiterdetektor
geraet('kgNeva', { b: 170, h: 131, t: 200, gehaeuse: 'kgHaube', platte: '#dfe1e2', rahmen: ['kgHaube', 2.4], fuss: 7, rand: 2 }, (g, z) => {
  z.feld(13.5, 15.4, 25, 6.4, null, 3.2, D, .6); z.text('NEVA', 26, 18.8, 5.6, D, 800); z.text('Betriebsgerät', 41, 18.6, 6.3, D, 800, 'left'); z.text('für Halbleiter - KS - Detektor', 26, 27.4, 4, D, 700, 'left');
  // Skala 0 bis 10, zehn feine Striche je Einheit
  for (let i = 0; i <= 100; i++) { const w = (-136 + 2.72 * i) * PI / 180, r = 24, l = i % 10 ? i % 5 ? 2.4 : 3.2 : 4.4; z.linie([[86 + sin(w) * r, 66 - cos(w) * r], [86 + sin(w) * (r + l), 66 - cos(w) * (r + l)]], D, i % 10 ? .3 : .6); if (i % 10 === 0) z.text(String(i / 10), 86 + sin(w) * 31.6, 66 - cos(w) * 31.6, 4.4, D, 600); }
  z.text('β', 29.5, 56, 5, D, 700); z.text('α', 29.5, 76.5, 5, D, 700); z.text('Eingang', 32, 95.5, 4, D, 700); z.text('Osz.', 70, 99.5, 3.9, D, 700); z.text('Zähler', 98, 99.5, 3.9, D, 700); z.text('Lautspr.', 143.5, 99.5, 3.9, D, 700);
  z.kreis(144.6, 11.4, 6.6, null, D, .9); z.text('V', 144.6, 10.6, 7, D, 700); z.linie([[142.6, 15], [146.6, 15]], D, .6); z.linie([[138, 11.4], [134, 11.4], [134, 20]], D, .8); z.linie([[151.2, 11.4], [155, 11.4], [155, 20]], D, .8);
  for (const [t, x, y, u, v] of [['10', 132.4, 41, 137.6, 41.8], ['100', 144.6, 35.8, 144.6, 40], ['1000', 158.4, 41, 151.6, 41.8]]) { z.text(t, x, y, 3.4, D, 700); z.kreis(u, v, .9, D); } z.text('Imp/s · V', 144.6, 65, 3.8, D, 700); z.text('I', 144.6, 73.4, 4.4, D, 700); z.text('0', 144.6, 88.8, 4.4, D, 700);
}, [['buchse', 134, 25, 'schwarz'], ['buchse', 155, 25, 'blau'], ['buchse', 67, 109, 'gruen'], ['buchse', 88, 109, 'schwarz'], ['buchse', 107, 109, 'gelb'], ['buchse', 134, 109, 'schwarz'], ['buchse', 153.5, 109, 'gelb'], ['kasten', 32, 109, .1, .1, .1]],
(s, { X, Y, z, H, T, f }) => {
  s.zyl('kgAlu', .0088, .003, X(32), Y(109), z + .002, { ...tief, n: 30 }).zyl('kgAlu', .0074, .009, X(32), Y(109), z + .006, { ...tief, n: 26 }).zyl('schwarz', .005, .0094, X(32), Y(109), z + .0062, { ...tief, n: 22 });
  // Tragegriff: zwei schräge Stützen und ein kantiger Bügel von vorn nach hinten
  for (const a of seiten) s.kasten('kgGriff', .011, .034, .009, 0, f + H + .016, -.012 + a * .047, a * .2); s.kasten('kgGriff', .013, .01, .098, 0, f + H + .034, -.012);
  for (const [x, w] of [[-.062, .078], [.055, .082], [-.062, -.08], [.055, -.08]]) s.zyl('chrom', .003, .0016, x, f + H + .001, w, { n: 16 }); s.kasten('papier', .02, .0004, .006, -.03, f + H + .0004, .075);
  void T;
});
export const NEVA = FRONT.kgNeva, nevaort = (mx, my, d = 0) => [(mx - 85) / 1000, (NEVA.fuss + NEVA.h - my) / 1000, .1 + .001 + d];
export const NEVAKNOPF = { schwelle: [86, 66], bereich: [144.6, 52], ab: [29.5, 66], netz: [144.6, 81] };
// Bewegliche Teile der Front, Drehachse im Ursprung nach vorn
export const nevaschwelle = s => s.zyl('kgScheibe', .0232, .0016, 0, 0, .0012, { ...tief, n: 52 }).kasten('schwarz', .0005, .0095, .0004, 0, .0175, .0022).zyl('kgKnopf', .0142, .021, 0, 0, .012, { ...tief, n: 40, r2: .0138 }).zyl('kgRot', .0135, .0012, 0, 0, .0232, { ...tief, n: 40 });
export const nevabereich = s => s.zyl('kgKnopf', .0068, .017, 0, 0, .009, { ...tief, n: 30 }).kasten('weiss', .0007, .006, .0004, 0, .0035, .0178).zyl('kgBlau', .0062, .0009, 0, 0, .0178, { ...tief, n: 30 });
export const nevahebel = s => s.zyl('chrom', .0046, .003, 0, 0, .0015, { ...tief, n: 20 }).zyl('chrom', .0017, .013, 0, .0024, .007, { rx: PI / 2 - .42, n: 12, r2: .0024 });
export const nevaknoepfe = (s, schwelle = 0) => { const P = NEVAKNOPF; for (const [k, fn, w] of [['schwelle', nevaschwelle, (136 - 27.2 * schwelle) * PI / 180], ['bereich', nevabereich, 0], ['ab', nevahebel, PI], ['netz', nevahebel, PI]]) lage(s, nevaort(...P[k]), [0, 0, w], fn); };
export const nevabereichwinkel = i => [.86, 0, -.86][i];

// Halbleiterdetektor 7141 mit Ladungsverstärker 7142: Metallkasten im U-Winkel, Kopf nach +z. Fenster des Detektors im Ursprung
export function detektorkasten(s) {
  s.dazu('kgAlu', rundkasten(.034, .046, .052, .0012, 2), 0, 0, -.054).kasten('kgHaube', .028, .036, .0006, 0, 0, -.0277);
  s.kasten('schwarz', .019, .019, .003, 0, -.001, -.0262).zyl('schwarz', .0074, .011, 0, 0, -.0195, { ...tief, n: 28 }).zyl('kgAlu', .0082, .012, 0, 0, -.0085, { ...tief, n: 34 }).zyl('schwarz', .0068, .0005, 0, 0, -.0024, { ...tief, n: 30 }).zyl('kgGold', .002, .0007, 0, 0, -.0022, { ...tief, n: 20 });
  ring(s, 'kgAlu', .0074, .0009, 0, 0, -.0024); for (const i of reihe(3)) s.zyl('schwarz', .0078, .0012, 0, 0, -.0235 + i * .0032, { ...tief, n: 24 }); for (const a of seiten) for (const c of seiten) s.zyl('chrom', .0014, .001, a * .0072, -.001 + c * .0072, -.0243, { ...tief, n: 12 });
  // U-Winkel mit Rändelschraube zum Verschieben, Ganghöhe 0,5 mm
  for (const a of seiten) s.kasten('kgHaube', .0024, .032, .038, a * .0204, -.0125, -.053); s.kasten('kgHaube', .0432, .0026, .038, 0, -.0282, -.053);
  s.zyl('chrom', .0028, .012, 0, .0288, -.06, { n: 16 }).zyl('chrom', .0076, .0045, 0, .036, -.06, { n: 34, r2: .0084 }); for (const i of reihe(18)) s.kasten('metall', .0008, .0044, .0008, .0079 * cos(i * PI / 9), .036, -.06 + .0079 * sin(i * PI / 9), 0, -i * PI / 9);
  s.zyl('kgKnopf', .0036, .006, .013, .011, -.083, { ...tief, n: 16 });
}
export const kegelfuss = s => { s.zyl('kgFuss', .031, .038, 0, .021, 0, { n: 40, r2: .0215 }).zyl('kgFuss', .0215, .005, 0, .0425, 0, { n: 40, r2: .017 }).zyl('schwarz', .0315, .003, 0, .0016, 0, { n: 40 }).zyl('chrom', .0028, .014, .028, .031, 0, { ...quer, n: 12 }).zyl('schwarz', .0085, .009, .038, .031, 0, { ...quer, n: 9 }); };
// Alles zusammen im Fach: Der Detektor liegt mit waagerechter Stange auf dem Betriebsgerät, das graue Kabel hängt in weitem Bogen davor
M('aqNEVA', s => {
  MODELLE.kgNeva.baue(s); nevaknoepfe(s, 3.9); const y = .138, [ex, ey, ez] = nevaort(32, 109);
  lage(s, [-.052, y + .03, .067], [0, .1, 0], s => { detektorkasten(s); s.zyl('chrom', .0044, .058, -.05, -.0125, -.053, { ...quer, n: 22 }); });
  lage(s, [.026, y + .031, -.02], [0, 0, PI / 2 + .1], s => { s.basis.multiply(new THREE.Matrix4().makeScale(.82, .82, .82)); kegelfuss(s); });
  s.zyl('kgAlu', .0066, .018, ex, ey, ez + .014, { ...tief, n: 24 }).zyl('schwarz', .0048, .024, ex, ey - .002, ez + .034, { rx: PI / 2 + .12, n: 18, r2: .0028 });
  s.rohr('kgKabel', [[ex, ey - .004, ez + .046], [ex - .012, .012, ez + .075], [-.09, .004, ez + .09], [-.15, .004, ez + .07], [-.176, .03, ez + .035], [-.15, .088, ez + .004], [-.118, .14, .062], [-.094, .169, .02], [-.07, .178, -.012], [-.0565, .1795, -.0135]], .0026);
}, .42);

// ================================================================ Nebelkammer NEVA 7121. Deckplatte oben, Unterkante der Grundplatte bei y = 0
export const NK = { R: .0645, r: .049, boden: .0125, hoehe: .0135, strahler: -.0405 };                  // Innenraum über dem Schaumgummi, Ort des Strahlerstifts (x)
const lochring = (() => { let g; return () => g ||= (() => { const f = new THREE.Shape(); f.absarc(0, 0, NK.R, 0, 2 * PI); const l = new THREE.Path(); l.absarc(0, 0, NK.r, 0, 2 * PI); f.holes.push(l); return new THREE.ExtrudeGeometry(f, { depth: .0055, bevelEnabled: true, bevelSize: .0006, bevelThickness: .0006, bevelSegments: 2, curveSegments: 56 }).rotateX(-PI / 2); })(); })();
export function nebelkammer(s, ball = true, stutzen = true) {
  const { R, r, boden } = NK, o = boden + NK.hoehe;
  s.zyl('kgPlatte', R, .0068, 0, .0036, 0, { n: 72 }).zyl('kgSchaum', r - .001, .0052, 0, .0098, 0, { n: 60 }).dazu('kgPlexi', new THREE.CylinderGeometry(.0535, .0535, .0185, 64, 1, true), 0, .0162, 0).dazu('kgPlexi', new THREE.CylinderGeometry(r, r, .0185, 64, 1, true), 0, .0162, 0);
  s.dazu('kgPlatte', lochring(), 0, o - .0002, 0).zyl('kgPlexi', r + .0005, .0024, 0, o + .002, 0, { n: 64 });
  for (const i of reihe(4)) { const w = PI / 4 + i * PI / 2, x = .0578 * cos(w), z = .0578 * sin(w); s.zyl('chrom', .0017, .046, x, .012, z, { n: 14 }).zyl('chrom', .0036, .0028, x, o + .0074, z, { n: 20, r2: .0024 }).zyl('chrom', .0052, .0058, x, -.0042, z, { n: 22, r2: .0062 }).zyl('chrom', .0062, .0024, x, -.0082, z, { n: 22 }); }
  // Haltewinkel und Stiel gegenüber dem Füllstutzen
  s.dazu('kgPlatte', rundkasten(.026, .017, .028, .005, 3), .053, -.0072, 0).zyl('chrom', .0046, .062, .092, -.008, 0, { ...quer, n: 22 });
  if (stutzen) s.zyl('chrom', .0062, .008, NK.strahler, -.004, 0, { n: 24 }); if (ball) nebelball(s);
}
// Weiche Drehkörper: Zwischenpunkte auf einer Kurve durch die Stützpunkte
const weichprofil = (P, n = 48) => new THREE.CatmullRomCurve3(P.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'centripetal').getPoints(n).map(v => [Math.max(.0004, v.x), v.y]);
export const nebelball = s => drehteil(s, 'kgGummi', weichprofil([[.0004, -.125], [.017, -.1225], [.031, -.1152], [.041, -.103], [.0445, -.087], [.0432, -.073], [.036, -.0565], [.0265, -.043], [.0208, -.031], [.019, -.016], [.0188, .001]]), 0, 0, 0, 0, 0, 0, 48);
// Strahlerstift 7104 im Füllstutzen: gerändelter Fuß unten, oben die ebene Fläche mit der Senkung nach +x
export const strahlerstift = s => { s.zyl('metall', .0092, .008, 0, -.0125, 0, { n: 40 }).zyl('metall', .0068, .0035, 0, -.007, 0, { n: 30, r2: .0052 }).zyl('chrom', .002, .03, 0, .009, 0, { n: 18 }).kasten('chrom', .0014, .0055, .0034, .0008, .0205, 0).zyl('schwarz', .0011, .0004, .0016, .0205, 0, { ...quer, n: 14 }).kasten('schwarz', .012, .0008, .0012, 0, -.0166, 0); for (const i of reihe(24)) s.kasten('chrom', .0006, .0076, .0006, .0092 * cos(i * PI / 12), -.0125, .0092 * sin(i * PI / 12), 0, -i * PI / 12); };
M('aqNebel', s => lage(s, [0, .0335, 0], [PI, 0, 0], s => nebelkammer(s)), .38);
M('aqNebelmittel', s => {
  s.zyl('kgFluessig', .0195, .03, 0, .017, 0, { n: 32 }).zyl('kgFlasche', .021, .05, 0, .026, 0, { n: 36 }).zyl('kgFlasche', .021, .012, 0, .057, 0, { n: 36, r2: .012 }).zyl('schwarz', .0135, .015, 0, .07, 0, { n: 30 }).dazu('kgGelbetikett', new THREE.CylinderGeometry(.0213, .0213, .025, 32, 1, true, -1, 2), 0, .021, 0);
  s.zyl('kgRotfluessig', .0105, .012, -.05, .0075, .038, { n: 24 }).zyl('kgFlasche', .0118, .05, -.05, .0255, .038, { n: 28 }).zyl('kgKork', .012, .008, -.05, .054, .038, { n: 24 }).dazu('kgWeissetikett', new THREE.CylinderGeometry(.012, .012, .026, 26, 1, true, -.7, 1.4), -.05, .03, .038);
}, .3);

// ================================================================ Ablenkkammern 559 22. Strahl nach +x, Achse im Ursprung
export const AK = { x0: -.0325, x1: .0325, kopf: [-.09, -.0385], fenster: .044, d: .0009, rohr: -.066, spalt: .011 };    // Ablenkstrecke 65 mm, Mitte bei x = 0
export function ablenkkammer(s, art = 0, kappe = false) {
  const [a, b] = AK.kopf, l = b - a, m = (a + b) / 2;
  s.zyl('kgPlatte', .0205, l - .004, m, 0, 0, { ...quer, n: 48 }).zyl('schwarz', .0188, l, m, 0, 0, { ...quer, n: 44 }).zyl('kgAlu', .009, .006, a - .001, 0, 0, { ...quer, n: 28 }).zyl('schwarz', .0054, .0004, a - .0042, 0, 0, { ...quer, n: 22 });
  s.zyl('kgAlu', .0082, .009, b + .0035, 0, 0, { ...quer, n: 30 }).dazu('kgGlas', new THREE.CylinderGeometry(.0052, .0052, AK.fenster - b, 30, 1, true), (AK.fenster + b) / 2, 0, 0, 0, 0, PI / 2);
  s.zyl('kgAlu', .0092, .0058, AK.fenster - .002, 0, 0, { ...quer, n: 36 }); ring(s, 'kgAlu', .0078, .0012, AK.fenster + .0012, 0, 0, 0, PI / 2); s.zyl('kgFensterfolie', .0036, .0004, AK.fenster + .0012, 0, 0, { ...quer, n: 24 }); if (kappe) s.zyl('kgPlatte', .0104, .008, AK.fenster + .001, 0, 0, { ...quer, n: 34 });
  // Rohr 10 mm zum Halten und Absaugen, am Ende eine Schlauchwelle
  s.zyl('kgAlu', .005, .11, AK.rohr, 0, .075, { ...tief, n: 26 }); for (const i of reihe(4)) s.zyl('kgAlu', .0056, .0052, AK.rohr, 0, .133 + i * .0052, { rx: PI / 2, r2: .0043, n: 24 });
  if (art === 0) { // zwei Platten im Abstand 0,9 mm, Sicherheitsbuchsen oben und unten
    for (const v of seiten) { s.kasten('kgMessing', .065, .0008, .0074, 0, v * (AK.d / 2 + .0004), 0).kasten('kgMessing', .01, .0007, .002, -.037, v * .0012, 0); s.zyl('kgPlatte', .0085, .012, -.055, v * .0245, 0, { n: 30 }).zyl(v > 0 ? 'rot' : 'blau', .0062, .0006, -.055, v * .0307, 0, { n: 26 }).zyl('schwarz', .0026, .0008, -.055, v * .0309, 0, { n: 16 }); }
  } else { // zwei Spalte im Abstand 32,5 mm, dazwischen eine um 0,5 mm versetzte Mitte
    s.zyl('kgMessing', .0048, .034, -.014, 0, 0, { ...quer, n: 26, offen: true }); for (const [x, v] of [[AK.x0, 0], [0, 1], [AK.x1, 0]]) for (const w of seiten) s.kasten('kgMessing', .0012, .0038, .0076, x, w * .0022 + v * .0005, 0);
  }
}
// Polschuh: sitzt auf einem Schenkel des U-Kerns (seite +1: vorn, −1: hinten), Pol zeigt zum Spalt bei z = 0. Strahlachse bei y = 0
const polform = (() => { let g; return () => g ||= (() => { const z0 = .0055, z1 = .032, P = [[.0325, .0055, z0], [.0325, .0155, z1]], v = [], ecke = (i, a, b) => [a * P[i][0], b * P[i][1], P[i][2]], vier = (...q) => { for (const k of [0, 1, 2, 0, 2, 3]) v.push(...q[k]); };
  vier(ecke(0, -1, -1), ecke(0, -1, 1), ecke(0, 1, 1), ecke(0, 1, -1)); vier(ecke(1, -1, -1), ecke(1, 1, -1), ecke(1, 1, 1), ecke(1, -1, 1)); for (const [a, b, c, d] of [[-1, 1, 1, 1], [1, -1, -1, -1], [1, 1, 1, -1], [-1, -1, -1, 1]]) vier(ecke(0, a, b), ecke(1, a, b), ecke(1, c, d), ecke(0, c, d));
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); o.computeVertexNormals(); return o; })(); })();
export function polschuh(s, seite = 1, unten = .0205) {
  lage(s, [0, 0, 0], [0, seite > 0 ? 0 : PI, 0], s => {
    const k = seite > 0 ? 1 : -1;                                                                       // nach dem Drehen zeigt +x wieder in Strahlrichtung
    s.dazu('kgPolgrau', polform(), 0, 0, 0).kasten('kgPolblank', .0648, .0109, .0003, 0, 0, .0054).dazu('kgPolgrau', rundkasten(.036, .0155 + unten, .038, .0015, 2), 0, (.0155 - unten) / 2, .05).zyl('kgPunkt', .0036, .0004, -.01 * k, .0156, .058, { n: 22 });
    if (seite > 0) { // Halter der Ablenkkammer mit herzförmiger Bohrung für das 10-mm-Rohr
      s.kasten('kgPolgrau', .064, .017, .011, -.046, 0, .0465).dazu('kgPolgrau', rundkasten(.023, .027, .012, .003, 2), AK.rohr, .001, .0465).zyl('schwarz', .0062, .0126, AK.rohr, .0, .0465, { ...tief, n: 24 }).zyl('chrom', .0022, .012, AK.rohr, .018, .0465, { n: 12 }).zyl('schwarz', .0062, .011, AK.rohr, .028, .0465, { n: 20 }).zyl('kgPunkt', .0032, .0004, -.034, .0002, .0522, { ...tief, n: 20 });
    } else { // Halter des Zählrohrs, mit zwei Rändelschrauben abnehmbar
      s.kasten('kgPolgrau', .062, .02, .012, -.048, 0, .046).kasten('kgPolgrau', .012, .024, .034, -.074, 0, .028); for (const v of seiten) s.zyl('chrom', .002, .01, -.026 - v * .008, 0, .055, { ...tief, n: 12 }).zyl('schwarz', .0058, .008, -.026 - v * .008, 0, .063, { ...tief, n: 20 });
    }
  });
}
export const zaehlrohrhalter = s => { ring(s, 'kgPolgrau', .0148, .0035, 0, 0, 0, 0, PI / 2); s.kasten('kgPolgrau', .012, .02, .012, 0, 0, -.0205).zyl('chrom', .002, .012, 0, .021, 0, { n: 12 }).zyl('schwarz', .006, .01, 0, .03, 0, { n: 20 }); };
export const spannbuegelschwarz = (s, tiefe = .046) => { for (const a of seiten) s.kasten('kgPlatte', .0045, tiefe, .02, a * .0212, .021 - tiefe / 2, 0).kasten('kgPlatte', .006, .006, .02, a * .0195, .021 - tiefe + .003, 0); s.dazu('kgPlatte', rundkasten(.047, .0075, .02, .002, 2), 0, .0228, 0).zyl('chrom', .003, .017, 0, .031, 0, { n: 16 }).zyl('schwarz', .0088, .009, 0, .042, 0, { n: 9 }); };
// Fensterzählrohr 559 01: Fenster im Ursprung, Rohr nach +x, hinten die Koaxbuchse
export function fensterrohr(s, l = .092) {
  s.zyl('kgAlu', .0122, .016, .008, 0, 0, { ...quer, n: 40 }); ring(s, 'kgAlu', .0106, .0016, .0004, 0, 0, 0, PI / 2); s.zyl('kgFensterfolie', .0092, .0005, .0006, 0, 0, { ...quer, n: 32 }).zyl('schwarz', .0118, l - .03, .016 + (l - .03) / 2, 0, 0, { ...quer, n: 40 }).zyl('kgAlu', .0085, .008, l - .01, 0, 0, { ...quer, n: 28 }).zyl('kgAlu', .0058, .012, l, 0, 0, { ...quer, n: 24 });
  for (const i of reihe(5)) s.zyl('anthrazit', .0123, .0016, .03 + i * .004, 0, 0, { ...quer, n: 40 });
}
// Tablett: graue Schale mit Mulden, darin alle Teile wie auf dem Foto
M('aqKammer', s => {
  const B = .43, T = .29, h = .034; s.kasten('kgTablett', B, .003, T, 0, .0045, 0); for (const a of seiten) s.dazu('kgTablett', rundkasten(B + .012, h, .009, .003, 2), 0, h / 2, a * T / 2).dazu('kgTablett', rundkasten(.009, h, T + .008, .003, 2), a * B / 2, h / 2, 0).kasten('kgTablett', B + .02, .004, .012, 0, h, a * (T / 2 + .002)).kasten('kgTablett', .012, .004, T + .012, a * (B / 2 + .002), h, 0);
  // Der Einsatz liegt höher, die Mulden sind dunkler abgesetzt
  s.kasten('kgTablett', B - .012, .012, T - .012, 0, .012, 0); for (const [x, z, b, t] of [[-.05, -.108, .32, .046], [-.155, .01, .09, .12], [-.055, .0, .024, .15], [.005, .0, .024, .15], [.054, .0, .016, .12], [.155, .02, .09, .13], [-.02, .112, .17, .05], [.14, .118, .1, .036]]) s.kasten('kgMulde', b, .0008, t, x, .0184, z);
  lage(s, [-.075, .034, -.108], [0, 0, 0], s => ablenkkammerLiegend(s, 0)); lage(s, [.05, .034, -.112], [0, 0, 0], s => ablenkkammerLiegend(s, 1));
  // Polschuhe mit Haltern, links und rechts
  lage(s, [-.155, .022, .035], [0, 0, 0], s => { s.dazu('kgPolgrau', rundkasten(.064, .024, .032, .0015, 2), .0, .012, .0).kasten('kgPolgrau', .03, .022, .055, -.012, .011, -.04).kasten('kgPolgrau', .052, .024, .012, -.012, .012, -.072).kasten('kgPolgrau', .012, .018, .1, .034, .009, -.034).zyl('kgPunkt', .0042, .0004, .034, .0183, -.004, { n: 22 }).zyl('schwarz', .0062, .011, .034, .012, -.09, { ...tief, n: 20 }); for (const x of [-.02, -.002]) s.zyl('schwarz', .0062, .01, x, .012, .022, { ...tief, n: 20 }); });
  lage(s, [.155, .022, .03], [0, PI, 0], s => { s.dazu('kgPolgrau', rundkasten(.064, .024, .036, .0015, 2), .0, .012, -.02).kasten('kgPolgrau', .036, .022, .05, 0, .011, .02).kasten('kgPolgrau', .012, .018, .1, -.036, .009, .03).zyl('kgPunkt', .0042, .0004, .0, .0222, .03, { n: 22 }).zyl('schwarz', .0062, .011, -.036, .012, .088, { ...tief, n: 20 }); });
  s.zyl('kgMessing', .005, .1, .054, .024, .01, { ...tief, n: 22 }).kasten('kgMulde', .03, .011, .011, .1, .024, -.06);
  for (const x of [-.055, .02]) lage(s, [x, .028, .112], [PI / 2, 0, PI / 2], s => { s.basis.multiply(new THREE.Matrix4().makeScale(.8, .8, .8)); spannbuegelschwarz(s); });
  bild(s, 'kgInventar', .05, .0125, .03, .0193, .06, -PI / 2).zyl?.('kgPunkt', .0045, .0004, .09, .0186, .108, { n: 22 });
  // Zwischenstück aus Glas mit rotem Schlauch liegt quer darüber
  lage(s, [-.012, .058, .008], [0, -1.05, .04], s => { s.zyl('kgGlas', .005, .17, 0, 0, 0, { ...quer, n: 22 }).zyl('kgGlas', .0105, .03, .03, 0, 0, { ...quer, n: 26 }).zyl('kgGlas', .0085, .026, -.05, 0, 0, { ...quer, n: 26, r2: .006 }).zyl('kgGlas', .0045, .05, .03, 0, .03, { ...tief, n: 20 }).zyl('kgSchliff', .0085, .03, -.085, 0, 0, { ...quer, n: 24, r2: .007 }).zyl('kgGummi', .0072, .05, .03, 0, .066, { ...tief, n: 22 }); });
}, .55);
const ablenkkammerLiegend = (s, art) => { const B = s.basis.clone(); if (art) s.basis.multiply(new THREE.Matrix4().makeRotationY(0)); else s.basis.multiply(new THREE.Matrix4().makeRotationZ(PI)); ablenkkammer(s, art, true); s.basis.copy(B); };
// Fensterzählrohr im Fach
M('aqFenster', s => lage(s, [-.045, .0128, 0], [0, 0, 0], s => fensterrohr(s, .1)), .3);
// Punktlichtlampe 35 W: Gehäuse mit Kondensor, Licht nach +z. Mitte der Linse im Ursprung
export function punktlampe(s) { s.zyl('kgLampe', .027, .105, 0, 0, -.056, { ...tief, n: 40 }).zyl('schwarz', .0285, .012, 0, 0, -.006, { ...tief, n: 40, offen: true }).zyl('kgLinse', .0245, .004, 0, 0, -.003, { ...tief, n: 36 }).zyl('schwarz', .024, .02, 0, 0, -.118, { ...tief, n: 34, r2: .027 }); for (const i of reihe(6)) for (const a of seiten) s.kasten('schwarz', .0012, .012, .003, a * .0268, 0, -.05 - i * .007); s.zyl('chrom', .005, .05, 0, -.045, -.06, { n: 16 }); }
