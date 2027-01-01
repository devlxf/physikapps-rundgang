// Einzelteile der Schülerversuche Mechanik (PHYWE) aus Schrank A314-4, nachgebaut nach
// den Fotos der geöffneten Kästen und den Etiketten an ihrer Vorderseite. In welchem
// Kasten was liegt, steht in mechanikkasten.js; kraefteplatz.js baut damit Versuche auf.
// Wie überall: Meter, Unterkante y = 0. Die Teile liegen so, wie man sie hinlegt.
import * as THREE from 'three';
import { leinwand, neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, seiten, reihe, tief, quer, kugel, ring, drehteil, bild } from './nachbau.js';

const PI = Math.PI, { sin, cos } = Math;
// Alles, was baue() anlegt, gemeinsam verschieben und drehen
export function lage(s, [x = 0, y = 0, z = 0], [rx = 0, ry = 0, rz = 0], baue) { const A = s.basis; s.basis = A.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z)); baue(s); s.basis = A; return s; }
const ziehe = (p, dick, fase = .0008) => new THREE.ExtrudeGeometry(new THREE.Shape(p.map(([a, b]) => new THREE.Vector2(a / 1000, b / 1000))), { depth: dick - 2 * fase, bevelEnabled: true, bevelSize: fase, bevelThickness: fase, bevelOffset: -fase, bevelSegments: 1 }).translate(0, 0, -dick / 2 + fase);
const U_BLOCK = ziehe([[-41, 0], [41, 0], [41, 77], [21, 77], [21, 34], [-21, 34], [-21, 77], [-41, 77]], .021, .0015);
const GABEL = ziehe([[-39, 0], [39, 0], [39, 20], [-11, 20], [-11, 62], [39, 62], [39, 78], [-39, 78]], .022, .0015);
const ENDE = ziehe([[-18, 0], [10, 0], [10, 44], [-3, 44], [-18, 22]], .012);
const KAPPE = ziehe([[-46, 5], [-20, 5], [-16, 9], [16, 9], [20, 5], [46, 5], [46, 17], [40, 21], [40, 27], [46, 31], [46, 43], [24, 43], [19, 38], [-19, 38], [-24, 43], [-46, 43], [-46, 31], [-40, 27], [-40, 21], [-46, 17]], .012);
const schlitz = (r, h) => { const f = new THREE.Shape(); f.absarc(0, 0, r, .1, 2 * PI - .1); f.lineTo(.002, -.0013); f.absarc(0, 0, .002, 2 * PI - .6, .6, true); return new THREE.ExtrudeGeometry(f, { depth: h, bevelEnabled: false, curveSegments: 22 }).rotateX(-PI / 2); };

// ---------------------------------------------------------------- Kraftmesser
// Durchsichtiges Rohr mit farbigen Kappen. Der Kolben gleitet an der Skala entlang, die Farbe steht für den Messbereich.
export const KRAFTMESSER = { 1: ['kmrot', '1 N'], 2: ['kmhellgruen', '2 N'], 5: ['kmbraunrot', '5 N'], 10: ['kmgruen', '10 N'], 20: ['kmorange', '20 N'], 100: ['kmblau', '100 N'] };
export const KM = { null: -.045, weg: .08, stange: .128 };        // Nullstrich unter der Öse, Weg bei Vollausschlag, Kolben bis Haken
export const hakenBei = (N, F) => KM.null - KM.weg * Math.min(1.04, F / N) - KM.stange;
const kmskala = N => ({ map: () => leinwand(176, 1360, (g, b, h) => {
  g.fillStyle = '#fbfbf7'; g.fillRect(0, 0, b, h); const y = k => 40 + (h - 80) * k, teile = N === 1 || N === 10 || N === 100 ? 50 : 40; g.fillStyle = '#15181c';
  for (let i = 0; i <= teile; i++) { const lang = i % (teile / 10) === 0 ? 74 : i % 5 === 0 && teile === 50 ? 56 : 40; g.fillRect(b - lang, y(i / teile) - 2, lang, i % (teile / 10) ? 3 : 5); }
  for (let i = 0; i <= 10; i++) if (N !== 1 || i % 2 === 0) { const w = N * i / 10; schrift(g, String(+w.toFixed(1)).replace('.', ','), 48, y(i / 10), N === 100 ? 40 : 46, '#15181c', 700); } schrift(g, 'N', 48, y(.05), 40, '#15181c', 700);
}), roughness: .5 });
// Öse bei y = 0, hängt nach unten. nur: 'huelse' oder 'kolben' für bewegte Aufbauten
export function kraftmesser(s, N, F = 0, nur = '') {
  const [m] = KRAFTMESSER[N], y0 = KM.null - KM.weg * Math.min(1.04, F / N);
  if (nur !== 'kolben') { ring(s, 'metall', .0055, .0009, 0, -.006, 0); s.zyl(m, .0105, .016, 0, -.02, 0, { n: 28 }).zyl(m, .0105, .008, 0, -.139, 0, { n: 28 }).zyl('schwarz', .006, .004, 0, -.0125, 0, { n: 18 }); bild(s, 'kmskala' + N, .0132, .0136 * 6.3, 0, KM.null - KM.weg / 2, -.0025); bild(s, 'weiss', .0132, .0857, 0, KM.null - KM.weg / 2, -.0027, 0, PI); s.zyl('acryl', .0094, .112, 0, -.082, 0, { n: 28, offen: true }); }
  if (nur !== 'huelse') { s.zyl(m, .0082, .0035, 0, y0 - .00175, .0002, { n: 26 }).zyl(m, .0017, KM.stange - .012, .0001, y0 - (KM.stange - .012) / 2, .0022, { n: 12 }).zyl(m, .0042, .008, 0, y0 - KM.stange + .012, .0011, { n: 18 }); ring(s, 'metall', .004, .0009, 0, y0 - KM.stange + .004, .001, 0, 0, -2.2, 4.4); }
  return s;
}
export const kmfeder = (s, N, F) => { const l = 26, p = reihe(l * 6 + 1).map(i => { const a = i / 6 * 2 * PI, k = i / (l * 6), y0 = KM.null - KM.weg * F / N; return [.0052 * cos(a), -.028 + (y0 + .028) * k, .0052 * sin(a)]; }); s.rohr('metall', p, .0004, 4); };

// Kraftmesser mehrerer Messbereiche für bewegte Aufbauten. W: Werkbank (versuchsaufbau.js); stelle() hängt den Haken an
// einen Punkt der Ebene z, der Zug geht in Richtung dx, dy; zurück kommt das andere Ende
export function zugmesser(W, g, liste) {
  const G = new THREE.Group(), art = {}; g.add(G); for (const N of liste) { const H = new THREE.Group(); G.add(H); W.gruppe(s => kraftmesser(s, N, 0, 'huelse'), 0, 0, 0, H); art[N] = { H, kolben: W.gruppe(s => kraftmesser(s, N, 0, 'kolben'), 0, 0, 0, H), f: W.gruppe(s => lage(s, [0, .028, 0], [0, 0, 0], q => kmfeder(q, N, 0)), 0, -.028, 0, H) }; }
  return { G, stelle(N, F, [x, y], dx, dy, z = 0) { const k = Math.max(0, Math.min(1.04, F / N)), L = -hakenBei(N, F); for (const n of liste) art[n].H.visible = n === N; art[N].kolben.position.y = -KM.weg * k; art[N].f.scale.y = 1 + KM.weg * k / .017; G.position.set(x + dx * L, y + dy * L, z); G.rotation.z = Math.atan2(-dx, dy); return [x + dx * L, y + dy * L]; } };
}

// ---------------------------------------------------------------- Gewichte: Teller hängt mit der Öse bei y = 0
export const TELLERTIEF = .1; const SCHEIBE = { 1: ['alublank', .0085, .0016], 10: ['silberbronze', .0115, .0033], 50: ['klemmschwarz', .0165, .0075] }, FORM = {};
export function scheibe(s, g, y, w = 0) { const [m, r, h] = SCHEIBE[g]; s.dazu(m, FORM[g] ||= schlitz(r, h), 0, y, 0, 0, w, 0); return h; }
export function gewichtsteller(s, massen = []) { ring(s, 'metall', .0035, .0008, 0, -.0035, 0); s.zyl('metall', .0011, TELLERTIEF - .008, 0, -TELLERTIEF / 2 - .002, 0, { n: 8 }).zyl('metall', .0116, .0032, 0, -TELLERTIEF, 0, { n: 30 }); let y = -TELLERTIEF + .0017; massen.forEach((g, i) => { y += scheibe(s, g, y, i * 1.9) + .0001; }); return s; }

// ---------------------------------------------------------------- Rollen: Achse längs z, Mitte bei y = 0
export const ROLLE = { gross: .0325, klein: .02 };                 // Halbmesser im Rillengrund
export function scheibenrad(s, R, z = 0, dick = .008, m = 'rollengelb') { const r = R + .0035, h = dick / 2; drehteil(s, m, [[.0035, -h], [.0085, -h], [.0085, -h * .45], [R - .007, -h * .45], [R - .006, -h], [r, -h], [R, 0], [r, h], [R - .006, h], [R - .007, h * .45], [.0085, h * .45], [.0085, h], [.0035, h]], 0, 0, z, PI / 2, 0, 0, 52); for (const i of reihe(5)) { const a = i * 2 * PI / 5; s.zyl('schwarz', R * .13, dick * .47, cos(a) * R * .52, sin(a) * R * .52, z, { ...tief, n: 18 }); } }
export function rollenhalter(s, R, dick = .014, o = {}) { // Bügel um eine Rolle mit Haken oben und unten; Mitte der Rolle bei y = 0
  const h = o.h ?? R + .013, u = o.u ?? R + .013; for (const v of seiten) s.kasten('buegel', .009, h + u, .0014, 0, (h - u) / 2, v * dick / 2); for (const y of [h, -u]) s.kasten('buegel', .009, .0014, dick + .0014, 0, y, 0); s.zyl('chrom', .0032, dick + .008, 0, 0, 0, { ...tief, n: 16 });
  ring(s, 'metall', .0045, .001, 0, h + .0045, 0); ring(s, 'metall', .0045, .001, 0, -u - .0045, 0, 0, 0, 1.2, 4.6);
}
const feststiel = (s, R) => { scheibenrad(s, R, .009); s.zyl('chrom', .003, .02, 0, 0, .003, { ...tief, n: 16 }).kasten('buegel', .012, .012, .012, 0, 0, -.006).zyl('chrom', .005, .07, 0, -.04, -.006, { n: 20 }); };

// ---------------------------------------------------------------- Hebel: 42 cm lang, Marken 1–10 je Seite, 2 cm Abstand
export const HEBEL = { lang: .42, hoch: .02, dick: .005, marke: .02 };
export function hebel(s) { const { lang: L, hoch: H, dick: D, marke: M } = HEBEL; s.kasten('hebelgrau', L, H, D, 0, 0, 0); for (const v of seiten) bild(s, 'hebelskala', L, H, 0, 0, v * (D / 2 + .0002), 0, v < 0 ? PI : 0); for (const i of reihe(21)) s.zyl('metall', .0016, D + .012, (i - 10) * M, -.004, 0, { ...tief, n: 12 }); s.zyl('messing', .0055, D + .006, 0, .001, 0, { ...tief, n: 24 }); }
export const zeiger = s => s.kasten('rot', .0035, .12, .0014, 0, -.07, .005).dazu('rot', new THREE.ConeGeometry(.0035, .014, 4), 0, -.137, .005, PI, 0, 0);
export const zeigerskala = s => { s.kasten('weiss', .09, .05, .002, 0, 0, 0); bild(s, 'hebelnull', .088, .048, 0, 0, .0013); };

// ---------------------------------------------------------------- Schraubenfedern, Öse oben bei y = 0
export const FEDER = { 3: { l: .07, n: 60, r: .0078, d: .00035 }, 20: { l: .07, n: 42, r: .0078, d: .0005 } };
export function feder(s, D, dehnung = 0, y0 = 0) { const { l, n, r, d } = FEDER[D], L = l + dehnung - .018, p = reihe(n * 10 + 1).map(i => { const a = i / 10 * 2 * PI; return new THREE.Vector3(r * cos(a), y0 - .009 - L * i / (n * 10), r * sin(a)); }); s.dazu('metall', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), n * 10, d, 4)); ring(s, 'metall', .0042, d * 1.2, 0, y0 - .0045, 0); ring(s, 'metall', .0042, d * 1.2, 0, y0 - l - dehnung + .0045, 0); s.dazu(D === 3 ? 'gelb' : 'blau', new THREE.TorusGeometry(.0042, d * 2.4, 6, 24), 0, y0 - .0045, 0); }

// ---------------------------------------------------------------- Stativmaterial
const FUSSNAHT = .025, FUSSBLOCK = (() => { const f = new THREE.Shape(); [[-.035, -.0244], [.035, -.0244], [.035, -.006], [.02, .026], [-.02, .026], [-.035, -.006]].forEach((p, i) => f[i ? 'lineTo' : 'moveTo'](...p)); return new THREE.ExtrudeGeometry(f, { depth: .03, bevelEnabled: true, bevelSize: .0008, bevelThickness: .002, bevelSegments: 2 }).rotateX(-PI / 2).translate(0, .006, 0); })();
function fusshaelfte(s, w) { // Stange im Loch bei 0/0, die Naht zur zweiten Hälfte liegt bei z = FUSSNAHT, beide Schenkel zeigen nach -z
  s.dazu('kunstschwarz', FUSSBLOCK, 0, 0, 0).zyl('chrom', .0085, .003, 0, .0392, 0, { n: 26 }).zyl('schwarz', .0062, .0034, 0, .0395, 0, { n: 20 }); for (const v of seiten) for (const z of [-.013, .014]) s.kasten('schwarz', .011, .0012, .008, v * .0205, .0382, z);
  for (const v of seiten) { lage(s, [v * .024, 0, -.004], [0, v * w, 0], q => { q.kasten('kunstschwarz', .15, .022, .03, v * .082, .021, 0); for (const y of [.013, .021, .029]) q.kasten('klemmschwarz', .15, .0016, .0315, v * .082, y, 0); q.zyl('kunstschwarz', .019, .032, v * .158, .018, 0, { n: 26 }).zyl('schwarz', .013, .004, v * .158, .002, 0, { n: 20 }).zyl('schwarz', .009, .001, v * .158, .0342, 0, { n: 20 }); }); s.kasten('gelb', .008, .008, .018, v * .012, .031, -.034, .3).kasten('gelb', .014, .005, .006, v * .012, .034, -.044); }
}
export function stativfuss(s, w = .62, halb = false) { // variabler Fuß: zwei gleiche Hälften, an der Naht zusammengesteckt; einzeln so, wie sie im Schrank liegen
  fusshaelfte(s, w); if (!halb) { lage(s, [0, 0, 2 * FUSSNAHT], [0, PI, 0], q => fusshaelfte(q, w)); for (const v of seiten) s.zyl('chrom', .0035, .024, v * .029, .02, FUSSNAHT, { ...tief, n: 14 }); }
}
export const stange = (s, l, r = .005, m = 'chrom') => s.zyl(m, r, l, 0, r, 0, { ...quer, n: 22 });
export function doppelmuffe(s, x = 0, y = 0, z = 0) { // zwei gekreuzte Klemmen, Mitte der stehenden Stange bei x/z
  s.kasten('muffengrau', .026, .026, .03, x, y, z).kasten('muffengrau', .03, .026, .026, x, y, z + .018).zyl('metall', .003, .02, x + .02, y, z, { ...quer, n: 12 }).zyl('klemmschwarz', .0085, .01, x + .031, y, z, { ...quer, n: 8 }).zyl('metall', .003, .016, x, y + .019, z + .02, { n: 12 }).zyl('klemmschwarz', .0085, .01, x, y + .029, z + .02, { n: 8 });
}

// ---------------------------------------------------------------- Verzeichnis der einzeln entnehmbaren Teile
const M = (name, baue, mehr = {}) => { MODELLE[name] = { baue, schatten: [.3], ...mehr }; };
const liegend = (h, baue) => s => lage(s, [0, h, 0], [0, 0, PI / 2], baue);
M('m_start', s => s.kasten('alu', .034, .008, .03, 0, .02, 0).kasten('alu', .014, .01, .014, .004, .029, 0).zyl('alu', .0125, .046, .006, .044, 0, { ...quer, n: 32 }).zyl('alu', .016, .007, -.013, .044, 0, { ...quer, n: 32 }).zyl('alu', .008, .016, .034, .044, 0, { ...quer, n: 24 }).zyl('halterschwarz', .0045, .03, .05, .044, 0, { ...quer, n: 18 }).zyl('halterschwarz', .005, .02, -.024, .044, 0, { ...quer, n: 18 }).zyl('chrom', .0065, .004, -.034, .044, 0, { ...quer, n: 20 }).zyl('metall', .003, .018, 0, .01, 0, { n: 14 }).zyl('schwarz', .009, .009, 0, .0045, 0, { n: 20 }).zyl('metall', .0022, .006, -.013, .061, 0, { n: 10 }));
M('m_ausloeser', s => { s.rohr('metall', [[-.09, .004, .02], [-.05, .003, -.028], [.01, .003, -.02], [.04, .003, .022], [.085, .004, .012]], .0016, 6, 8).zyl('schwarz', .0048, .014, .092, .005, .011, { ...quer, n: 16 }).zyl('schwarz', .0085, .003, .101, .0085, .01, { ...quer, n: 20 }).zyl('chrom', .0026, .012, -.095, .004, .024, { ...quer, n: 14 }); });
M('m_gabel', s => { s.dazu('halterschwarz', GABEL, 0, 0, 0).zyl('ledaus', .0028, .003, -.02, .0795, 0, { n: 14 }); [['gelb', .055], ['weiss', .039], ['rot', .023]].forEach(([m, y]) => s.zyl(m, .0045, .01, -.043, y, 0, { ...quer, n: 18 })); s.kasten('schwarz', .003, .005, .006, 0, .0225, 0).kasten('schwarz', .003, .005, .006, .028, .0595, 0); bild(s, 'gabelname', .044, .012, .004, .07, .0116); });
M('m_blende', s => s.kasten('blende', .1, .05, .0012, 0, .031, 0).kasten('blende', .024, .006, .012, 0, .004, 0).zyl('metall', .0018, .01, 0, .003, 0, { n: 10 }));
M('m_gabelhalter', s => s.kasten('halterschwarz', .066, .008, .014, 0, .02, 0).kasten('halterschwarz', .014, .02, .014, -.026, .012, 0).zyl('klemmschwarz', .0075, .011, .024, .0055, 0, { n: 8 }).zyl('metall', .0028, .016, .024, .014, 0, { n: 12 }));
M('m_gewinde', s => { s.zyl('metall', .0019, .075, 0, .003, 0, { ...quer, n: 12 }); for (const i of reihe(24)) ring(s, 'metall', .002, .00025, -.033 + i * .0029, .003, 0, 0, PI / 2); });
M('m_ublock', s => s.dazu('halterschwarz', U_BLOCK, 0, 0, 0));
M('m_umlenk', s => { s.zyl('metall', .0009, .046, 0, .0145, 0, { ...tief, n: 8 }); ring(s, 'acryl', .0113, .0014, 0, .0145, 0); s.zyl('acryl', .0105, .0012, 0, .0145, 0, { ...tief, n: 30 }).zyl('schwarz', .002, .006, 0, .0145, 0, { ...tief, n: 14 }); for (const i of reihe(10)) s.kasten('blende', .0018, .006, .0016, sin(i * PI / 5) * .0078, .0145 + cos(i * PI / 5) * .0078, 0, 0, 0, -i * PI / 5); });
M('m_blauhalter', s => { for (const v of seiten) s.kasten('wagenblau', .014, .032, .012, v * .042, .017, 0).kasten('wagenblau', .02, .007, .012, v * .033, .034, 0, 0, 0, v * .5); s.kasten('wagenblau', .072, .009, .014, 0, .0055, 0).zyl('klemmschwarz', .006, .01, 0, .013, 0, { n: 12 }); });
M('m_endhalter', s => s.dazu('acryl', ENDE, 0, 0, 0).zyl('chrom', .004, .012, -.012, .0325, 0, { ...quer, n: 16 }).zyl('schwarz', .0065, .012, -.024, .0325, 0, { ...quer, n: 20 }));
export const stecker4 = (s, x, y, v = 1) => s.zyl('chrom', .002, .012, x + v * .006, y, 0, { ...quer, n: 14 }).zyl('chrom', .0042, .004, x, y, 0, { ...quer, n: 18 });
export function gummigabel(s, x = 0, y = .006, v = 1, band = true, aus = 0) { s.kasten('klemmschwarz', .006, .007, .062, x, y, 0); for (const w of seiten) s.kasten('klemmschwarz', .03, .007, .005, x + v * .015, y, w * .0285); stecker4(s, x - v * .004, y, -v); if (band) s.rohr('mtgummirot', [[x + v * .027, y, -.031], [x + v * (.027 - aus), y, 0], [x + v * .027, y, .031]], .0013, 6, 6); }
M('m_gummigabel', s => gummigabel(s));
M('m_gummi', s => s.rohr('mtgummirot', [[-.04, .0016, 0], [-.02, .0016, .009], [.012, .0016, .007], [.04, .0016, 0], [.016, .0016, -.006], [-.018, .0016, -.008], [-.04, .0016, 0]], .0013, 6, 8));
M('m_nadel', s => { stecker4(s, 0, .005, -1); s.dazu('metall', new THREE.ConeGeometry(.0016, .024, 14), .014, .005, 0, 0, 0, -PI / 2); });
M('m_platte', s => { stecker4(s, 0, .0125, -1); s.kasten('alublank', .002, .025, .025, .0035, .0125, 0); });
M('m_magnet', s => { stecker4(s, 0, .0055, -1); s.zyl('klemmschwarz', .0055, .011, .0075, .0055, 0, { ...quer, n: 22 }).zyl('metall', .0046, .0008, .0133, .0055, 0, { ...quer, n: 22 }); });
M('m_roehrchen', s => { stecker4(s, 0, .0055, -1); s.zyl('alublank', .0055, .016, .01, .0055, 0, { ...quer, n: 24 }).zyl('knete', .0046, .001, .0183, .0055, 0, { ...quer, n: 22 }); });
M('m_bolzen', s => s.zyl('chrom', .005, .062, .012, .0055, 0, { ...quer, n: 22 }).zyl('chrom', .0032, .03, -.034, .0055, 0, { ...quer, n: 18 }).zyl('chrom', .0055, .003, -.0205, .0055, 0, { ...quer, n: 22 }));
M('m_klotz400', s => { s.kasten('stahlklotz', .1, .0118, .046, 0, .0059, 0).dazu('klotzname', new THREE.PlaneGeometry(.046, .017).rotateX(-PI / 2), .02, .0121, .006); });
M('m_schlitz1', s => { scheibe(s, 1, 0); }); M('m_schlitz10', s => { scheibe(s, 10, 0); }); M('m_schlitz50', s => { scheibe(s, 50, 0); });
M('m_teller', liegend(.0118, s => lage(s, [0, .05, 0], [0, 0, 0], q => gewichtsteller(q))));
export const messwagen = (s, stifte = true) => { for (const v of seiten) s.dazu('wagenblau', KAPPE, v * .059, 0, 0, 0, PI / 2, 0).kasten('eloxiert', .108, .009, .026, 0, .0375, v * .032).kasten('eloxiert', .108, .009, .026, 0, .0125, v * .032).kasten('eloxiert', .108, .026, .018, 0, .025, v * .028); s.kasten('eloxiert', .108, .003, .06, 0, .034, 0).kasten('schwarz', .104, .008, .04, 0, .012, 0); for (const x of [-.038, .038]) for (const z of [-.03, .03]) s.zyl('schwarz', .008, .005, x, .008, z, { ...tief, n: 22 }); if (stifte) for (const v of seiten) stecker4(s, v * .068, .024, v); };
M('m_wagen', s => messwagen(s));
export const klotz400 = s => s.kasten('stahlklotz', .1, .0118, .046, 0, .0059, 0);
// Messwagen mit Antrieb, PHYWE 11061.00, Maße nach der Anleitung: Gehäuse 114 × 64 × 52 mm auf dem Fahrgestell, Räder auf drei Achsen, oben zwei
// Umschalter mit Pfeilen (beide gleich: er fährt dorthin) und der weiße Schieber für das Getriebe. teil: ohne 'raeder' und 'bedienung' für laborwagen.js
export const WG = { r: .0175, achse: .034, spur: .03, hoch: .09, schalter: [-.037, .0072], schieber: [.02, .042] };
export const wagenrad = s => { for (const v of seiten) s.zyl('schwarz', WG.r, .008, 0, 0, v * WG.spur, { ...tief, n: 36 }).zyl('hellgrau', .0125, .0086, 0, 0, v * WG.spur, { ...tief, n: 3 }).zyl('chrom', .0022, .0094, 0, 0, v * WG.spur, { ...tief, n: 12 }); };
export const wagenschalter = (s, x = 0, y = 0, z = 0) => s.kasten('klemmschwarz', .01, .003, .006, x, y + .0015, z).kasten('klemmschwarz', .004, .011, .0055, x - .0028, y + .0065, z, 0, 0, .25);
export const motorwagen = (s, teil = '') => {
  const y = .026; s.kasten('wagenblau', .114, .064, .052, 0, y + .032, 0).kasten('wagenblau', .1165, .004, .0545, 0, y + .002, 0).dazu('motorwagenoben', new THREE.PlaneGeometry(.112, .05).rotateX(-PI / 2), 0, y + .0643, 0).kasten('schwarz', .1, .008, .04, 0, y - .004, 0);
  for (const v of seiten) { s.kasten('klemmschwarz', .012, .018, .003, v * .0625, y + .012, .0095).kasten('klemmschwarz', .012, .018, .003, v * .0625, y + .012, -.0095).zyl('weiss', .0065, .016, v * .064, y + .012, 0, { ...tief, n: 20 }); for (const u of seiten) s.zyl('weiss', .0115, .004, 0, .0145, v * .0235, { ...tief, n: 28 }).zyl('metall', .002, .006, 0, .0145, v * .0235, { ...tief, n: 10 }); }
  if (!teil) { for (const v of seiten) { lage(s, [v * WG.achse, WG.r, 0], [0, 0, 0], wagenrad); wagenschalter(s, WG.schalter[0], y + .0645, v * WG.schalter[1]); } s.kasten('weiss', .008, .007, .013, .031, y + .068, 0); }
};
M('m_motorwagen', s => motorwagen(s));
M('m_lochstab', s => { stange(s, .1, .005); for (const v of seiten) s.zyl('schwarz', .0021, .0102, v * .042, .005, 0, { n: 12 }); });
M('m_kmhalter', s => s.zyl('chrom', .005, .05, -.03, .0105, 0, { ...quer, n: 20 }).kasten('klemmschwarz', .012, .02, .022, 0, .0105, 0).kasten('klemmschwarz', .024, .02, .004, .016, .0105, .009).kasten('klemmschwarz', .024, .02, .004, .016, .0105, -.009));
M('m_explosion', s => { s.zyl('alublank', .018, .034, -.002, .0225, 0, { ...quer, r2: .007, n: 34 }).zyl('acryl', .0225, .0014, .018, .0225, 0, { ...quer, n: 40 }).zyl('chrom', .002, .05, -.042, .0225, 0, { ...quer, n: 14 }).zyl('chrom', .002, .03, .034, .0225, 0, { ...quer, n: 14 }); s.rohr('schwarz', reihe(73).map(i => [.02 + i / 72 * .022, .0225 + .0062 * cos(i * PI / 6), .0062 * sin(i * PI / 6)]), .0007, 5); });
M('m_fang', s => { s.zyl('fanggrau', .032, .036, 0, .032, 0, { ...quer, n: 44 }).zyl('fanggrau', .025, .012, .024, .032, 0, { ...quer, n: 40 }); s.dazu('chrom', new THREE.TorusGeometry(.0235, .0018, 10, 48), .032, .032, 0, 0, PI / 2, 0).dazu('metall', new THREE.CylinderGeometry(.0225, .0225, .014, 40, 1, true), .027, .032, 0, 0, 0, PI / 2).zyl('schwarz', .0222, .001, .0205, .032, 0, { ...quer, n: 34 }).zyl('chrom', .0048, .09, 0, .0049, .062, { ...tief, n: 20 }).zyl('schwarz', .0021, .0098, 0, .0049, .094, { n: 12 }); }, { schatten: [.35] });
M('m_kugelausloeser', s => { s.kasten('klemmschwarz', .05, .012, .022, 0, .029, 0); for (const v of seiten) s.kasten('klemmschwarz', .01, .034, .022, v * .024, .018, 0); s.zyl('chrom', .0048, .06, 0, .065, 0, { n: 20 }).zyl('chrom', .0032, .02, .038, .012, 0, { ...quer, n: 16 }).zyl('chrom', .0062, .008, .05, .012, 0, { ...quer, n: 24 }).zyl('rot', .004, .006, -.012, .029, .0135, { ...tief, n: 18 }).zyl('schwarz', .004, .006, .012, .029, .0135, { ...tief, n: 18 }).zyl('metall', .0025, .01, -.016, .012, 0, { ...quer, n: 14 }); });
M('m_stahlkugel', (s, _, { r = .0095, m = 'chrom' }) => kugel(s, m, r, 0, r, 0, 36));
for (const N in KRAFTMESSER) M('m_kraft' + N, liegend(.0107, s => lage(s, [0, .088, 0], [0, PI / 2, 0], q => { kraftmesser(q, +N); kmfeder(q, +N, 0); })));
M('m_haken', s => { s.zyl('metall', .003, .02, -.01, .0042, 0, { ...quer, n: 14 }).kasten('metall', .003, .0084, .014, .0015, .0042, 0); ring(s, 'metall', .0075, .0014, .012, .0016, 0, PI / 2, 0, 0, 4.9); });
M('m_klemme', s => { s.kasten('alublank', .03, .012, .01, 0, .006, 0).kasten('alublank', .008, .026, .01, -.013, .018, 0).zyl('metall', .0022, .026, .006, .019, 0, { n: 12 }).zyl('klemmschwarz', .007, .006, .006, .033, 0, { n: 10 }); });
M('m_reiter', s => { s.kasten('klemmschwarz', .03, .024, .02, 0, .012, 0).kasten('schwarz', .004, .012, .0204, 0, .019, 0).zyl('chrom', .003, .012, .021, .012, 0, { ...quer, n: 14 }).zyl('klemmschwarz', .007, .006, .029, .012, 0, { ...quer, n: 10 }); });
M('m_stab', (s, _, { l = .25, r = .003, m = 'chrom' }) => stange(s, l, r, m));
M('m_nadelstab', s => { stange(s, .24, .0016, 'metall'); s.dazu('metall', new THREE.ConeGeometry(.0016, .014, 12), .127, .0016, 0, 0, 0, -PI / 2); });
M('m_schuelerwagen', s => { s.kasten('klemmschwarz', .11, .018, .054, 0, .02, 0).kasten('gelb', .112, .004, .056, 0, .031, 0).kasten('gelb', .006, .016, .056, .057, .022, 0).kasten('gelb', .006, .016, .056, -.057, .022, 0); for (const x of [-.036, .036]) for (const v of seiten) s.zyl('schwarz', .012, .006, x, .012, v * .031, { ...tief, n: 28 }).zyl('hellgrau', .004, .0064, x, .012, v * .031, { ...tief, n: 16 }); s.zyl('metall', .002, .034, 0, .049, 0, { n: 12 }); ring(s, 'metall', .004, .001, .064, .02, 0, PI / 2); }, { schatten: [.4] });
M('m_schnur', s => { for (const v of seiten) s.zyl('hellgrau', .021, .003, v * .0165, .021, 0, { ...quer, n: 32 }); s.zyl('schnurweiss', .0155, .03, 0, .021, 0, { ...quer, n: 30 }); for (const i of reihe(9)) ring(s, 'papier', .0156, .0006, -.013 + i * .0033, .021, 0, 0, PI / 2 + .08); s.rohr('schnurweiss', [[.012, .006, .01], [.03, .001, .03], [.05, .001, .022], [.066, .001, .036]], .0006, 5, 8); });
M('m_plattensatz', s => { reihe(5).forEach(i => s.kasten(i % 2 ? 'holzhell' : 'holzdunkel', .008, .06, .06, (i - 2) * .0085, .03, 0)); });
M('m_reibklotz', s => { s.kasten('holzhell', .08, .036, .042, 0, .021, 0).kasten('gummischwarz', .08, .003, .042, 0, .0015, 0); ring(s, 'metall', .0045, .001, .045, .02, 0, PI / 2); for (const x of [-.02, .02]) s.zyl('metall', .0022, .016, x, .046, 0, { n: 12 }); });
M('m_lot', s => { drehteil(s, 'messing', [[.0001, 0], [.002, .008], [.0075, .026], [.0078, .036], [.003, .041], [.0025, .046], [.0001, .046]], 0, .0079, 0, 0, 0, -PI / 2, 28); s.rohr('schnurweiss', [[.044, .008, 0], [.06, .001, .012], [.085, .001, -.01], [.05, .001, -.022], [.02, .001, -.018]], .0006, 5, 8); });
M('m_stoppuhr', s => { s.zyl('blau', .03, .014, 0, .007, 0, { n: 44 }).zyl('schwarz', .0255, .0008, 0, .0144, 0, { n: 40 }).kasten('lcdgrau', .032, .0006, .014, 0, .0151, .001); bild(s, 'stoppanzeige', .03, .0125, 0, .0155, .001, -PI / 2); for (const x of [-.014, 0, .014]) s.zyl('gelb', .0045, .006, x, .007, -.0305, { ...tief, n: 18 }); });
M('m_massband', (s, _, { farbe = 'gelb' }) => { s.kasten(farbe, .062, .028, .058, 0, .014, 0).zyl(farbe, .029, .03, -.002, .015, 0, { n: 40 }).zyl('schwarz', .017, .031, -.002, .0155, 0, { n: 32 }).kasten('schwarz', .012, .006, .02, .024, .03, 0).kasten('gelb', .034, .0005, .016, .048, .004, 0).kasten('metall', .002, .01, .018, .065, .004, 0); bild(s, 'massstreifen', .033, .014, .048, .0044, 0, -PI / 2); });
M('m_gelbclip', s => { s.kasten('gelb', .06, .003, .018, 0, .0125, 0).kasten('gelb', .06, .011, .002, 0, .0065, -.008); for (const i of reihe(9)) s.kasten('gelb', .002, .011, .015, -.028 + i * .007, .0065, .001); });
M('m_stielgross', s => lage(s, [0, .036, 0], [0, 0, PI / 2], q => feststiel(q, ROLLE.gross)));
M('m_stielklein', s => lage(s, [0, .0238, 0], [0, 0, PI / 2], q => feststiel(q, ROLLE.klein)));
M('m_losgross', s => lage(s, [0, .0095, 0], [-PI / 2, 0, 0], q => { scheibenrad(q, ROLLE.gross); rollenhalter(q, ROLLE.gross); }));
M('m_losklein', s => lage(s, [0, .0095, 0], [-PI / 2, 0, 0], q => { scheibenrad(q, ROLLE.klein); rollenhalter(q, ROLLE.klein); }));
M('m_doppelrolle', s => lage(s, [0, .0095, 0], [-PI / 2, 0, PI / 2], q => { doppelrolle(q); doppelhalter(q); }));
// Zwei Rollen übereinander in einem Bügel: oben die große (Mitte y = 0), darunter die kleine
export const DOPPEL = { ab: .06 };
export const doppelrolle = s => { scheibenrad(s, ROLLE.gross); lage(s, [0, -DOPPEL.ab, 0], [0, 0, 0], q => scheibenrad(q, ROLLE.klein)); };
export const doppelhalter = s => { rollenhalter(s, ROLLE.gross, .014, { u: DOPPEL.ab + ROLLE.klein + .012 }); s.zyl('chrom', .0032, .022, 0, -DOPPEL.ab, 0, { ...tief, n: 16 }); };
M('m_waagschale', s => { drehteil(s, 'alublank', [[.0001, .0012], [.03, .0012], [.0325, .006], [.0335, .006], [.031, 0], [.0001, 0]], 0, 0, 0, 0, 0, 0, 48); s.rohr('metall', [[-.0325, .005, 0], [-.033, .06, 0], [0, .09, 0], [.033, .06, 0], [.0325, .005, 0]], .0009, 6, false); });
M('m_waegesatz', s => { s.kasten('waageblau', .13, .03, .056, 0, .015, 0); let x = -.05; for (const [r, h] of [[.0125, .034], [.0095, .028], [.0095, .028], [.007, .022], [.0055, .017], [.0045, .013]]) { s.zyl('schwarz', r + .001, .0006, x, .0302, 0, { n: 26 }).zyl('messing', r, h * .55, x, .03 + h * .27, 0, { n: 30 }).zyl('messing', r * .35, h * .16, x, .03 + h * .62, 0, { n: 16 }).zyl('messing', r * .55, h * .16, x, .03 + h * .75, 0, { n: 22 }); x += r * 2 + .0035; } });
M('m_hebel', s => lage(s, [0, .0085, 0], [-PI / 2, 0, 0], hebel), { laengs: true });
M('m_hebelskala', s => lage(s, [0, .0012, 0], [-PI / 2, 0, 0], q => { zeigerskala(q); lage(q, [.03, .07, 0], [0, 0, .3], zeiger); }));
for (const D in FEDER) M('m_feder' + D, liegend(.0084, s => lage(s, [0, .035, 0], [0, 0, 0], q => feder(q, +D))));
M('m_fuss', s => stativfuss(s, .62, true), { schatten: [.45] });
M('m_muffe', s => lage(s, [0, .0132, 0], [0, 0, 0], q => doppelmuffe(q)));
M('m_holzkugel', (s, _, { r = .035, m = 'mtstyropor' }) => { kugel(s, m, r, 0, r, 0, 44); ring(s, 'metall', .004, .0008, 0, r * 2 + .003, 0); }, { schatten: [.45] });
M('m_golfball', s => { kugel(s, 'golfball', .0213, 0, .0213, 0, 40); });
M('m_netz5', s => { s.kasten('kunstschwarz', .1, .032, .048, 0, .016, 0).kasten('weiss', .06, .0004, .03, 0, .0322, 0).rohr('schwarz', [[.05, .014, 0], [.075, .01, .01], [.09, .003, .04], [.05, .003, .06], [0, .003, .05], [-.03, .003, .062], [-.055, .004, .058]], .0019, 6, 8).zyl('schwarz', .005, .024, -.066, .005, .058, { ...quer, n: 18 }).kasten('schwarz', .004, .02, .024, -.052, .016, 0); });
M('m_netzkabel', s => { s.rohr('schwarz', reihe(52).map(i => { const a = i * .5, r = .055 + .006 * sin(i * 1.7); return [r * cos(a), .004 + (i % 13) * .0011 + i * .0002, r * sin(a)]; }), .0034, 8, 4).zyl('schwarz', .017, .03, .05, .017, .045, { ...quer, n: 26 }).zyl('chrom', .0024, .019, .074, .017, .0545, { ...quer, n: 12 }).zyl('chrom', .0024, .019, .074, .017, .0355, { ...quer, n: 12 }).kasten('schwarz', .034, .018, .026, -.05, .01, .042); });

// ---------------------------------------------------------------- Oberflächen
const vollton = (b, h, m) => ({ map: () => leinwand(b, h, m), roughness: .5 });
neueMaterialien({
  motorwagenoben: { map: () => leinwand(896, 400, (g, b, h) => { // Oberseite, Fahrtrichtung waagerecht
    g.fillStyle = '#3b43a8'; g.fillRect(0, 0, b, h); const X = x => (x / .112 + .5) * b, Y = z => (z / .05 + .5) * h; g.fillStyle = '#f4f6f8';
    for (const v of seiten) { const x = X(-.037), y = Y(v * .0152); g.beginPath(); g.moveTo(x - v * 62, y); g.lineTo(x - v * 14, y - 30); g.lineTo(x - v * 14, y - 11); g.lineTo(x + v * 40, y - 11); g.lineTo(x + v * 40, y + 11); g.lineTo(x - v * 14, y + 11); g.lineTo(x - v * 14, y + 30); g.fill(); }
    g.beginPath(); g.moveTo(X(.018), Y(.0165)); g.lineTo(X(.046), Y(.0165)); g.lineTo(X(.046), Y(.0095)); g.fill(); g.fillStyle = '#14171c'; g.fillRect(X(.018), Y(-.0035), X(.046) - X(.018), 42); // Keil am Schieber: klein ist langsam
    g.save(); g.translate(X(-.004), h / 2); g.rotate(-PI / 2); schrift(g, 'PHYWE', 0, 26, 62, '#f4f6f8', 900); schrift(g, '11061.00', 0, -28, 32, '#f4f6f8', 600); g.restore();
  }), roughness: .42 },
  kmrot: { color: '#d1332b', roughness: .35 }, kmhellgruen: { color: '#9ccb3b', roughness: .35 }, kmbraunrot: { color: '#8f3322', roughness: .35 }, kmgruen: { color: '#1f8a46', roughness: .35 }, kmorange: { color: '#e8801f', roughness: .35 }, kmblau: { color: '#2257b5', roughness: .35 },
  ...Object.fromEntries(Object.keys(KRAFTMESSER).map(N => ['kmskala' + N, kmskala(+N)])),
  silberbronze: { color: '#b9b3a2', roughness: .38, metalness: .75 }, rollenhell: { color: '#d9dcdd', roughness: .35 }, rollengelb: { color: '#f2c01c', roughness: .38 }, buegel: { color: '#8d9397', roughness: .32, metalness: .8 }, hebelgrau: { color: '#cfd2d1', roughness: .4 }, muffengrau: { color: '#6d7377', roughness: .45, metalness: .55 },
  kunstschwarz: { color: '#25272b', roughness: .55 }, fanggrau: { color: '#a9b0b0', roughness: .5 }, mtgummirot: { color: '#c65a41', roughness: .7 }, knete: { color: '#c9b48a', roughness: .85 }, waageblau: { color: '#2f63b4', roughness: .5 }, holzhell: { color: '#cda873', roughness: .7 }, holzdunkel: { color: '#8b5d35', roughness: .7 }, gummischwarz: { color: '#1b1b1c', roughness: .95 }, schnurweiss: { color: '#ece9df', roughness: .9 },
  mtstyropor: { color: '#b9bcc1', roughness: .55, metalness: .35 }, golfball: { color: '#f1f1ec', roughness: .35 }, lcdgrau: { color: '#a9b3a2', roughness: .3 },
  gabelname: vollton(352, 96, (g, b, h) => { g.fillStyle = '#202226'; g.fillRect(0, 0, b, h); schrift(g, 'Gabellichtschranke', b / 2, 34, 34, '#d6d8da', 600); schrift(g, '11207.20', b / 2, 72, 28, '#d6d8da', 500); }),
  stoppanzeige: vollton(480, 200, (g, b, h) => { g.fillStyle = '#a9b3a2'; g.fillRect(0, 0, b, h); schrift(g, '0:00.00', b / 2, h / 2 + 6, 118, '#1c211c', 700); }),
  massstreifen: vollton(330, 140, (g, b, h) => { g.fillStyle = '#f4d21f'; g.fillRect(0, 0, b, h); g.fillStyle = '#16181b'; for (let i = 0; i < 33; i++) g.fillRect(i * 10, 0, 2, i % 10 ? i % 5 ? 30 : 44 : 60); for (const i of [1, 2, 3]) schrift(g, i, i * 100 - 14, 96, 54, '#16181b', 800); }),
  hebelskala: vollton(2520, 120, (g, b, h) => { g.fillStyle = '#e9ebe9'; g.fillRect(0, 0, b, h); for (let i = 0; i < 21; i++) { const x = b / 2 + (i - 10) * 120, n = Math.abs(i - 10); g.fillStyle = '#17191c'; g.fillRect(x - 2.5, 0, 5, n ? 26 : 52); if (n) schrift(g, n, x + 28, 28, 42, i < 10 ? '#b02020' : '#17191c', 800); } g.fillStyle = '#17191c'; for (let i = 0; i < 41; i++) g.fillRect(b / 2 + (i - 20) * 60 - 1, 0, 2, 14); }),
  hebelnull: vollton(352, 192, (g, b, h) => { g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, b, h); g.strokeStyle = '#17191c'; for (let i = -6; i <= 6; i++) { const a = i * .055; g.lineWidth = i ? 3 : 7; strich(g, b / 2 + sin(a) * 420, 500 - cos(a) * 420, b / 2 + sin(a) * (i % 2 ? 450 : 470), 500 - cos(a) * (i % 2 ? 450 : 470)); } schrift(g, '0', b / 2, 128, 46, '#17191c', 800); }),
});
