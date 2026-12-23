// Geräte, die beim Herausnehmen als richtiges 3D-Modell erscheinen (statt als
// beklebter Körper aus dem Schrankfoto). Maße nach Fotos und Geräteunterlagen.
// Vorderseite zeigt nach +z, Unterkante liegt auf y = 0, Mitte bei x = z = 0.
// stufen: Beschriftung des Knopfes, der in diese Stufe führt (Taste T); schatten: Stärke je Stufe.
import * as THREE from 'three';
import { mat, leinwand, neueMaterialien } from './material.js';
import { Sammler } from './bau.js';
import { NACHBAUTEN } from './nachbau.js';

const PI = Math.PI, GRAD = PI / 180;
const schrift = (g, t, x, y, px, f = '#fff', dick = 600, wo = 'center') => { g.fillStyle = f; g.font = `${dick} ${px}px system-ui, Arial, sans-serif`; g.textAlign = wo; g.textBaseline = 'middle'; g.fillText(t, x, y); };
// uv = Lage von oben gesehen, damit eine Zeichnung über viele Einzelteile passt
function vonOben(geo, B, T, x = 0, z = 0) { const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + x) / B + .5, .5 - (p.getZ(i) + z) / T); return g; }
function abgerundet(b, h, r) { const s = new THREE.Shape(), x = b / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, PI / 2, PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, 1.5 * PI); return s; }
const ziehe = (form, tief, fase = 0, n = 6) => new THREE.ExtrudeGeometry(form, { depth: tief - 2 * fase, bevelEnabled: fase > 0, bevelSize: fase, bevelThickness: fase, bevelSegments: 2, curveSegments: n }).translate(0, 0, -tief / 2 + fase);

// ---------------------------------------------------------------- Rollenfahrbahn PHYWE 11305.00
// Aluminium-U-Profil 104 × 47 mm, 1,5 m lang, Dreipunktauflage mit Stellschrauben, Maßband in einer Nut
const LANG = 1.5, FUSS = .04;
function bandmass(g, b, h) {
  g.fillStyle = '#f6f6f2'; g.fillRect(0, 0, b, h); g.fillStyle = '#111'; const mm = b / 1460;
  for (let i = 0; i <= 1460; i += 5) { const x = i * mm, l = i % 100 === 0 ? .5 : i % 10 === 0 ? .34 : .2; g.fillRect(x - .8, 0, 1.7, h * l); g.fillRect(x - .8, h * (1 - l * .5), 1.7, h); }
  for (let i = 1; i < 146; i++) schrift(g, i, i * 10 * mm + (i % 10 ? 0 : 1), h * .62, i % 10 ? 12 : 16, i % 10 ? '#222' : '#c01818', i % 10 ? 500 : 800);
}
// links, rechts: Lage der Füße (richtet sich nach dem Tisch); hub: so weit ist die linke Stellschraube herausgedreht
function fahrbahn(s, stufe, { links = -.56, rechts = .66, hub = 0 } = {}) {
  const w = [0, 5, 10, 20][stufe] * GRAD + Math.asin(hub / (rechts - links)), vor = rechts, hinten = links, M = s.basis;
  const lege = () => { s.basis = new THREE.Matrix4().makeTranslation(vor, 0, 0).multiply(new THREE.Matrix4().makeRotationZ(-w)).multiply(new THREE.Matrix4().makeTranslation(-vor, 0, 0)); };
  lege();
  // Profil im Querschnitt (Breite, Höhe) in mm, unten offen
  const q = [[-52, 0], [-52, 19], [-49, 19], [-49, 25], [-52, 25], [-52, 45], [-50, 47], [-45, 47], [-45, 45.2], [-43, 45.2], [-43, 47], [-22, 47], [-22, 45.4], [-20, 45.4], [-20, 47], [20, 47], [20, 45.4], [22, 45.4], [22, 47], [31, 47], [31, 46.2], [43, 46.2], [43, 47], [50, 47], [52, 45], [52, 25], [49, 25], [49, 19], [52, 19], [52, 0], [48, 0], [48, 42.5], [-48, 42.5], [-48, 0]];
  const form = new THREE.Shape(q.map(([a, b]) => new THREE.Vector2(a / 1000, b / 1000))), L = LANG - .024;
  s.dazu('eloxiert', new THREE.ExtrudeGeometry(form, { depth: L, bevelEnabled: false }).translate(0, 0, -L / 2), 0, FUSS, 0, 0, -PI / 2, 0); // Breite liegt danach entlang z
  s.dazu('bandmass', new THREE.PlaneGeometry(1.46, .0115), 0, FUSS + .0466, .037, -PI / 2, 0, 0);
  s.dazu('fahrbahnschild', new THREE.PlaneGeometry(.12, .016), .5, FUSS + .036, .0523);
  for (const v of [-1, 1]) { // Abschlusskappen mit Rändelschraube
    s.dazu('kappe', ziehe(abgerundet(.106, .049, .005), .013, .0015), v * (LANG / 2 - .006), FUSS + .0238, 0, 0, PI / 2, 0);
    s.zyl('metall', .0075, .012, v * (LANG / 2 + .005), FUSS + .026, 0, { rz: PI / 2, n: 18 }).zyl('schwarz', .0045, .0125, v * (LANG / 2 + .0052), FUSS + .026, 0, { rz: PI / 2, n: 12 });
  }
  const schraube = (x, z) => s.zyl('metall', .003, .034, x, .024, z, { n: 10 }).zyl('schwarz', .0095, .011, x, .0055, z, { n: 20, r2: .0085 }).zyl('schwarz', .008, .007, x, .043, z, { n: 20 });
  // Zweipunktfuß (Querträger ragt seitlich heraus) und Einpunktfuß
  s.dazu('kappe', ziehe(abgerundet(.2, .012, .004), .026, .0015), vor, .032, 0, 0, PI / 2, 0); for (const z of [-.088, .088]) schraube(vor, z);
  s.kasten('kappe', .032, .006, .1, hinten, .036, 0); if (!stufe) { schraube(hinten, 0); if (hub) s.zyl('metall', .003, hub + .006, hinten, -hub / 2 + .002, 0, { n: 10 }).zyl('schwarz', .0095, .004, hinten, .002 - hub, 0, { n: 20 }); }
  if (stufe) { // Schräg: hinteres Ende liegt auf einer Stativstange mit Muffe
    s.basis = M; const l = vor - Math.max(-.5, links + .02), x = vor - l * Math.cos(w) + FUSS * Math.sin(w), y = l * Math.sin(w) + FUSS * Math.cos(w) - .006, hoch = y + .09;
    for (const v of [-1, 1]) s.dazu('geraet', ziehe(abgerundet(.17, .016, .006), .024, .002), x + .035, .012, v * .075, 0, -v * .5, 0).zyl('schwarz', .008, .008, x + .105, .004, v * .115, { n: 14 }).zyl('schwarz', .008, .008, x - .04, .004, v * .035, { n: 14 });
    s.kasten('geraet', .03, .024, .19, x - .01, .014, 0).zyl('chrom', .006, hoch, x, hoch / 2 + .02, .085, { n: 16 }).zyl('chrom', .006, .24, x, y - .003, -.01, { rx: PI / 2, n: 16 });
    s.kasten('geraet', .026, .034, .026, x, y - .003, .085).zyl('schwarz', .008, .022, x + .024, y + .006, .085, { rz: PI / 2, n: 12 }).zyl('schwarz', .008, .022, x, y - .012, .112, { rx: PI / 2, n: 12 });
  }
}

// ---------------------------------------------------------------- Gravitations-Drehwaage nach Cavendish (LEYBOLD)
function drehwaage(s, stufe) {
  const Y = .235, R = .076;
  // V-Stativfuß mit Stellschrauben, davor die Muffe
  for (const v of [-1, 1]) s.dazu('geraet', ziehe(abgerundet(.25, .022, .008), .026, .003), v * .052, .026, .015, 0, -v * 1.12, 0).zyl('schwarz', .014, .02, v * .102, .01, .122, { n: 20 }).zyl('schwarz', .012, .012, v * .102, .046, .122, { n: 20 });
  s.kasten('geraet', .05, .03, .045, 0, .03, -.085).zyl('schwarz', .012, .018, 0, .009, -.085, { n: 18 }).zyl('chrom', .0065, .1, 0, .085, -.07, { n: 16 }).kasten('geraet', .05, .028, .03, 0, .1, -.05).zyl('schwarz', .008, .03, -.035, .1, -.05, { rz: PI / 2, n: 12 });
  s.zyl('chrom', .0065, .1, 0, .115, 0, { n: 16 }).kasten('geraet', .028, .03, .075, 0, .1, -.02).zyl('schwarz', .008, .026, .026, .1, .006, { rz: PI / 2, n: 12 });
  // Gehäuse: runde Dose mit Glasfenster, Schrauben, Schlitz für das Gehänge
  s.zyl('hellgrau', .013, .03, 0, Y - R - .012, 0, { n: 20 }).zyl('weiss', R, .03, 0, Y, 0, { rx: PI / 2, n: 64 }).zyl('hellgrau', R + .002, .004, 0, Y, .0135, { rx: PI / 2, n: 64 }).zyl('hellgrau', R + .002, .004, 0, Y, -.0135, { rx: PI / 2, n: 64 });
  for (const v of [0, 1]) s.dazu('drehwaage', new THREE.CircleGeometry(R - .001, 64), 0, Y, v ? -.0157 : .0157, 0, v * PI, 0);
  for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; s.zyl('chrom', .004, .036, Math.cos(a) * (R + .001), Y + Math.sin(a) * (R + .001), 0, { rx: PI / 2, n: 14 }); }
  // Trägerrohr mit Torsionskopf
  s.zyl('hellgrau', .0115, .024, 0, Y + R + .01, 0, { n: 20 }).zyl('hellgrau', .0085, .32, 0, Y + R + .175, 0, { n: 20 }).zyl('weiss', .013, .012, 0, Y + R + .338, 0, { n: 28 }).zyl('messing', .0045, .024, 0, Y + R + .355, 0, { n: 14 }).zyl('messing', .006, .006, 0, Y + R + .366, 0, { n: 14 }).zyl('schwarz', .005, .014, -.016, Y + R + .325, 0, { rz: PI / 2, n: 12 });
  // Schwenkarm für die großen Bleikugeln
  const a = stufe === 2 ? -.42 : .42, c = Math.cos(a), si = Math.sin(a), y0 = Y - R - .03; s.zyl('hellgrau', .017, .01, 0, y0, 0, { n: 24 }).kasten('hellgrau', .2, .007, .02, 0, y0 - .002, 0, 0, a, 0);
  for (const v of [-1, 1]) { const x = v * .1 * c, z = -v * .1 * si; s.zyl('hellgrau', .021, .006, x, y0 + .001, z, { n: 24, r2: .024 }); s.zyl('hellgrau', .005, .046 - .012, x, y0 + .018, z, { n: 12 }); s.dazu('hellgrau', new THREE.TorusGeometry(.017, .003, 8, 24), x, y0 + .036, z, PI / 2, 0, 0); if (stufe) s.dazu('blei', new THREE.SphereGeometry(.032, 28, 20), x, y0 + .062, z); }
}
function skalaDrehwaage(g, b) {
  const m = b / 2, e = b / .15; g.fillStyle = '#eceded'; g.fillRect(0, 0, b, b); g.fillStyle = '#3c4146';
  const rund = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  rund(m - .008 * e, m - .062 * e, .016 * e, .085 * e, .008 * e); g.fillStyle = '#777d82'; rund(m - .055 * e, m - .0035 * e, .11 * e, .007 * e, .003 * e);
  for (const v of [-1, 1]) { g.fillStyle = '#aeb3b6'; g.beginPath(); g.arc(m + v * .05 * e, m, .0135 * e, 0, 7); g.fill(); g.fillStyle = '#23272a'; g.beginPath(); g.arc(m + v * .05 * e, m, .0098 * e, 0, 7); g.fill(); const k = g.createRadialGradient(m + v * .05 * e - 6, m - 7, 1, m + v * .05 * e, m, .0075 * e); k.addColorStop(0, '#b9bdc0'); k.addColorStop(1, '#4a4e52'); g.fillStyle = k; g.beginPath(); g.arc(m + v * .05 * e, m, .0075 * e, 0, 7); g.fill(); }
  g.fillStyle = '#111'; g.fillRect(m - .0045 * e, m - .014 * e, .009 * e, .02 * e); g.fillStyle = '#9fb6c4'; g.fillRect(m - .003 * e, m - .01 * e, .006 * e, .008 * e); g.strokeStyle = '#c9a24a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(m, m - .06 * e); g.lineTo(m, m - .014 * e); g.stroke();
  schrift(g, 'LEYBOLD', m, m + .05 * e, .012 * e, '#22262a', 500);
}

// ---------------------------------------------------------------- Fadenstrahlrohr und Helmholtz-Spulen (PHYWE 06959.00 / 06960.00)
// Nach den Fotos: flache Kupferwicklung in schwarzen Haltern, graue Querstangen, auf denen die Sockel der Röhre liegen
export const HELMHOLTZ = { R: .2, d: .1, y: .245 }, ROHR = { r: .085, x: -.053, marken: [.04, .06, .08, .1] }; // R: Radius und Abstand der Spulen; x: Austritt des Strahls, marken: Durchmesser der Kreisbahn, m
export function helmholtz(s, Y) {
  const { R, d } = HELMHOLTZ, b = .014, h = .009, fuss = new THREE.ExtrudeGeometry(new THREE.Shape([[-.07, 0], [.07, 0], [.046, .05], [-.046, .05]].map(p => new THREE.Vector2(...p))), { depth: .072, bevelEnabled: true, bevelSize: .002, bevelThickness: .002, bevelSegments: 2 }).translate(0, .001, -.036);
  for (const v of [-1, 1]) {
    const z = v * d; for (const [r, a, q, c] of [[R + h, -b, R + h, b], [R - h, b, R - h, -b], [R - h, -b, R + h, -b], [R + h, b, R - h, b]]) s.dazu('spulendraht', new THREE.LatheGeometry([new THREE.Vector2(r, a), new THREE.Vector2(q, c)], 96), 0, Y, z, PI / 2);
    for (const [a, l] of [[90, .078], [194, .05], [-14, .05]]) s.kasten('klemmschwarz', l, .032, .043, Math.cos(a * GRAD) * (R + .002), Y + Math.sin(a * GRAD) * (R + .002), z, 0, 0, a * GRAD + PI / 2);
    s.dazu('klemmschwarz', fuss, 0, 0, z); for (const u of [-1, 1]) s.zyl('schwarz', .0052, .008, u * .012, .016, z + v * .04, { rx: PI / 2, n: 18 }).zyl('schwarz', .008, .012, u * .212, Y - .064, z - v * .034, { rz: PI / 2, n: 10 });
  }
  for (const v of [-1, 1]) s.kasten('hammer', .02, .022, 2 * d - .04, v * .19, Y - .05, 0).kasten('klemmschwarz', .022, .014, .034, v * .19, Y - .033, 0); s.kasten('hammer', .024, .02, 2 * d - .05, 0, .03, 0);
}
// Glaskolben zwischen zwei Sockeln; links die Elektronenkanone, im Kolben die Leiter mit den Messmarken
export function fadenrohr(s, Y) {
  const { r, x, marken } = ROHR; s.dazu('roehre', new THREE.SphereGeometry(r, 56, 36), 0, Y, 0);
  for (const v of [-1, 1]) s.zyl('roehre', .021, .03, v * (r + .004), Y, 0, { rz: PI / 2, n: 28, offen: true }).zyl('halter', .0265, .105, v * (r + .06), Y, 0, { rz: PI / 2, n: 36 }).zyl('halter', .033, .036, v * (r + .128), Y, 0, { rz: PI / 2, n: 36 }).zyl('schwarz', .026, .002, v * (r + .1465), Y, 0, { rz: PI / 2, n: 28 }).zyl('klemmschwarz', .023, .006, v * (r + .005), Y, 0, { rz: PI / 2, n: 28 });
  for (let i = 0; i < 5; i++) s.zyl('messing', .002, .006, -(r + .148), Y + Math.sin(i * 1.257) * .014, Math.cos(i * 1.257) * .014, { rz: PI / 2, n: 8 });
  for (const [z, l] of [[.006, .03], [-.006, .03], [.002, .024]]) s.zyl('metall', .0008, l, x - .004 - l / 2, Y - .015, z, { rz: PI / 2, n: 6 }); s.zyl('dunkelblech', .0075, .015, x, Y - .013, 0, { n: 24 }).zyl('chrom', .0082, .0016, x, Y - .0048, 0, { r2: .0045, n: 24 }).zyl('chrom', .0045, .004, x, Y - .002, 0, { r2: .002, n: 18 });
  const von = x + .012; for (const z of [-.004, .004]) s.zyl('metall', .0007, r - .004 - von, (r - .004 + von) / 2, Y, z, { rz: PI / 2, n: 6 }); for (const m of marken) s.zyl('metall', .0009, .009, x + m, Y, 0, { rx: PI / 2, n: 6 });
}
function fadenstrahl(s, stufe) {
  const auf = stufe > 0, Y = auf ? HELMHOLTZ.y : .135; if (auf) helmholtz(s, Y);
  else s.kasten('styropor', .28, .04, .13, 0, .05, 0).kasten('styropor', .025, .032, .13, -.115, .016, 0).kasten('styropor', .025, .032, .13, .115, .016, 0).kasten('styropor', .1, .03, .13, -.09, .083, 0).kasten('styropor', .1, .03, .13, .09, .083, 0);
  fadenrohr(s, Y); if (stufe === 2) { const R = .04; for (const [m, k] of [['strahl', .0011], ['strahlhof', .0042]]) s.dazu(m, new THREE.TorusGeometry(R, k, 8, 96, 1.96 * PI), ROHR.x + R, Y, 0, 0, 0, PI + .1); }
}

// ---------------------------------------------------------------- Millikan-Gerät PHYWE 09071.00
function millikan(s) {
  for (const w of [0, 120, 240]) { const a = w * GRAD, x = Math.sin(a), z = Math.cos(a); s.dazu('schwarz', ziehe(abgerundet(.125, .024, .008), .03, .004), x * .06, .028, z * .06, 0, a + PI / 2, 0).zyl('schwarz', .017, .018, x * .118, .012, z * .118, { n: 22, r2: .013 }); }
  s.zyl('schwarz', .024, .04, 0, .036, 0, { n: 28 }).zyl('schwarz', .008, .2, 0, .145, 0, { n: 20 }).zyl('schwarz', .005, .03, .022, .05, .012, { rz: PI / 2, n: 12 });
  s.kasten('schwarz', .06, .012, .19, .045, .25, -.02).kasten('schwarz', .1, .012, .07, .075, .25, -.06).kasten('schwarz', .034, .05, .03, 0, .235, .045);
  // Mikroskop: weißer Kopf mit schrägem Okular, Trieb mit zwei schwarzen Knöpfen
  s.kasten('weiss', .034, .02, .03, 0, .271, .05).zyl('metall', .0045, .09, 0, .27, .05, { rz: PI / 2, n: 14 }); for (const v of [-1, 1]) s.zyl('schwarz', .019, .014, v * .044, .27, .05, { rz: PI / 2, n: 26 });
  s.kasten('weiss', .03, .075, .022, 0, .31, .046, -.12).dazu('weiss', new THREE.SphereGeometry(.031, 28, 20), 0, .355, .045).kasten('weiss', .046, .052, .046, 0, .372, .056, .62).zyl('schwarz', .0135, .095, 0, .408, .108, { rx: .98, n: 26 }).zyl('schwarz', .017, .024, 0, .435, .148, { rx: .98, n: 26 }).zyl('glas', .011, .002, 0, .4417, .1583, { rx: .98, n: 22 }).zyl('schwarz', .013, .05, 0, .335, .005, { rx: PI / 2, n: 22 });
  // Kondensatorkammer mit Vorkammer, Lampengehäuse, Zerstäuber
  const x = .045, z = -.045; s.zyl('metall', .028, .012, x, .262, z, { n: 40 }).zyl('schwarz', .025, .02, x, .278, z, { n: 40 }).zyl('glas', .024, .012, x, .294, z, { n: 40 }); for (let i = 0; i < 4; i++) s.zyl('alu', i % 2 ? .024 : .0275, .011, x, .306 + i * .0105, z, { n: 40 }); s.zyl('schwarz', .012, .01, x, .35, z, { n: 24 });
  s.kasten('schwarz', .07, .085, .06, .118, .302, z - .012).kasten('anthrazit', .074, .004, .064, .118, .346, z - .012); for (const k of [-1, 1]) s.zyl(k < 0 ? 'rot' : 'blau', .005, .006, .118 + k * .012, .29, z - .045, { rx: PI / 2, n: 12 });
  s.zyl('messing', .004, .03, x + .012, .322, z + .034, { rx: PI / 2, n: 12 }).zyl('glas', .009, .034, x + .012, .335, z + .052, { n: 18 }); s.rohr('orange', [[x + .012, .318, z + .055], [x + .014, .27, z + .068], [x + .008, .2, z + .075], [x + .012, .165, z + .078]], .0045, 10); s.dazu('orange', new THREE.SphereGeometry(.024, 24, 18).scale(1, 1.45, 1), x + .012, .13, z + .079); s.zyl('metall', .004, .012, x + .012, .092, z + .079, { n: 12 });
}

// ---------------------------------------------------------------- Elektronikkoffer PHYWE „Elektrik-Elektronik“
// Bestückung nach dem Bestückungsplan: oberer Einsatz und unteres Fach mit 6 × 6 Bausteinen
const KB = .51, KT = .36, PX = 3200, RM = .0246, TEIL = .0525;
const UNTEN = [['anschluss', 'anschluss', 'gerade', 'gerade', 'gerade', 'gerade'], ['anschluss', 'anschluss', 'tstueck', 'tstueck', 'tstueck', 'tstueck'], ['bruecke', 'diode:Si', 'ecke', 'ecke', 'ecke', 'ecke'], ['npn', 'zdiode', 'buchse', 'buchse', 'buchse2', 'buchse2'], ['kond:47 nF', 'kond:47 µF', 'kond:100 µF', 'kond:470 µF', 'wid:100 Ω', 'ldr'], ['wid:50 Ω', 'wid:100 Ω', 'wid:500 Ω', 'wid:1 kΩ', 'wid:10 kΩ', 'wid:47 kΩ']];
const OBEN = [[, , , 'klemme', 'temp:NTC', 'temp:PTC'], ['relais', 'kontakt', 'lampe', 'lampe', 'poti:10 kΩ', 'poti:250 Ω'], ['motor', 'schalter', 'um', 'um', 'foto', 'led']];
const platzUnten = (i, j) => [.012 + TEIL * (j + .5) + .166 - KB / 2, .016 + TEIL * (i + .5) - KT / 2], platzOben = (i, j) => [.014 + (KB - .1 - 6 * TEIL) + TEIL * (j + .5) - KB / 2, KT - .012 - TEIL * (2.5 - i) - KT / 2];
function baustein(g, art, x, y) { // Schaltzeichen auf blauem Baustein, Mitte x/y in Bildpunkten
  const [a, wert] = art.split(':'), R = RM * PX, e = R / 40; g.save(); g.translate(x, y); g.scale(e, e);
  g.fillStyle = '#2f479f'; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * PI / 2); g.fillStyle = '#2f479f'; g.fillRect(8, -43, 10, 8); g.fillStyle = '#1b2a66'; g.fillRect(-18, -41, 10, 7); g.restore(); } g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 39, 0, 7); g.stroke();
  const W = '#eef1f6'; g.strokeStyle = g.fillStyle = W; g.lineWidth = 4.2; g.lineJoin = 'miter'; const L = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); }, K = (cx, cy, r, voll) => { g.beginPath(); g.arc(cx, cy, r, 0, 7); voll ? g.fill() : g.stroke(); }, loch = (cx, cy) => { g.fillStyle = W; K(cx, cy, 8, 1); g.fillStyle = '#14181e'; K(cx, cy, 5.4, 1); g.fillStyle = '#9aa0a8'; K(cx, cy, 2.6, 1); g.fillStyle = W; }, text = t => schrift(g, t, 0, -23, 12, W), kasten = () => { L(-40, 0, -20, 0); L(20, 0, 40, 0); g.strokeRect(-20, -8, 40, 16); }, dreieck = (o = 0) => { L(-40, 0, 40, 0); g.beginPath(); g.moveTo(-10, -12); g.lineTo(-10, 12); g.lineTo(11, 0); g.closePath(); g.stroke(); L(12, -13, 12, 13); if (o) L(12, 13, 5, 13); }, pfeile = innen => { for (const d of [0, 11]) { const [x0, y0, x1, y1] = innen ? [-30 + d, -30, -17 + d, -17] : [-17 + d, -17, -30 + d, -30]; g.lineWidth = 2.6; L(x0, y0, x1, y1); const s = innen ? 1 : -1; L(x1 - s * 7, y1 - s * 1, x1, y1, x1 - s * 1, y1 - s * 7); g.lineWidth = 4.2; } };
  switch (a) {
    case 'gerade': L(-40, 0, 40, 0); break; case 'tstueck': L(-40, 0, 40, 0); L(0, 0, 0, 40); K(0, 0, 7, 1); break; case 'ecke': L(0, -40, 0, 0, 40, 0); break;
    case 'anschluss': L(0, -40, 0, 0); loch(0, 0); break; case 'buchse': L(-40, 0, 40, 0); loch(0, 0); break; case 'buchse2': L(-40, 0, 40, 0); g.fillStyle = '#2f479f'; g.fillRect(-9, -4, 18, 8); loch(-13, 0); loch(13, 0); break;
    case 'wid': kasten(); text(wert); break; case 'ldr': kasten(); pfeile(true); g.fillStyle = '#c98b3a'; K(0, 0, 5, 1); break; case 'kond': L(-40, 0, -5, 0); L(5, 0, 40, 0); L(-5, -14, -5, 14); L(5, -14, 5, 14); text(wert); break;
    case 'diode': dreieck(); text(wert); break; case 'zdiode': dreieck(1); break; case 'foto': case 'led': g.rotate(-PI / 2); dreieck(); g.rotate(PI / 2); pfeile(a === 'foto'); g.fillStyle = a === 'led' ? '#d9402f' : '#20242a'; K(0, 0, 5, 1); break;
    case 'npn': L(-40, 0, -10, 0); L(-10, -14, -10, 14); L(-10, -6, 10, -20, 10, -40); L(-10, 6, 10, 20, 10, 40); L(3, 18, 10, 20, 8, 12); schrift(g, 'NPN', 24, 0, 11, W); break;
    case 'bruecke': g.save(); g.rotate(PI / 4); g.strokeRect(-17, -17, 34, 34); g.restore(); L(-40, 0, -24, 0); L(24, 0, 40, 0); L(0, -40, 0, -24); L(0, 24, 0, 40); for (const [u, v] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) { g.save(); g.translate(u, v); g.rotate(u * v > 0 ? -PI / 4 : PI / 4); g.beginPath(); g.moveTo(-5, -7); g.lineTo(-5, 7); g.lineTo(6, 0); g.fill(); g.fillRect(5, -7, 3, 14); g.restore(); } break;
    case 'lampe': L(-40, 0, -13, 0); L(13, 0, 40, 0); K(0, 0, 13); L(-9, -9, 9, 9); L(-9, 9, 9, -9); g.fillStyle = '#e9e4c8'; K(0, -22, 6, 1); break; case 'temp': kasten(); L(-20, 20, -12, 20, 14, -18); text(wert); schrift(g, 'ϑ', -27, 20, 11, W); g.strokeStyle = '#e0a02c'; g.lineWidth = 3; L(-3, -4, 6, 5); break;
    case 'poti': kasten(); L(0, 40, 0, 12); L(-5, 19, 0, 10, 5, 19); text(wert); g.fillStyle = '#1d2024'; K(0, 0, 8, 1); g.strokeStyle = '#fff'; g.lineWidth = 1.6; L(0, 0, 4, -5); break; case 'klemme': L(4, 0, 40, 0); g.fillStyle = '#c4b27a'; g.fillRect(-30, -10, 26, 20); g.fillStyle = '#8e7d4c'; g.fillRect(-24, -4, 12, 8); break;
    case 'schalter': L(-40, 0, -12, 0, 12, -13); L(12, 0, 40, 0); K(-12, 0, 3.4, 1); K(12, 0, 3.4, 1); g.fillStyle = '#b8bcc2'; K(0, 2, 5.5, 1); break; case 'um': L(-40, 0, -12, 0); L(12, 0, 40, 0); L(0, -40, 0, 12); g.fillStyle = '#b8bcc2'; K(0, 0, 6, 1); break;
    case 'relais': L(0, -40, 0, -16); L(0, 16, 0, 40); g.strokeRect(-18, -16, 36, 32); L(-18, 16, 18, -16); g.setLineDash([5, 4]); L(18, 0, 40, 0); g.setLineDash([]); break; case 'kontakt': g.setLineDash([5, 4]); L(-40, 0, 2, 0); g.setLineDash([]); L(-8, -40, -8, -22, 10, 14); L(8, 40, 8, 18); L(10, 14, 40, 14, 40, 0); break;
    case 'motor': g.fillStyle = '#d8dadb'; g.fillRect(-36, -32, 72, 64); g.fillStyle = '#b7babd'; g.fillRect(-36, 24, 72, 8); g.fillStyle = '#5a5e62'; K(-18, 2, 3.5, 1); K(18, 2, 3.5, 1); break;
  }
  g.restore();
}
const mulde = (g, x, y, b, h, r = 14, f = '#0b3c6c') => { g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 18; g.fillStyle = f; g.beginPath(); g.roundRect(x, y, b, h, r); g.fill(); g.restore(); g.strokeStyle = 'rgba(120,190,240,.35)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x, y, b, h, r); g.stroke(); };
const schaumgrund = (g, b, h) => { g.fillStyle = '#2377b8'; g.fillRect(0, 0, b, h); let s = 7; for (let i = 0; i < 9000; i++) { s = s * 16807 % 2147483647; const x = s % b; s = s * 16807 % 2147483647; const y = s % h; g.fillStyle = i % 2 ? 'rgba(0,30,70,.13)' : 'rgba(150,215,255,.12)'; g.fillRect(x, y, 3, 3); } };
function planUnten(g, b, h) {
  g.fillStyle = '#12508c'; g.fillRect(0, 0, b, h); const m = x => x * PX, l = m(.166); g.save(); g.beginPath(); g.rect(0, 0, l, m(.27)); g.clip(); schaumgrund(g, l, m(.27)); g.restore();
  mulde(g, m(.018), m(.016), m(.122), m(.036)); g.fillStyle = '#3b4fb0'; g.fillRect(m(.022), m(.019), m(.114), m(.03)); mulde(g, m(.04), m(.066), m(.078), m(.018)); g.fillStyle = '#8fa2b4'; g.fillRect(m(.046), m(.072), m(.05), m(.005)); mulde(g, m(.105), m(.096), m(.02), m(.008)); mulde(g, m(.104), m(.114), m(.024), m(.024)); g.fillStyle = '#d98663'; g.beginPath(); g.arc(m(.116), m(.126), m(.0095), 0, 7); g.fill();
  mulde(g, m(.03), m(.102), m(.054), m(.05)); mulde(g, m(.03), m(.15), m(.1), m(.05)); // Steckmodule, gelb und rot
  for (const [x, y, f] of [[.033, .105, '#e2c62c'], [.033, .153, '#c23a34'], [.082, .153, '#e2c62c']]) { g.fillStyle = f; g.fillRect(m(x), m(y), m(.046), m(.044)); g.fillStyle = '#f3f0e4'; g.fillRect(m(x + .003), m(y + .004), m(.012), m(.036)); for (const k of [.013, .032]) { g.fillStyle = '#d5dade'; g.beginPath(); g.arc(m(x + .031), m(y + k), m(.0072), 0, 7); g.fill(); g.fillStyle = '#23262a'; g.beginPath(); g.arc(m(x + .031), m(y + k), m(.004), 0, 7); g.fill(); } }
  mulde(g, m(.022), m(.21), m(.1), m(.052)); g.fillStyle = 'rgba(205,220,228,.5)'; g.fillRect(m(.025), m(.213), m(.094), m(.046)); g.fillStyle = '#edf0f0'; g.beginPath(); g.roundRect(m(.028), m(.228), m(.088), m(.02), 16); g.fill();
  g.fillStyle = 'rgba(215,226,232,.55)'; for (const [x, y] of [[.03, .29], [.075, .3]]) { g.beginPath(); g.roundRect(m(x), m(y), m(.04), m(.044), 12); g.fill(); } g.fillStyle = '#d8c23a'; g.fillRect(m(.052), m(.305), m(.022), m(.012));
  g.fillStyle = 'rgba(0,10,40,.4)'; UNTEN.forEach((z, i) => z.forEach((a, j) => { const [x, y] = platzUnten(i, j); g.beginPath(); g.arc(m(x + KB / 2) + 6, m(y + KT / 2) + 8, m(.0265), 0, 7); g.fill(); })); UNTEN.forEach((z, i) => z.forEach((a, j) => { const [x, y] = platzUnten(i, j); baustein(g, a, m(x + KB / 2), m(y + KT / 2)); }));
}
function planOben(g, b, h) {
  schaumgrund(g, b, h); const m = x => x * PX; mulde(g, m(.03), m(.01), m(.44), m(.052)); mulde(g, m(.016), m(.076), m(.044), m(.1)); g.fillStyle = '#d9dcdd'; g.fillRect(m(.021), m(.082), m(.034), m(.086)); g.fillStyle = '#6c7276'; g.fillRect(m(.025), m(.086), m(.026), m(.078)); g.strokeStyle = '#d0304a'; g.lineWidth = 7; g.beginPath(); for (let i = 0; i < 40; i++) g.lineTo(m(.038 + Math.sin(i * .9) * .01), m(.105 + Math.cos(i * 1.13) * .016)); g.stroke(); g.fillStyle = '#3d7cc2'; g.fillRect(m(.036), m(.128), m(.013), m(.018));
  mulde(g, m(.068), m(.12), m(.066), m(.06), 90); mulde(g, m(.14), m(.07), m(.12), m(.11), 30); mulde(g, m(.272), m(.07), m(.092), m(.07), 90); mulde(g, m(.38), m(.085), m(.032), m(.036)); mulde(g, m(.424), m(.08), m(.05), m(.056)); g.strokeStyle = '#c9ccce'; g.lineWidth = 11; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(m(.43 + i * .004), m(.092 + (i % 3) * .006)); g.lineTo(m(.438 + i * .003), m(.126)); g.stroke(); }
  const y0 = KT - .018 - 3 * TEIL; mulde(g, m(.014 + KB - .1 - 6 * TEIL - .006), m(KT - .018 - 2 * TEIL), m(6 * TEIL + .012), m(2 * TEIL + .012)); g.fillStyle = '#0b3c6c'; g.fillRect(m(.014 + KB - .1 - 3 * TEIL - .006), m(y0), m(3 * TEIL + .012), m(TEIL + .02));
  OBEN.forEach((z, i) => z.forEach((a, j) => { const [x, y] = platzOben(i, j); baustein(g, a, m(x + KB / 2), m(y + KT / 2)); }));
}
function koffer(s, stufe) {
  const B = .54, T = .39, H = .19, w = (B - KB) / 2;
  s.kasten('birke', B, .01, T, 0, .005, 0).kasten('birke', B, H - .01, w, 0, H / 2 + .005, T / 2 - w / 2).kasten('birke', B, H - .01, w, 0, H / 2 + .005, -T / 2 + w / 2); for (const v of [-1, 1]) s.kasten('birke', w, H - .01, T - 2 * w, v * (B - w) / 2, H / 2 + .005, 0);
  s.dazu('koffername', new THREE.PlaneGeometry(.2, .05), .15, H * .6, T / 2 + .0006); for (const v of [-1, 1]) s.dazu('schwarz', new THREE.ShapeGeometry(abgerundet(.1, .026, .0129), 10), v * (B / 2 + .0006), H * .68, 0, 0, v * PI / 2, 0);
  const deckel = () => s.kasten('birke', B, .01, T, 0, 0, 0).kasten('birke', B - .05, .006, .03, 0, -.008, T / 2 - .06).kasten('birke', B - .05, .006, .03, 0, -.008, -T / 2 + .06);
  const einsatz = () => { // Schaumstoffeinsatz mit Bausteinen und Einzelteilen
    s.kasten('schaum', KB, .045, KT - .004, 0, .0225, 0); s.dazu('kofferoben', new THREE.PlaneGeometry(KB, KT).rotateX(-PI / 2), 0, .0454, 0); OBEN.forEach((z, i) => z.forEach((a, j) => { const [x, y] = platzOben(i, j); s.dazu('kofferoben', vonOben(new THREE.CylinderGeometry(RM, RM, .008, 28), KB, KT, x, y), x, .0495, y); }));
    const m = (x, y) => [x - KB / 2, y - KT / 2]; let [x, z] = m(.075, .036); for (const k of [0, .075]) s.kasten('schwarz', .062, .02, .034, x + k, .05, z); s.zyl('blau', .013, .05, x, .057, z, { rz: PI / 2, n: 20 }); [x, z] = m(.33, .036); s.zyl('karton', .013, .2, x, .054, z, { rz: PI / 2, n: 22, ry: .04 });
    [x, z] = m(.101, .15); s.dazu('chrom', new THREE.SphereGeometry(.028, 28, 10, 0, 2 * PI, 0, PI / 2).scale(1, .55, 1), x, .044, z); s.zyl('messing', .003, .004, x, .06, z); [x, z] = m(.318, .105); s.zyl('schwarz', .026, .016, x, .05, z, { n: 32 }).zyl('anthrazit', .018, .002, x, .059, z, { n: 28 }); s.dazu('rot', new THREE.TorusGeometry(.031, .0015, 6, 40, 4.4), x, .049, z, PI / 2, 0, 0); [x, z] = m(.396, .103); s.zyl('orange', .011, .008, x, .047, z, { n: 24 });
    [x, z] = m(.2, .16); s.dazu('koffermesser', new THREE.CircleGeometry(.085, 24, PI / 2 - .62, 1.24).rotateX(-PI / 2), x, .056, z).kasten('hellgrau', .02, .012, .014, x, .05, z - .002);
  };
  if (!stufe) { s.ort(0, H + .005, 0); deckel(); s.ort(0, 0, 0); for (const v of [-1, 1]) s.kasten('metall', .03, .04, .004, v * .16, H - .012, T / 2 + .002).zyl('metall', .004, .034, v * .16, H - .004, T / 2 + .006, { rz: PI / 2, n: 10 }); return; }
  // Deckel lehnt hinten am Koffer
  const lehne = (z, w0, h) => { s.basis = new THREE.Matrix4().makeRotationX(PI / 2 - w0).setPosition(0, h, z); }; lehne(-T / 2 - (stufe === 2 ? .1 : .052), .16, .2); deckel(); s.ort(0, 0, 0);
  s.kasten('schaum', KB, .012, KT, 0, .016, 0);
  if (stufe === 1) { s.ort(0, H - .062, 0); einsatz(); s.ort(0, 0, 0); return; }
  s.dazu('kofferunten', new THREE.PlaneGeometry(KB, KT).rotateX(-PI / 2), 0, .0224, 0); UNTEN.forEach((z, i) => z.forEach((a, j) => { const [x, y] = platzUnten(i, j); s.dazu('kofferunten', vonOben(new THREE.CylinderGeometry(RM, RM, .026, 28), KB, KT, x, y), x, .0355, y); }));
  s.dazu('kofferunten', vonOben(new THREE.BoxGeometry(.166, .07, .27), KB, KT, .083 - KB / 2, .135 - KT / 2), .083 - KB / 2, .0575, .135 - KT / 2);
  lehne(-T / 2 - .09, .16, .2); einsatz(); s.ort(0, 0, 0); // Einsatz steht hinter dem Koffer
}

// ---------------------------------------------------------------- Materialien und Verzeichnis
const phywe = (g, x, y, px, f) => { g.save(); g.translate(x, y); g.transform(1, 0, -.12, 1, 0, 0); schrift(g, 'PHYWE', 0, 0, px, f, 900); g.restore(); };
neueMaterialien({
  eloxiert: { color: '#c9cccf', roughness: .36, metalness: .72 }, kappe: { color: '#1f2c5f', roughness: .42 }, halter: { color: '#1e2046', roughness: .38 }, klemmschwarz: { color: '#1a1b1d', roughness: .62 }, spulendraht: { map: () => leinwand(8, 128, (g, b, h) => { g.fillStyle = '#b96a2c'; g.fillRect(0, 0, b, h); for (let i = 0; i < 8; i++) { g.fillStyle = '#6b3512'; g.fillRect(0, i * 16, b, 3); g.fillStyle = '#e09a55'; g.fillRect(0, i * 16 + 7, b, 4); } }), color: '#ffffff', roughness: .34, metalness: .28, side: THREE.DoubleSide }, blei: { color: '#5c5f63', roughness: .6, metalness: .35 }, styropor: { color: '#f0f0ec', roughness: .95 }, schaum: { color: '#2377b8', roughness: 1 }, birke: { map: 'holz', color: '#fbf0de', roughness: .55 },
  roehre: { color: '#dbe7ea', roughness: .03, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide, spiegelstaerke: 2.6 },
  strahl: { color: '#000000', emissive: '#9c9dff', emissiveIntensity: 3 }, strahlhof: { color: '#000000', emissive: '#5a4dff', emissiveIntensity: 1.6, transparent: true, opacity: .28, depthWrite: false },
  bandmass: { map: () => leinwand(4096, 34, bandmass), roughness: .5 }, fahrbahnschild: { map: () => leinwand(720, 96, (g, b, h) => { g.fillStyle = '#eef0f0'; g.fillRect(0, 0, b, h); phywe(g, 160, 50, 64, '#15181c'); schrift(g, 'excellence in science', 510, 54, 32, '#33383d', 500); }), roughness: .5 },
  drehwaage: { map: () => leinwand(1024, 1024, skalaDrehwaage), roughness: .22 },
  kofferunten: { map: () => leinwand(Math.round(KB * PX), Math.round(KT * PX), planUnten), roughness: .5 }, kofferoben: { map: () => leinwand(Math.round(KB * PX), Math.round(KT * PX), planOben), roughness: .55 },
  koffername: { map: () => leinwand(800, 200, (g, b, h) => phywe(g, b / 2, h / 2, 170, '#1a1c20')), roughness: .6, alphaTest: .4 }, koffermesser: { map: () => leinwand(512, 512, (g, b) => { g.fillStyle = '#f3f4f2'; g.fillRect(0, 0, b, b); const m = b / 2; g.strokeStyle = '#1b1e22'; for (let i = 0; i <= 40; i++) { const a = PI / 2 - .52 + i / 40 * 1.04, r = i % 10 ? .8 : .72; g.lineWidth = i % 10 ? 2.5 : 8; g.beginPath(); g.moveTo(m + Math.cos(a) * m * r, m - Math.sin(a) * m * r); g.lineTo(m + Math.cos(a) * m * .92, m - Math.sin(a) * m * .92); g.stroke(); } }), roughness: .6 },
});
export const MODELLE = { ...NACHBAUTEN,
  fahrbahn: { baue: fahrbahn, laengs: true, stufen: ['waagerecht stellen', 'schräg stellen (5°)', 'steiler (10°)', 'steiler (20°)'], heim: { hoch: LANG / 2, z: PI / 2 }, schatten: [.36, .2, .18, .15] },
  drehwaage: { baue: drehwaage, stufen: ['Bleikugeln abnehmen', 'Bleikugeln auflegen', 'Bleikugeln umschwenken'], schatten: [.35, .35, .35] },
  fadenstrahl: { baue: fadenstrahl, stufen: ['auf das Polster legen', 'in die Helmholtz-Spulen setzen', 'Strahl einschalten'], schatten: [.45, .3, .3] },
  helmholtz: { baue: s => helmholtz(s, HELMHOLTZ.y), schatten: [.3] },
  millikan: { baue: millikan, schatten: [.35] },
  koffer: { baue: koffer, stufen: ['schließen', 'öffnen', 'Einsatz herausnehmen'] },
};
// Baut das Modell als Gruppe, deren Netze nach ihrem Material benannt sind
export function modell(name, stufe, raum, extra) { const s = new Sammler(raum), g = new THREE.Group(); MODELLE[name].baue(s, stufe, extra || {}); s.fertig(g, n => mat(n + '~', raum)); for (const n of g.children) n.userData.klar = n.material.opacity < 1; return g; }
