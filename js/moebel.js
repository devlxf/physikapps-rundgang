// Bauanleitungen der Möbel. Jede Funktion bekommt den Sammler des Raums,
// dessen Nullpunkt schon auf dem Möbel liegt (y = 0 ist der Fußboden).
import * as THREE from 'three';
import { MOEBEL, BEWEGLICH, RAEUME, SPIEGEL, TERMINALS } from './plan.js';
import { Sammler, haengen } from './bau.js';
import { bildmat, zufall, leinwand, texturMat } from './material.js';
import { experimentiermotor, satschuessel, lochstativ, drehtisch } from './nachbau.js';

const PI = Math.PI, r = zufall(42), zw = (a, b) => a + r() * (b - a), aus = l => l[Math.floor(r() * l.length)];
// gewölbte Platte: Kasten, dessen Ecken von fn(x, y) in z verschoben werden
function gebogen(b, h, d, nx, ny, fn) {
  const g = new THREE.BoxGeometry(b, h, d, nx, ny, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), e = fn(x / b * 2, y / h * 2); p.setXYZ(i, x * (e.sx ?? 1), y, p.getZ(i) + e.z); }
  g.computeVertexNormals(); return g;
}
const rueckenG = gebogen(.40, .27, .012, 8, 5, (x, y) => ({ z: .045 * x * x - .012 * y, sx: 1 - .07 * Math.max(0, y) ** 3 }));
const sitzG = gebogen(.40, .39, .012, 8, 8, (x, y) => ({ z: -.018 * (1 - x * x) + (y > .55 ? -.12 * (y - .55) ** 2 : 0), sx: 1 - .1 * Math.max(0, -y) ** 3 }));
const schaleG = (() => { // Sitzschale aus einem Stück (runde Stühle)
  const n = 14, m = 8, p = [], ix = [], uv = [], prof = [[.2, .43], [.18, .455], [.05, .447], [-.1, .45], [-.17, .475], [-.2, .53], [-.215, .62], [-.235, .72], [-.25, .8], [-.255, .84]];
  const k = new THREE.CatmullRomCurve3(prof.map(([z, y]) => new THREE.Vector3(0, y, z)));
  for (let i = 0; i <= n; i++) { const c = k.getPoint(i / n), t = i / n, w = .2 - .03 * Math.exp(-(((t - .52) / .12) ** 2)) - (t > .9 ? (t - .9) * .5 : 0); for (let j = 0; j <= m; j++) { const u = j / m * 2 - 1; p.push(u * w, c.y + (t < .5 ? .022 * u * u : 0), c.z + (t >= .5 ? .04 * u * u : 0)); uv.push(j / m, t); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { if (i === n - 2 && (j === 3 || j === 4)) continue; /* Griffloch */ const a = i * (m + 1) + j, b = a + m + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
})();

// ebene Form (Punkteliste) mit Dicke d, Mitte bei z = 0
function scheibe(punkte, d, fase = .006) {
  const f = new THREE.Shape(punkte.map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(f, { depth: d - 2 * fase, bevelEnabled: fase > 0, bevelThickness: fase, bevelSize: fase, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -(d - 2 * fase) / 2); return g;
}
const linse = (l, h, n = 14) => { const o = [], u = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, y = h * (1 - t * t) + .018; o.push([t * l, y]); u.push([-t * l, -y]); } return [...o, ...u]; };
const tropfen = (() => { const p = []; for (let i = 0; i <= 14; i++) { const w = -1.9 + i / 14 * 3.8; p.push([Math.cos(w) * .095, Math.sin(w) * .095]); } for (let i = 0; i <= 8; i++) { const w = 1.85 + i / 8 * 2.58; p.push([-.17 + Math.cos(w) * .035, Math.sin(w) * .035]); } return p; })();
const lagerG = scheibe(tropfen, .024);
const platte = (s, b, t, y, d = .028) => s.kasten('platte', b - .012, .004, t - .012, 0, y - .002, 0).kasten('kante', b, d, t, 0, y - .004 - d / 2, 0);
const kabel = (s, m, x, y0, y1, z, dick = .0035) => s.rohr(m, [[x, y0, z], [x + zw(-.01, .01), (y0 + y1) / 2, z + zw(-.012, .012)], [x + zw(-.02, .02), y1, z + zw(-.01, .01)]], dick, 4);
const rolle = (s, x, z, m = 'schwarz', R = .035) => s.zyl(m, R, .025, x, R, z, { rz: PI / 2, n: 12 });
function buch(s, x, y, z, b, h, t, m) { s.kasten(m, b, h, t, x, y + h / 2, z); s.kasten('papier', b * .7, .035, .003, x, y + h * .72, z - t / 2 - .001); }

const ART = {
  tisch(s, { b, t }) {
    platte(s, b, t, .75, .03); s.kasten('platte', b - .16, .26, .016, 0, .57, t / 2 - .1).kasten('weiss', b - .1, .02, .36, 0, .6, .02);
    for (const v of [-1, 1]) { const x = v * (b / 2 - .06); s.kasten('kante', .045, .66, .085, x, .37, .02).kasten('kante', .05, .04, t - .04, x, .03, 0).kasten('kante', .045, .04, t - .12, x, .7, 0); for (const z of [-1, 1]) s.kasten('schwarz', .055, .02, .05, x, .012, z * (t / 2 - .05)); }
    s.kasten('kante', b - .12, .04, .03, 0, .69, .02);
  },
  stuhl(s, { auf = 0 }) { // Kufenstuhl: Gestell hinten, Sitz ragt frei nach vorn (Foto 121448, 121458)
    const y = auf; for (const v of [-1, 1]) {
      const x = v * .197; s.rohr('taupe', [[x, y + .02, .2], [x, y + .02, .02], [x, y + .02, -.15], [x, y + .045, -.21], [x, y + .1, -.212], [x, y + .27, -.168], [x, y + .43, -.13], [x, y + .5, -.138], [x, y + .66, -.178], [x, y + .815, -.215]], .0145, 7);
      s.kasten('schwarz', .034, .03, .07, x, y + .016, .175).kasten('schwarz', .034, .034, .055, x, y + .018, -.185, .25).rohr('taupe', [[x, y + .43, -.13], [x * .96, y + .437, .0], [x * .9, y + .437, .14]], .011, 6).kasten('schwarz', .012, .06, .02, x * .985, y + .7, -.2, .2);
    }
    s.zyl('taupe', .012, .39, 0, y + .024, -.09, { rz: PI / 2, n: 8 }).zyl('taupe', .011, .36, 0, y + .437, .11, { rz: PI / 2, n: 8 });
    s.dazu('stuhlholz', sitzG, 0, y + .458, .035, PI / 2 + .04, 0, 0).dazu('taupe', sitzG, 0, y + .451, .035, PI / 2 + .04, 0, 0); s.dazu('stuhlholz', rueckenG, 0, y + .72, -.213, -.22, 0, 0);
  },
  stuhlRund(s, { farbe = 'schale' }) { s.dazu(farbe, schaleG); for (const [x, z] of [[-1, .8], [1, .8], [-1, -.9], [1, -.9]]) s.rohr('chrom', [[x * .13, .44, z * .13], [x * .21, .004, z * .24]], .01, 7, false); s.zyl('chrom', .009, .26, 0, .438, .1, { rz: PI / 2, n: 7 }).zyl('chrom', .009, .26, 0, .438, -.11, { rz: PI / 2, n: 7 }); },
  fuenfstern(s, m = 'schwarz') { for (let i = 0; i < 5; i++) { const w = i * 2 * PI / 5; s.kasten(m, .28, .035, .045, Math.cos(w) * .15, .085, -Math.sin(w) * .15, 0, w, 0); s.dazu('schwarz', new THREE.SphereGeometry(.03, 10, 8), Math.cos(w) * .28, .03, -Math.sin(w) * .28); } s.zyl('schwarz', .028, .3, 0, .25, 0).zyl('chrom', .016, .08, 0, .41, 0); },
  drehstuhlHolz(s, { stern = 'geraet' }) { this.fuenfstern(s, stern); s.dazu('schale', schaleG, 0, .03, 0); s.kasten('schwarz', .18, .03, .2, 0, .46, 0); },
  drehstuhl(s) {
    this.fuenfstern(s); s.dazu('stoff', gebogen(.48, .46, .07, 8, 8, (x, y) => ({ z: -.02 * (1 - x * x) + (y > .5 ? -.15 * (y - .5) ** 2 : 0), sx: 1 - .12 * Math.abs(y) ** 3 })), 0, .5, 0, PI / 2, 0, 0);
    s.dazu('stoff', gebogen(.44, .56, .045, 8, 10, (x, y) => ({ z: .06 * x * x + .035 * y * y, sx: 1 - .14 * Math.abs(y) ** 3 })), 0, .87, -.26, -.1, 0, 0); s.rohr('schwarz', [[0, .45, 0], [0, .45, -.24], [0, .62, -.3], [0, .85, -.285]], .02, 8);
    for (const v of [-1, 1]) s.rohr('schwarz', [[v * .16, .46, 0], [v * .28, .47, 0], [v * .29, .66, 0]], .015, 7).kasten('schwarz', .06, .025, .24, v * .29, .675, -.02);
  },
  pultFuss(s, { b, t }) { for (const v of [-1, 1]) { const x = v * (b / 2 - .28); s.kasten('kante', .054, .58, .042, x, .31, 0).kasten('kante', .07, .035, t - .06, x, .018, 0); } },
  pultMitte(s, { b }) { for (const v of [-1, 1]) s.kasten('kante', .064, .33, .05, v * (b / 2 - .28), .49, 0); },
  pult(s, { b, t, dreh }) { // in A316 seitenverkehrt: Der Bildschirm steht auf beiden Pulten zum Fenster hin (Foto 120015). Nur, was mit hochfährt; den Rest setzt pult.js zusammen
    // Hubsäulen aus drei Rohren; das äußere hängt am Tisch, das innere steht auf dem Fuß (Foto 121525)
    s.kasten('weiss', b, .026, t, 0, .757, 0); for (const v of [-1, 1]) { const x = v * (b / 2 - .28); s.kasten('kante', .075, .4, .06, x, .53, 0).kasten('kante', .05, .03, t - .14, x, .73, 0); } s.kasten('kante', b - .5, .04, .05, 0, .72, 0);
// z zeigt hier zur Klasse; die Lehrkraft sitzt auf der Tafelseite (Fotos 115946, 120000)
    const S = dreh ? -1 : 1, K = (m, b, h, t, x, y, z, rx = 0, ry = 0, rz = 0) => s.kasten(m, b, h, t, S * x, y, -z, -rx, -S * ry, S * rz), Z = (m, r, h, x, y, z, o) => s.zyl(m, r, h, S * x, y, -z, o), R = (m, p, r, n) => s.rohr(m, p.map(([x, y, z]) => [S * x, y, -z]), r, n);
    const y = .77; K('schwarz', .56, .34, .022, -.3, y + .3, -.05, -.08);K('bildschirm', .545, .32, .004, -.3, y + .302, -.063, -.08);K('schwarz', .05, .2, .03, -.3, y + .1, -.02);K('schwarz', .24, .012, .18, -.3, y + .006, -.03);
    K('schwarz', .44, .016, .14, -.3, y + .009, -.27); for (let i = 0; i < 4; i++) K('anthrazit', .42, .006, .02, -.3, y + .019, -.315 + i * .028); s.dazu('schwarz', new THREE.SphereGeometry(.035, 14, 8).scale(.8, .5, 1.3), .32 - S * .3, y + .005, .26);
    // Dokumentenkamera: Fuß, Säule, waagrechter Arm mit Kopf (Foto 121530)
    K('hellgrau', .23, .035, .17, .42, y + .018, .12);K('weiss', .035, .4, .045, .46, y + .22, .15);K('weiss', .34, .04, .05, .31, y + .42, .15, 0, 0, .05);Z('weiss', .035, .06, .15, y + .405, .15, { n: 16 });Z('schwarz', .026, .012, .15, y + .37, .15, { n: 16 });
    K('schwarz', .05, .018, .19, .62, y + .009, -.2, 0, .5, 0);K('schwarz', .045, .016, .15, .72, y + .008, -.17, 0, .3, 0);K('hellgrau', .045, .016, .15, .52, y + .008, -.16, 0, .25, 0);K('schwarz', .1, .04, .13, -.02, y + .02, .1, 0, .3);Z('schwarz', .045, .17, .06, y + .085, .24, { n: 20 });K('papier', .21, .004, .297, .62, y + .002, .14, 0, .2, 0);
    R('schwarz', [[-.3, y + .05, -.01], [-.42, y + .006, .12], [-.2, y + .006, .22], [.05, y + .006, .16], [.3, y + .01, .13]], .004, 5);
    if (S < 0) { // graue und weiße Steckdosenleiste, Kabelschlaufen, kleiner Rechner. x zählt nun von der Lehrkraft aus nach rechts
      s.kasten('hellgrau', .4, .006, .075, .62, y + .003, -.33).kasten('geraet', .36, .056, .05, .61, y + .033, -.335).kasten('schwarz', .012, .06, .054, .796, y + .034, -.335).kasten('papier', .05, .03, .001, .74, y + .034, -.3095); for (const [x, l] of [[.47, .5], [.53, -.2], [.66, .3], [.72, -.4]]) s.zyl('schwarz', .019, .022, x, y + .072, -.335, { n: 16 }).rohr('schwarz', [[x, y + .082, -.335], [x + l * .06, y + .1, -.34], [x + l * .16, y + .07, -.3 + Math.abs(l) * .05], [x + l * .2, y + .006, -.24], [x - .12, y + .005, -.2]], .0035, 5);
      s.kasten('weiss', .052, .04, .4, .855, y + .021, -.1).kasten('weiss', .036, .036, .036, .855, y + .06, -.24); for (let i = 0; i < 6; i++) s.zyl('hellgrau', .019, .002, .855, y + .0412, -.18 + i * .053, { n: 18 }); s.kasten('schwarz', .13, .034, .13, .52, y + .018, -.13, 0, .2);
      s.rohr('weiss', Array.from({ length: 15 }, (_, i) => [.7 + Math.cos(i * .62) * (.1 - i * .001), y + .007 + i * .002, -.12 + Math.sin(i * .62) * .08]), .0036, 5).rohr('schwarz', [[.62, y + .006, -.02], [.7, y + .006, .06], [.79, y + .006, .03], [.76, y + .006, -.05], [.6, y + .006, -.08]], .0035, 5);
    }
  },
  medien(s, { b }, raum) { // Spüle, Steckdosenleiste, Hängeschränke (Fotos 120022, 121505); Türen: schrank.js
    // u zählt vom Betrachter aus nach rechts
    const K = (m, b, h, t, u, y, z, rx = 0, ry = 0, rz = 0) => s.kasten(m, b, h, t, -u, y, z, rx, -ry, -rz), Z = (m, r, h, u, y, z, o) => s.zyl(m, r, h, -u, y, z, o), R = (m, p, r, n, g) => s.rohr(m, p.map(([u, y, z]) => [-u, y, z]), r, n, g);
    K('weiss', b + .04, .2, .62, 0, .81, -.31); K('grau', b, .3, .008, 0, 1.09, -.006);
    // Arbeitsplatte mit eingelassenem Becken: vier Streifen um die Öffnung
    const u0 = .04, u1 = .5, z0 = -.15, z1 = -.53, P = b / 2 + .03, pl = (a, c, za, zb) => K('platte', c - a, .03, Math.abs(zb - za), (a + c) / 2, .925, (za + zb) / 2);
    pl(-P, u0, 0, -.64); pl(u1, P, 0, -.64); pl(u0, u1, 0, z0); pl(u0, u1, z1, -.64);
    K('hellgrau', u1 - u0, .01, z0 - z1, .27, .8, (z0 + z1) / 2); for (const [bx, bz, u, z] of [[.008, .38, u0 + .003, -.34], [.008, .38, u1 - .003, -.34], [.46, .008, .27, z0 - .003], [.46, .008, .27, z1 + .003]]) K('hellgrau', bx, .13, bz, u, .864, z);
    Z('chrom', .024, .006, .27, .808, -.34); for (let i = 0; i < 6; i++) K('grau', .003, .001, .3, -.02 - i * .035, .941, -.34);
    Z('hellgrau', .024, .05, .1, .965, -.07); R('hellgrau', [[.1, .97, -.07], [.1, 1.16, -.07], [.13, 1.19, -.1], [.24, 1.19, -.22]], .013, 8); Z('chrom', .012, .11, .25, 1.13, -.225); Z('hellgrau', .022, .035, .25, 1.2, -.225);
    // Bedienfeld der Deckenterminals (terminals.js)
    K('hellgrau', b, .2, .06, 0, 1.27, -.03);
    // was auf der Spüle liegt, Augendusche
    Z('gruen', .035, .1, .47, .99, -.09); Z('orange', .022, .07, .47, 1.07, -.09); Z('gruen', .024, .06, .47, 1.13, -.09); for (const d of [-.045, .045]) Z('gruen', .034, .045, .47 + d, 1.18, -.12, { rx: .9 });
    if (raum === 'A314') { K('gruen', .15, .05, .09, -.38, .965, -.4, 0, .5); K('gelb', .12, .02, .03, -.3, .99, -.36, 0, .7); K('karton', .15, .06, .08, -.3, .97, -.54, 0, -.2); K('ledschale', .2, .19, .012, .04, 1.04, -.04, -.12); Z('papier', .022, .22, -.2, .962, -.12, { rz: PI / 2 }); R('papier', Array.from({ length: 12 }, (_, i) => [-.12 + Math.cos(i * .29 - 1.4) * .17, .945, -.38 + Math.sin(i * .29 - 1.4) * .15]), .009, 6); }
    else { Z('papier', .034, .15, -.2, 1.015, -.2); Z('papier', .013, .05, -.2, 1.11, -.2); K('papier', .2, .06, .12, -.06, .97, -.13, 0, .1); K('orange', .16, .06, .09, .0, .97, -.3, 0, -.15); Z('papier', .025, .22, -.45, .966, -.4, { rx: PI / 2, rz: .5 }); for (const [m, d] of [['rot', 0], ['gruen', .02], ['rot', .035]]) R(m, Array.from({ length: 9 }, (_, i) => [-.38 + Math.cos(i * .9 + d * 40) * (.1 + d), .945 + d * .3, -.24 + Math.sin(i * .9 + d * 40) * .06]), .004, 5); K('metall', .25, .008, .02, -.15, .945, -.45, 0, .3); }
    // oberster, tieferer Schrank (geschlossen)
    K('schrank', b + .02, .72, .33, 0, 2.57, -.165); for (const v of [-1, 1]) K('schrank', b / 2 - .006, .7, .018, v * b / 4, 2.57, -.342);
    const S = raum === 'A314' ? 1 : -1, gitter = (u, y, z) => { K('hellgrau', .08, .055, .004, u, y, z); for (let i = 0; i < 4; i++) K('schwarz', .012, .035, .003, u - .024 + i * .016, y, z - .002); }; K('metall', .11, .01, .012, S * .12, 2.3, -.375); gitter(S * .27, 2.29, -.353); gitter(S * .27, 2.83, -.353); K('schwarz', b / 2, .004, .002, -S * b / 4, 2.74, -.352);
    K('schrank', b + .02, .02, .22, 0, 2.2, -.11); K('gelb', .06, .055, .002, -b / 2 + .13, 2.1, -.224); K('schwarz', .025, .14, .002, -b / 2 + .07, 2.08, -.224); for (let i = 0; i < 5; i++) K('papier', .042, .07, .002, -b / 2 + .08 + i * .048, 1.46, -.224);
    K('gruen', .1, .13, .002, b / 2 - .08, .82, -.623); gitter(b / 4 + .1, .22, -.6);
    // Drahtkorb mit blauem Sack auf der Fensterseite; in A314 lehnt eine gerillte Platte an der Wand
    const k = S * (b / 2 + .2); for (let i = 0; i <= 5; i++) for (const z of [-.12, -.42]) Z('weiss', .003, .3, k - .15 + i * .06, .16, z, { n: 5 }); for (let i = 1; i < 5; i++) for (const x of [-.15, .15]) Z('weiss', .003, .3, k + x, .16, -.12 - i * .06, { n: 5 }); for (const y of [.015, .11, .21, .31]) for (const v of [-1, 1]) { K('weiss', .3, .005, .005, k, y, -.27 + v * .15); K('weiss', .005, .005, .3, k + v * .15, y, -.27); }
    s.dazu('sack', gebogen(.33, .34, .33, 7, 5, (x, y) => ({ z: .012 * Math.sin(x * 9 + y * 4), sx: .92 + .06 * y })), -k, .4, -.27); K('schwarz', .27, .004, .27, k, .572, -.27); K('sack', .28, .24, .28, k, .14, -.27);
    if (raum === 'A314') { K('schwarz', .32, 1.35, .02, k + .42, .68, -.1, -.12); for (let i = 0; i < 4; i++) K('anthrazit', .03, 1.35, .004, k + .32 + i * .068, .68, -.112, -.12); }
  },
  garderobe(s, { b }) { for (const v of [-1, 1]) s.kasten('hellgrau', .035, 1.72, .035, v * (b / 2 - .05), .87, 0).kasten('hellgrau', .04, .03, .42, v * (b / 2 - .05), .03, 0); for (const z of [-.1, .1]) s.kasten('hellgrau', b, .03, .02, 0, 1.74, z); for (let i = 0; i < 12; i++) for (const v of [-1, 1]) s.rohr('chrom', [[-b / 2 + .08 + i * .095, 1.74, v * .11], [-b / 2 + .08 + i * .095, 1.7, v * .15], [-b / 2 + .08 + i * .095, 1.74, v * .18]], .004, 5); s.kasten('hellgrau', b - .1, .025, .025, 0, .3, 0); },
  halter(s, m, raum, ziel) { haengen(ziel, raum, bildmat('assets/bilder/halter.webp', raum), m.z, 1.55, m.dreh > 0 ? 'W' : 'O', m.dreh > 0 ? 0 : 8.5, .55, .85, .02); },
  deckensystem(s, { spiegel: k }, raum) { // Energieschienen mit klappbaren Anschlussflügeln (Fotos 121438, 121448, 121530)
    const H = RAEUME[raum].h, y = 2.49, ya = y - .125; // ya: Achse, um die die Flügel klappen
    const zapf = (x, Y, z, a, m = 'weiss') => { s.zyl(m, .022, .05, x, Y + .025, z, { n: 12 }).rohr('messing', [[x, Y + .012, z], [x + a * .05, Y - .005, z]], .0085, 7, false); }; // Gashahn
    for (const v of [-1, 1]) {
      const x = v * 2.1, L = v < 0 ? 8.05 : 7.4, zm = v < 0 ? .325 * k : 0; s.kasten('alu', .15, .14, L, x, y, zm).kasten('hellgrau', .155, .01, L, x, y - .045, zm).kasten('hellgrau', .155, .01, L, x, y + .045, zm).kasten('grau', .1, .004, L - .04, x, y - .071, zm); if (v < 0) s.kasten('hellgrau', .24, .24, .008, x, y, 4.345 * k); // die fensterseitige Schiene endet am Hängeschrank
      for (const z of [-3.2, -1.1, 1.1, 3.2]) { for (const d of [-.045, .045]) s.zyl('hellgrau', .012, H - y, x + d, (H + y) / 2, z, { n: 8 }); s.kasten('hellgrau', .15, .012, .06, x, H - .006, z).kasten('grau', .13, .05, .04, x, y + .09, z); }
    }
    // Lager der Terminals; die Arme selbst baut terminals.js
    for (const t of TERMINALS) if (t.raum === raum) { const x = t.x - 4.25, z = (t.z - (k > 0 ? 5 : SPIEGEL - 5)) * k * k, v = t.vorn; for (const d of [-.1, .1]) s.dazu('hellgrau', lagerG, x + d, ya + .015, z, 0, v > 0 ? -PI / 2 : PI / 2, -.75); s.zyl('geraet', .078, .176, x, ya, z, { rz: PI / 2, n: 28 }).kasten('geraet', .12, .1, .13, x, ya + .045, z); }
    for (const z of [2.9, -3.3]) s.kasten('alu', 6.9, .13, .15, 0, y + .005, z * k).kasten('hellgrau', 6.9, .01, .155, 0, y - .04, z * k); // Querträger
    // Beamer unter dem vorderen Querträger
    const bx = -.5, bz = 2.93 * k; for (const d of [-.05, .05]) s.zyl('hellgrau', .015, .6, d, 2.88, 2.9 * k, { n: 8 });
    s.kasten('grau', .3, .012, .2, bx, y - .075, bz).kasten('grau', .04, .16, .012, bx - .17, y - .04, bz).kasten('grau', .04, .16, .012, bx + .17, y - .04, bz).dazu('weiss', gebogen(.37, .115, .3, 8, 4, (a, b) => ({ z: -.02 * a * a, sx: 1 - .05 * b * b })), bx, y - .15, bz, 0, k > 0 ? 0 : PI, 0);
    s.kasten('bildschirm', .075, .06, .012, bx - .09, y - .14, bz + .148 * k).zyl('schwarz', .026, .02, bx - .09, y - .14, bz + .155 * k, { rx: PI / 2, n: 18 }); for (let i = 0; i < 6; i++) s.kasten('grau', .008, .07, .006, bx + .08 + i * .014, y - .15, bz + .143 * k);
    s.rohr('schwarz', [[bx + .05, y - .1, bz - .15 * k], [bx + .02, y - .22, bz - .16 * k], [bx + .1, y - .2, bz - .2 * k], [bx + .16, y + .1, bz - .1 * k], [bx + .2, y + .13, bz]], .007, 6).rohr('schwarz', [[bx - .02, y - .1, bz - .15 * k], [bx - .08, y - .24, bz - .17 * k], [bx + .03, y - .19, bz - .22 * k], [bx + .1, y + .1, bz - .1 * k]], .005, 5);
    for (const [dx, dz] of [[.6, 0], [-1.1, -1.8], [1.3, 1.6]]) s.dazu('weiss', new THREE.CylinderGeometry(.05, .06, .035, 20), dx, H - .018, dz * k); s.kasten('hellgrau', .09, .06, .06, .35, H - .06, .9 * k).zyl('hellgrau', .006, .28, .45, H - .1, .9 * k, { rz: PI / 2, n: 6 });
  },
  projektorwagen(s, { b, t }) { // Rollwagen mit Overheadprojektor (Foto 120022)
    for (const x of [-1, 1]) { s.kasten('weiss', .02, .62, t, x * (b / 2 - .01), .45, 0); for (const z of [-1, 1]) rolle(s, x * (b / 2 - .05), z * (t / 2 - .05), 'taupe', .045); }
    s.kasten('weiss', b, .02, t, 0, .13, 0).kasten('alu', b, .02, .02, 0, .75, t / 2 - .01).kasten('alu', b, .02, .02, 0, .75, -t / 2 + .01).kasten('weiss', b - .04, .55, .012, 0, .43, t / 2 - .006).kasten('weiss', b - .04, .02, t - .02, 0, .45, 0);
    s.kasten('taupe', b - .12, .2, t - .1, 0, .56, 0).kasten('hellgrau', b - .16, .05, t - .16, 0, .68, 0).kasten('papier', .3, .003, .29, -.02, .707, 0).zyl('taupe', .018, .45, b / 2 - .12, .9, -t / 2 + .12, { n: 12 }).kasten('hellgrau', .17, .09, .3, .08, 1.15, -.02, .1, .5).kasten('bildschirm', .12, .1, .01, .02, 1.17, .13, -.5, .5).rohr('grau', [[b / 2 - .1, .5, -t / 2 + .1], [b / 2, .3, -t / 2 - .05], [b / 2 + .1, .02, -t / 2 - .1], [.1, .01, -t / 2 - .15]], .006, 5);
  },
  arbeitsplatte(s, { b, t }) {
    s.kasten('platte', b, .03, t, 0, .735, 0).kasten('kante', b, .03, .012, 0, .735, t / 2 + .004); for (const x of [-b / 2 + .04, -.8, .8, b / 2 - .04]) s.kasten('weiss', .03, .72, t - .06, x, .36, 0);
    for (const x of [b / 2 - .3, .4]) { s.kasten('schrank', .42, .6, .55, x, .38, 0); for (let i = 0; i < 4; i++) s.kasten('schrank', .4, .135, .015, x, .15 + i * .148, .28).kasten('metall', .12, .01, .015, x, .19 + i * .148, .292); }
    const y = .75; for (const [x, w] of [[-1.5, .15], [.9, -.1]]) { s.kasten('schwarz', .56, .34, .03, x, y + .31, -.12, -.06, w).kasten('bildschirm', .53, .31, .004, x, y + .312, -.1, -.06, w).kasten('schwarz', .05, .16, .04, x, y + .08, -.15).kasten('schwarz', .24, .012, .18, x, y + .006, -.14).kasten('schwarz', .44, .018, .14, x, y + .01, .14).dazu('schwarz', new THREE.SphereGeometry(.033, 10, 6).scale(.8, .5, 1.3), x + .3, y + .005, .14); }
    s.kasten('weiss', .42, .3, .4, -.35, y + .15, -.1).kasten('kante', .4, .012, .02, -.35, y + .23, .105).kasten('schwarz', .1, .03, .003, -.24, y + .27, .101); // Drucker
    s.kasten('schwarz', .34, .016, .24, 1.75, y + .008, .05, 0, .2).kasten('bildschirm', .34, .22, .008, 1.77, y + .11, -.09, -.3, .2); s.zyl('petrol', .035, .2, .3, y + .1, .1).zyl('schwarz', .036, .03, .3, y + .21, .1).zyl('petrol', .04, .12, .16, y + .06, .16);
    for (let i = 0; i < 6; i++) s.kasten('papier', .21, .003 + i % 3 * .004, .297, zw(-2.05, 2.05), y + .003, zw(-.12, .15), 0, zw(-.5, .5)); s.kasten('karton', .3, .05, .22, 2.15, y + .025, -.1, 0, .1).kasten('rot', .24, .03, .32, 2.12, y + .065, -.08, 0, -.1);
    s.kasten('schwarz', .16, .05, .2, -.95, y + .03, .05, 0, .3).kasten('schwarz', .05, .035, .2, -.99, y + .07, .05, 0, .3); // Telefon
  },
  schreibtisch(s, { b, t }) { // Fotos 120528, 120543: Bildschirme, schwarze Geräte, grünes Kabel, bunte Ablagen
    s.kasten('platte', b, .028, t, 0, .738, 0); for (const v of [-1, 1]) s.kasten('taupe', .05, .7, .05, v * (b / 2 - .08), .36, 0).kasten('taupe', .05, .03, t - .06, v * (b / 2 - .08), .02, 0); s.kasten('weiss', b - .2, .35, .016, 0, .52, .32);
    const y = .752; for (const [x, w] of [[-.42, -.12], [.21, .12]]) s.kasten('schwarz', .6, .36, .03, x, y + .3, .18, .06, w).kasten('bildschirm', .57, .33, .004, x, y + .302, .163, .06, w).kasten('schwarz', .05, .15, .04, x, y + .07, .2).kasten('schwarz', .24, .012, .18, x, y + .006, .18);
    s.kasten('schwarz', .44, .018, .14, -.1, y + .01, -.12).kasten('schwarz', .44, .018, .14, -.05, y + .012, -.3, 0, .12); for (let i = 0; i < 7; i++) s.rohr('weiss', [[zw(-.2, .3), y + .006, zw(-.1, .1)], [zw(-.2, .3), y + .02, zw(-.1, .1)], [zw(-.2, .3), y + .008, zw(-.2, .1)], [zw(-.2, .4), y + .006, zw(-.1, .15)]], .003, 4);
    for (let i = 0; i < 3; i++) s.kasten('schwarz', .1, .13, .3, .53 + i * .112, y + .066, .16).kasten('anthrazit', .07, .004, .24, .53 + i * .112, y + .134, .16); s.rohr('gruen', Array.from({ length: 22 }, (_, i) => [.62 + Math.cos(i * .7) * (.11 + .01 * Math.sin(i * 3)), y + .006 + i * .0008, -.2 + Math.sin(i * .7) * .09]), .005, 5).rohr('gruen', [[.73, y + .01, -.2], [.8, y + .01, 0], [.72, y + .06, .02]], .005, 5);
    ['rot', 'gelb', 'gruen'].forEach((m, i) => s.kasten(m, .26, .012, .3, -.66, y + .006 + i * .05, -.2).kasten(m, .012, .04, .3, -.53, y + .025 + i * .05, -.2).kasten(m, .012, .04, .3, -.79, y + .025 + i * .05, -.2)); for (let i = 0; i < 4; i++) s.kasten('papier', .21, .004, .297, zw(-.5, .3), y + .003, zw(-.3, 0), 0, zw(-.6, .6));
    s.kasten('schrank', .4, .52, .5, b / 2 - .3, .32, .05);
  },
  rolltisch(s, { b, t, belegt }) {
    platte(s, b, t, .75, .026); s.kasten('platte', b - .1, .022, t - .1, 0, .315, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) { s.kasten('rahmen', .035, .68, .035, x * (b / 2 - .035), .4, z * (t / 2 - .035)); rolle(s, x * (b / 2 - .035), z * (t / 2 - .035), 'taupe'); }
    for (const z of [-1, 1]) s.kasten('rahmen', b - .07, .035, .025, 0, .7, z * (t / 2 - .035)); for (const x of [-1, 1]) s.kasten('rahmen', .025, .035, t - .07, x * (b / 2 - .035), .7, 0);
    const y = .752;
    if (belegt === 'kisten') { for (let j = 0; j < 3; j++) for (let i = 0; i < 6 + j % 2; i++) s.kasten('schwarz', .21, .02, .3, -.55 + j * .24, y + .011 + i * .023, -.1, 0, zw(-.03, .03)); s.kasten('karton', .34, .008, .24, .42, y + .004, .1); for (const [bx, bz, x, z] of [[.34, .01, .42, -.02], [.34, .01, .42, .22], [.01, .24, .25, .1], [.01, .24, .59, .1]]) s.kasten('karton', bx, .07, bz, x, y + .035, z); for (let i = 0; i < 7; i++) s.kasten('schwarz', .012, .1, .17, .29 + i * .042, y + .055, .1, 0, 0, -.35); s.kasten('karton', .36, .24, .3, -.4, .45, 0).kasten('schwarz', .3, .06, .32, .3, .36, 0); }
    if (belegt === 'drehteller') drehtisch(s, y); // alles, was sich dort bewegt, steht in drehscheibe.js
    if (belegt === 'kartons') { s.kasten('karton', .42, .34, .34, -.5, .5, 0).kasten('hellgrau', .4, .02, .3, .1, .336, 0).kasten('schwarz', .38, .05, .28, .1, .37, 0).kasten('papier', .3, .1, .22, .5, .38, 0).kasten('karton', .3, .16, .2, -.5, y + .08, .12, 0, .1).kasten('schwarz', .3, .014, .22, -.05, y + .007, .05, 0, .2).kasten('hellgrau', .26, .05, .2, .35, y + .025, -.1).kasten('papier', .21, .004, .3, .6, y + .002, .1, 0, .3); }
    if (belegt === 'vakuum') { // Vakuumpumpe mit Rezipient (Foto 121959)
      s.kasten('alu', b, .035, .03, 0, .735, t / 2 + .012); s.zyl('hellgrau', .072, .18, -.52, y + .1, 0, { rz: PI / 2, n: 24 }).zyl('schwarz', .068, .02, -.615, y + .1, 0, { rz: PI / 2, n: 24 }).kasten('pumpe', .2, .17, .16, -.34, y + .1, 0).kasten('metall', .16, .13, .13, -.18, y + .07, 0).kasten('pumpe', .42, .02, .15, -.36, y + .012, 0); for (let i = 0; i < 8; i++) s.kasten('hellgrau', .006, .14, .14, -.25 + i * .02, y + .075, 0); s.zyl('schwarz', .045, .09, -.18, y + .18, 0).zyl('schwarz', .04, .025, -.33, y + .24, .03, { rx: PI / 2 }).zyl('papier', .034, .027, -.33, y + .24, .032, { rx: PI / 2 }).kasten('schwarz', .1, .02, .03, -.42, y + .22, 0);
      s.zyl('schwarz', .13, .015, .3, y + .05, -.05, { n: 32 }).zyl('schwarz', .06, .045, .3, y + .022, -.05); s.zyl('glocke', .1, .16, .3, y + .14, -.05, { n: 28, offen: true }).dazu('glocke', new THREE.SphereGeometry(.1, 24, 10, 0, 7, 0, PI / 2), .3, y + .22, -.05).zyl('glocke', .018, .04, .3, y + .335, -.05);
      s.rohr('orange', [[-.3, y + .2, .05], [-.1, y + .12, .22], [.1, y + .014, .28], [.05, y + .014, .1], [.2, y + .02, .04], [.28, y + .03, -.04]], .013, 8).rohr('orange', [[-.4, y + .014, .28], [-.2, y + .014, .2], [-.05, y + .014, .3], [.2, y + .014, .3]], .013, 8).rohr('schwarz', [[-.6, y + .08, 0], [-.7, y + .01, -.15], [-.3, y + .006, -.28], [.1, y + .006, -.22], [.5, y + .006, -.28]], .006, 5);
      s.kasten('schwarz', .26, .07, .17, .6, y + .035, -.15, 0, .2).kasten('papier', .2, .004, .15, .6, y + .073, -.15, 0, .2).kasten('schwarz', .3, .06, .13, .6, y + .03, .18).kasten('petrol', .28, .03, .1, .6, y + .055, .18).kasten('hellgrau', .22, .02, .14, -.6, y + .01, .27); s.rohr('hellgrau', Array.from({ length: 26 }, (_, i) => [.3 + Math.cos(i * .5) * .14, .34 + i * .0012, Math.sin(i * .5) * .14]), .008, 6);
    }
    if (belegt === 'netzteil') { s.kasten('schwarz', .24, .09, .28, -.4, y + .05, 0).kasten('rot', .242, .085, .03, -.4, y + .05, .14).kasten('bildschirm', .08, .03, .004, -.44, y + .065, .157); for (let i = 0; i < 4; i++) s.zyl(['rot', 'blau', 'gelb', 'schwarz'][i], .009, .02, -.36 + i * .028, y + .035, .165, { rx: PI / 2 }); s.kasten('hellgrau', .12, .11, .05, .05, y + .06, -.05).zyl('metall', .06, .02, .18, y + .13, -.05, { rx: PI / 2, n: 24 }).kasten('hellgrau', .16, .03, .1, .1, y + .015, .18).kasten('schwarz', .15, .03, .1, .45, y + .015, .1, 0, .3); for (const m of ['rot', 'blau', 'schwarz']) s.rohr(m, [[-.33, y + .035, .17], [zw(-.25, -.1), y + .008, zw(.2, .28)], [zw(-.05, .1), y + .008, zw(.05, .2)], [.05, y + .06, -.02]], .004, 5); }
  },
  regal(s, { b, t }) {
    for (const v of [-1, 1]) s.kasten('weiss', .022, 2.08, t, v * (b / 2 - .011), 1.04, -t / 2 + .21); const h = [.06, .42, .78, 1.13, 1.48]; for (const y of h) s.kasten('weiss', b - .04, .022, t - .02, 0, y, 0); s.kasten('weiss', b, 2.05, .01, 0, 1.03, t / 2 - .005); s.kasten('weiss', b, .3, .02, 0, .2, -t / 2 + .02);
    const M = ['rot', 'schwarzrot', 'petrol', 'weiss', 'schwarz', 'gruen', 'karton', 'hellgrau', 'blau', 'papier', 'orange'];
    for (const [k, H, D] of [[1, .24, .17], [2, .25, .18]]) for (let x = -b / 2 + .05; x < b / 2 - .07;) { const w = zw(.012, .042); buch(s, x + w / 2, h[k] + .012, -.02 + zw(-.01, .01), w - .002, H + zw(-.05, .03), D, aus(M)); x += w; }
    for (let i = 0; i < 9; i++) { const m = ['weiss', 'weiss', 'blau', 'papier', 'rot', 'weiss', 'gelb', 'gelb', 'gruen'][i]; buch(s, -b / 2 + .1 + i * .083, h[3] + .012, -.02, .078, .315, .28, m); } s.kasten('gelb', .22, .12, .2, .44, h[3] + .072, -.04);
    for (let i = 0; i < 8; i++) s.kasten(aus(['papier', 'schwarzrot', 'karton', 'rot', 'petrol']), .28, .022, .3, -.4, h[4] + .023 + i * .023, -.02, 0, zw(-.1, .1)); s.kasten('karton', .3, .2, .26, -.05, h[4] + .11, 0); for (let i = 0; i < 9; i++) s.kasten(aus(['papier', 'papier', 'gruen']), .26, .018, .3, .35, h[4] + .02 + i * .019, -.02, zw(-.03, .03), zw(-.15, .15));
  },
  waschbecken(s, m, raum) {
    if (raum === 'A315') { s.kasten('papier', .95, 1.25, .012, 0, 1.0, .006); for (let i = 0; i <= 6; i++) s.kasten('hellgrau', .003, 1.25, .002, -.475 + i * .158, 1, .013); for (let i = 0; i <= 8; i++) s.kasten('hellgrau', .95, .003, .002, 0, .375 + i * .156, .013); } else s.kasten('grau', .75, 3.18, .012, .02, 1.59, .006);
    const w = 'weiss', y = .8; s.kasten(w, .46, .03, .36, 0, y - .1, .2).kasten(w, .46, .16, .035, 0, y, .37).kasten(w, .46, .22, .035, 0, y + .03, .03).kasten(w, .035, .16, .36, -.215, y, .2).kasten(w, .035, .16, .36, .215, y, .2);
    s.zyl('chrom', .02, .1, 0, 1.07, .06, { rx: PI / 2 }).rohr('chrom', [[0, 1.07, .1], [0, 1.09, .18], [0, 1.03, .24]], .01, 8).zyl('chrom', .02, .16, 0, .62, .2).rohr('chrom', [[0, .56, .2], [0, .5, .16], [0, .52, .05], [0, .52, 0]], .018, 8);
    s.kasten('weiss', .24, .34, .12, .32, 1.5, .07).kasten('papier', .2, .05, .08, .32, 1.32, .08).kasten('weiss', .09, .22, .09, -.22, 1.32, .06); if (raum === 'A315') { s.kasten('gruen', .24, .36, .1, 0, 1.62, .05).zyl('papier', .04, .16, -.05, 1.6, .11).zyl('papier', .04, .16, .05, 1.6, .11); s.kasten('papier', .3, .2, .004, -.3, 1.62, .004); }
    s.zyl('hellgrau', .14, .38, -.42, .19, .22, { r2: .16, n: 20 });
  },
  kabelstaender(s, { farbe }) { // zwei Leisten mit Steckern, auf jeder Seite eine Farbe (Foto 120543)
    this.fuenfstern(s); s.zyl('metall', .014, .95, 0, .87, 0); const [a, c] = farbe === 'rotblau' ? ['rot', 'blau'] : ['blau', 'petrol'], Y = 1.36; for (let j = 0; j < 3; j++) s.kasten('holz', .4, .045, .03, 0, Y - j * .1, 0);
    for (const [v, m] of [[-1, a], [1, c]]) for (let j = 0; j < 3; j++) for (let i = 0; i < 10; i++) { const x = -.18 + i * .04, y = Y - j * .1, z = v * (.05 + j * .018); s.kasten(m, .013, .016, .05, x, y + .006, v * .04); s.rohr(m, [[x, y, v * .06], [x, y - .03, z + v * .02], [x + zw(-.012, .012), y - .35, z + zw(-.012, .012)], [x + zw(-.03, .03), y - zw(.6, .95), z + zw(-.02, .02)]], .0032, 4); }
  },
  koffer(s, { b, t }) { s.kasten('schwarz', b, .2, t, 0, .13, 0).kasten('schwarz', b + .01, .03, t + .01, 0, .24, 0).kasten('schwarz', b, .1, t, 0, .31, 0).kasten('anthrazit', .14, .02, .03, 0, .24, -t / 2 - .02); for (const v of [-1, 1]) s.kasten('anthrazit', .06, .07, .02, v * .15, .24, -t / 2 - .006); },
  leiter(s) { // Aluleiter an der Schrankschiene (Foto 121203)
    for (const z of [-.2, .2]) { s.kasten('alu', .062, 2.62, .024, 0, 1.32, z).kasten('schwarz', .066, .04, .03, 0, .02, z).rohr('schwarz', [[-.01, 2.62, z], [-.02, 2.7, z], [-.07, 2.72, z], [-.1, 2.66, z]], .012, 7); for (let i = 0; i < 9; i++) s.kasten('schwarz', .03, .022, .026, 0, .3 + i * .27, z); }
    for (let i = 0; i < 9; i++) s.kasten('alu', .034, .026, .38, 0, .3 + i * .27, 0); s.kasten('blau', .064, .34, .002, 0, 1.95, .213).kasten('blau', .002, .34, .02, .032, 1.95, .2).kasten('papier', .002, .22, .01, .0335, 1.95, .2);
  },
  loescher(s) { s.zyl('rot', .075, .42, 0, .56, 0, { n: 20 }).dazu('rot', new THREE.SphereGeometry(.075, 18, 8, 0, 7, 0, PI / 2), 0, .77, 0).zyl('schwarz', .025, .06, 0, .87, 0).kasten('schwarz', .03, .02, .14, 0, .91, .03).rohr('schwarz', [[0, .87, 0], [.08, .84, .02], [.1, .6, .02], [.09, .42, .02]], .011, 7).kasten('papier', .1, .16, .002, 0, .58, .0755); },
  medienzelle(s, { b, t, belegt }) {
    s.kasten('kante', b, .92, t, 0, .46, 0).kasten('platte', b + .02, .03, t + .06, 0, .935, 0).kasten('kante', b + .024, .02, t + .064, 0, .912, 0);
    for (const v of [-1, 1]) for (const q of [-1, 1]) { s.kasten('weiss', b / 2 - .06, .16, .01, q * b / 4, .81, v * (t / 2 + .003)).kasten('weiss', b / 2 - .06, .5, .01, q * b / 4, .42, v * (t / 2 + .003)); for (let i = 0; i < 4; i++) s.kasten('papier', .075, .075, .012, q * b / 4 - .16 + i * .085, .81, v * (t / 2 + .01)).zyl('hellgrau', .024, .004, q * b / 4 - .16 + i * .085, .81, v * (t / 2 + .017), { rx: PI / 2 }); s.kasten('schwarz', .05, .05, .012, q * b / 4 + .22, .81, v * (t / 2 + .01)); }
    for (const v of [-1, 1]) s.kasten('weiss', .01, .75, t - .08, v * (b / 2 + .003), .45, 0); for (const x of [-.45, .45]) { s.zyl('hellgrau', .018, .12, x, 1.01, 0).kasten('hellgrau', .22, .025, .025, x, 1.07, 0, 0, .7); for (const v of [-1, 1]) s.zyl('gelb', .022, .05, x + v * .08 * Math.cos(.7), 1.11, -v * .08 * Math.sin(.7)).zyl('messing', .008, .06, x + v * .13 * Math.cos(.7), 1.07, -v * .13 * Math.sin(.7), { rz: PI / 2, ry: .7 }); }
    // Gashähne und Druckluft an den Stirnseiten (Foto 122004)
    for (const v of [-1, 1]) { const x = v * (b / 2 + .012); s.zyl('orange', .017, .07, x + v * .03, .84, -.09, { rz: PI / 2, n: 14 }).zyl('chrom', .02, .02, x, .84, -.09, { rz: PI / 2, n: 14 }); for (const [y, z] of [[.84, .04], [.76, -.03], [.76, .06]]) s.zyl('weiss', .021, .02, x, y, z, { rz: PI / 2, n: 16 }).zyl('chrom', .012, .03, x, y, z, { rz: PI / 2, n: 12 }); }
    if (belegt === 'folie') { // blaue Schutzfolie mit Anleitung, Ventilteile, Flasche
      s.dazu('folie', gebogen(.62, .5, .01, 16, 12, (x, y) => ({ z: .012 + .01 * Math.sin(x * 5 + y * 3) * Math.cos(y * 4 - x) - .06 * Math.max(0, Math.abs(y) - .74) * 3, sx: 1 - .06 * y })), -.58, .957, 0, -PI / 2, 0, .12).kasten('papier', .3, .003, .21, -.6, .982, .0, 0, .3).kasten('petrol', .13, .004, .09, -.16, .954, .02, 0, .4);
      for (const [x, z, r] of [[.42, .02, .06], [.58, -.07, .055], [.7, .06, .065], [.55, .09, .045]]) s.zyl('metall', r, .012, x, .958, z, { n: 26 }).zyl('schwarz', r * .7, .014, x, .962, z, { n: 22 }).zyl('chrom', r * .35, .03, x, .972, z, { n: 16 }); s.zyl('weiss', .032, .13, .3, 1.015, .05, { n: 18 }).zyl('weiss', .012, .04, .3, 1.1, .05);
    }
  },
  labortisch(s, { b, t }) { platte(s, b, t, .75, .03); for (const x of [-1, 1]) for (const z of [-1, 1]) s.kasten('rahmen', .04, .72, .04, x * (b / 2 - .04), .36, z * (t / 2 - .04)); for (const z of [-1, 1]) s.kasten('rahmen', b - .1, .04, .025, 0, .7, z * (t / 2 - .04)); for (const x of [-1, 1]) s.kasten('rahmen', .025, .04, t - .1, x * (b / 2 - .04), .7, 0); },
  kabelwand(s, { b }, raum, ziel) { // entzerrtes Foto 121959, davor Hakenleisten und Schwamm als Körper
    haengen(ziel, raum, bildmat('assets/bilder/kabelwand.webp', raum, { transparent: true, depthWrite: false, roughness: .7 }), 11.7, .825, 'S', 7.75, b, 1.65, .012);
    // s zeigt nach Süden: links im Bild ist +x
    for (const [x, l] of [[.74, .56], [-.63, .72]]) { s.kasten('alu', l, .03, .004, x, 1.6, -.016).kasten('alu', l, .004, .05, x, 1.585, -.04); for (let i = 0; i < l / .028; i++) s.kasten('schwarz', .012, .012, .05, x - l / 2 + .014 + i * .028, 1.594, -.045, .25); }
    s.kasten('alu', .42, .012, .09, 1.14, 1.53, -.05).kasten('karton', .25, .07, .07, 1.26, 1.57, -.05);
  },
  holzplatte(s) { // Spanplatte mit durchsichtigem Schlauch, der ein schmales Dreieck bildet (Fotos 122714, 122021)
    const w = -.09, auf = (x, y, d = .03) => [x, .87 + (y - .87) * Math.cos(w) - d * Math.sin(w), .12 + (y - .87) * Math.sin(w) + d * Math.cos(w)]; s.kasten('span', .95, 1.75, .02, 0, .87, .12, w);
    const links = [[.26, 1.6], [.16, 1.2], [.05, .75], [-.04, .36], [-.1, .13]], rechts = [[.31, 1.6], [.39, 1.35], [.42, 1.05], [.37, .68], [.2, .33], [-.05, .13]];
    for (const l of [links, rechts]) s.rohr('schlauch', l.map(([x, y]) => auf(x, y)), .0125, 10);
    for (const [x, y, g] of [[.255, 1.57, .2], [.315, 1.57, -.3], [.16, 1.2, .22], [.41, 1.2, -.15], [.05, .75, .24], [.385, .75, .25], [-.075, .2, .2], [.02, .19, .9]]) { const o = auf(x, y); s.zyl('metall', .0165, .02, ...o, { rx: w, rz: -g, n: 16 }).kasten('schwarz', .045, .012, .02, ...auf(x + .012, y, .022), w, 0, g); }
    s.kasten('holz', .5, .022, .02, ...auf(.12, .2, .02), w, 0, .42).kasten('metall', .05, .1, .004, ...auf(-.1, .1, .02), w).zyl('schwarz', .012, .022, ...auf(.14, .82, 0), { rx: Math.PI / 2 + w, n: 14 });
  },
  gaerballon(s) { // Glasballon kopfüber in zwei Spanplatten, dahinter ein roter Rahmen (Foto 122714)
    const loch = (b, t, r, y) => { const f = new THREE.Shape([[-b / 2, -t / 2], [b / 2, -t / 2], [b / 2, t / 2], [-b / 2, t / 2]].map(p => new THREE.Vector2(...p))); f.holes.push(new THREE.Path().absarc(0, 0, r, 0, 7)); return s.dazu('span', new THREE.ExtrudeGeometry(f, { depth: .019, bevelEnabled: false, curveSegments: 40 }), 0, y + .019, 0, PI / 2, 0, 0); };
    loch(.52, .48, .165, .44); loch(.58, .52, .172, .78);
    for (const x of [-1, 1]) for (const z of [-1, 1]) { s.kasten('schwarz', .03, .44, .03, x * .22, .22, z * .19); s.zyl('metall', .008, .008, x * .2, .463, z * .2, { n: 6 }).zyl('metall', .008, .008, x * .235, .463, z * .15, { n: 6 }).zyl('metall', .006, .003, x * .22, .801, z * .2, { n: 8 }); }
    for (const [x, z] of [[-1, 1], [-1, -1], [1, -1]]) s.kasten('holz', .055, .32, .07, x * .225, .62, z * .19);
    const prof = [[.018, .33], [.02, .39], [.06, .42], [.13, .45], [.185, .52], [.208, .6], [.21, .68], [.19, .75], [.165, .8], [.13, .842], [.09, .863], [.06, .866], [.045, .858], [.0005, .85]].map(([x, y]) => new THREE.Vector2(x, y));
    s.dazu('ballon', new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(46), 48)).zyl('chrom', .02, .03, 0, .335, 0).rohr('schlauch', [[0, .32, 0], [.02, .24, .02], [.06, .2, .05]], .007, 7);
    s.kasten('schwarzrot', .62, .03, .03, -.03, .78, -.3).kasten('rotlack', .62, .03, .03, -.03, .81, -.3).kasten('rotlack', .03, .03, .5, .3, .83, -.05).kasten('rotlack', .03, .8, .03, .3, .42, .18).kasten('schwarz', .034, .02, .034, .3, .83, .2).kasten('schwarz', .034, .02, .034, .3, .83, -.3);
  },
  stangen(s, { b }) { // Gestängehalterung an der Ostwand von A315 (Fotos 120535, 120554): Die Wand ist z = 0, links (-x) liegt die Tür zum Flur, rechts die Ecke
    s.kasten('holz', b, .03, .15, 0, .9, .075).kasten('holz', b, .1, .018, 0, .965, .009).kasten('holz', b, .03, .15, 0, .3, .075).kasten('holz', b, .02, .2, 0, .012, .1); for (const x of [-b / 2 + .012, .02, b / 2 - .012]) s.kasten('holz', .022, .9, .13, x, .45, .068); // Lochleisten, Bodenbrett, Stützen
    const stange = (x, z, l, m = 'alu', R = .006, k = 0, d = 0) => s.zyl(m, R, l, x + k * l / 2, l / 2 + .022, z + d * l / 2, { n: 9, rz: -k, rx: d }), l = -b / 2;
    for (let i = 0; i < 14; i++) stange(l + .045 + i * .033, .045 + i % 2 * .055, [.96, .93, .99, .95, .97, .93, .98][i % 7], i % 4 === 2 ? 'metall' : 'alu', i % 5 === 3 ? .008 : .006, zw(-.006, .006)); // kurze neben der Tür
    for (let i = 0; i < 19; i++) stange(l + .52 + i % 10 * .032, .038 + Math.floor(i / 10) * .055 + i % 2 * .014, [1.18, 1.15, 1.2, 1.17, 1.02, 1.19, 1.16][i % 7], i % 3 ? 'alu' : 'metall', i % 6 === 1 ? .0075 : .006, zw(-.006, .006)); // dicht an dicht die mittleren
    [[.86, 1.5], [.89, 1.74], [.915, 1.28], [.94, 1.98], [.965, 1.72], [.99, 1.5], [1.015, 1.74], [1.04, 1.3]].forEach(([x, h], i) => stange(l + x, .045 + i % 2 * .06, h, i % 3 ? 'alu' : 'metall', i === 3 ? .008 : .0062, .008 * (i % 3 - 1), -.012)); // die langen zur Ecke hin
    stange(l + 1.06, .12, 1.36, 'geraet', .005); for (const [x, z, h, t] of [[1.085, .05, 1.4, .03], [1.12, .06, 1.33, .026]]) { s.kasten('papier', t, h, .008, l + x, h / 2 + .022, z); for (let i = 0; i < h / .04 - 1; i++) s.kasten('schwarz', i % 5 ? t * .5 : t * 1.01, .02, .0085, l + x + (i % 5 ? (i % 2 ? .25 : -.25) * t : 0), .042 + i * .04, z); } // schwarz-weiß geteilte Maßstäbe
    s.kasten('papier', .022, 1.38, .006, l + 1.1, .712, .115); for (let i = 0; i < 68; i++) s.kasten('schwarz', i % 5 ? .008 : .016, .002, .0065, l + 1.103, .05 + i * .02, .115); for (let i = 0; i < 4; i++) s.kasten('dunkelholz', .022, .78, .03, l + .74 + i * .04, .412, .172);
  },
  kabelleiste(s, { b }) { // Hakenleiste mit Netzkabeln an der Ostwand von A315 (Foto 121406): Die Wand ist z = 0, links (-x) liegt die Tür zu A314
    s.kasten('leiste', b, .2, .02, 0, 2.055, .01).kasten('hellgrau', b - .03, .034, .012, .005, 2.066, .026); for (let i = 0; i < 26; i++) { const x = -b / 2 + .035 + i * (b - .06) / 25; s.kasten('hellgrau', .009, .009, .05, x, 2.066, .054).kasten('hellgrau', .009, .022, .006, x, 2.076, .079); }
    const X = r => r - .05 - b / 2, stecker = (x, y, z, m, k) => { if (k) s.zyl(m, .0185, .03, x, y - .018, z, { r2: .012, n: 12 }).zyl('metall', .0024, .019, x - .0095, y - .042, z, { n: 6 }).zyl('metall', .0024, .019, x + .0095, y - .042, z, { n: 6 }); else s.kasten(m, .026, .05, .019, x, y - .024, z); }; // Schutzkontaktstecker oder Gerätestecker
    // Ein Kabel hängt in der Mitte gefaltet über dem Haken: x ab der Nordwand, Unterkanten der beiden Enden
    const kabel = (m, r, y0, y1, dick = .0042, k = 0) => { const x = X(r) + zw(-.007, .007), z = .058 + zw(-.012, .012), w = () => zw(-.014, .014), t = 2.071 + dick, h = f => 2 - f * (2 - Math.max(y0, y1)); s.rohr(m, [[x - .012 + w(), y0, z - .012], [x - .012 + w(), h(.8), z + w() / 2], [x - .01 + w(), h(.45), z - w() / 3], [x - .008, 2.02, z], [x - .003, t, z], [x + .005, t, z], [x + .009, 2.02, z], [x + .011 + w(), h(.5), z + w() / 3], [x + .012 + w(), h(.85), z + w() / 2], [x + .014 + w(), y1, z + .008]], dick, 5); if (k >= 0) { stecker(x - .012, y0, z - .012, m, 1); stecker(x + .014, y1, z + .008, m, k); } };
    kabel('schwarz', .1, .92, .9); kabel('schwarz', .13, .52, .95, .0036, 1); kabel('schwarz', .155, .97, .93, .0036); // einzelne lange neben der Tür
    s.rohr('schwarz', [[X(.2), 2.075, .058], [X(.196), 1.7, .05], [X(.2), 1.2, .046], [X(.203), .9, .045]], .0024, 5).zyl('schwarz', .008, .06, X(.203), .87, .045, { n: 10 }).zyl('rot', .0085, .12, X(.204), .78, .045, { r2: .0075, n: 10 }).zyl('schwarz', .004, .03, X(.205), .705, .045, { r2: .007, n: 8 }); // Tastkopf
    for (const [r, y] of [[.555, 1.02], [.605, 1.0]]) { const x = X(r); s.kasten('schwarz', .045, .32, .042, x, y, .045); for (let i = 0; i < 3; i++) s.zyl('anthrazit', .017, .003, x, y - .1 + i * .085, .067, { rx: PI / 2, n: 16 }); s.rohr('schwarz', [[x, y + .16, .045], [x + .006, 1.6, .05], [x - .004, 2.02, .056], [X(.585), 2.078, .058], [x + .014, 2, .056], [x + .02, 1.5, .06], [x + .026, y - .06, .076], [x + .012, y - .2, .06]], .0045, 5); stecker(x + .012, y - .2, .06, 'schwarz', 1); } kabel('grau', .63, .88, .84, .004); // Steckdosenleisten
    for (const [r, n, u] of [[.81, 5, .74], [.88, 4, .68], [.955, 4, .72], [1.02, 4, .7]]) for (let i = 0; i < n; i++) kabel('schwarz', r + (i - n / 2) * .009, u + zw(-.05, .1), u + zw(-.02, .26), .0044); kabel('schwarz', .91, .42, .72, .0044, 1);
    for (const [r, n, u] of [[1.09, 4, .72], [1.175, 3, .78]]) for (let i = 0; i < n; i++) kabel(i % 2 ? 'hellgrau' : 'weiss', r + (i - n / 2) * .01, u + zw(-.05, .1), u + zw(0, .28), .0042);
    for (const [r, y] of [[.82, .98], [.86, .9], [.9, 1.04], [.97, .95], [1.03, 1.0], [1.1, .96], [1.17, 1.05]]) s.kasten('papier', .016, .028, .0012, X(r) + zw(-.01, .01), y, .083, 0, zw(-.4, .4), zw(-.3, .3)); // Schildchen an den Kabeln
  },
  verbandkasten(s) { s.kasten('orange', .32, .17, .1, 0, .815, .052).kasten('schwarzrot', .322, .006, .102, 0, .825, .052).kasten('papier', .1, .034, .002, 0, .8, .103).kasten('papier', .034, .1, .002, 0, .8, .1032).rohr('schwarz', [[-.05, .9, .055], [-.045, .925, .055], [.045, .925, .055], [.05, .9, .055]], .006, 6); for (const v of [-1, 1]) s.kasten('hellgrau', .03, .03, .006, v * .11, .83, .104); },
  kehrblech(s) { // Kehrblech mit Handfeger unter dem Feuerlöscher (Foto 121406)
    s.kasten('gruen', .24, .004, .22, 0, .022, .02, .1).kasten('gruen', .24, .07, .006, 0, .05, -.088, -.2); for (const v of [-1, 1]) s.kasten('gruen', .005, .05, .21, v * .12, .04, .015, .1); s.kasten('gruen', .13, .018, .03, .18, .062, -.07, 0, .12); s.kasten('holz', .035, .016, .32, .03, .075, .06, -.12, .75, 0).kasten('stoff', .045, .045, .17, -.045, .05, -.02, -.12, .75, 0);
  },
  papierkorb(s) { s.zyl('schwarz', .125, .34, 0, .17, 0, { r2: .155, n: 24, offen: true }).zyl('schwarz', .124, .006, 0, .004, 0, { n: 24 }).zyl('schlauch', .13, .36, 0, .195, 0, { r2: .165, n: 20, offen: true }).zyl('schlauch', .167, .07, 0, .345, 0, { r2: .162, n: 20, offen: true }); for (let i = 0; i < 4; i++) s.kasten('papier', .12, .05, .09, zw(-.05, .05), .08 + i * .03, zw(-.05, .05), zw(-.6, .6), i, zw(-.5, .5)); },
  aufschrank313(s) { // Fotos 122016, 122047: Rad, langes Gehäuse, Tafel mit Messuhren, Skala, Schemel
    const y = 2.06; s.dazu('schwarz', new THREE.TorusGeometry(.17, .022, 8, 32), -1.35, y + .1, .02, PI / 2 - .5, 0, 0).zyl('schwarz', .035, .05, -1.35, y + .1, .02, { rx: -.5 }); for (let i = 0; i < 3; i++) s.kasten('schwarz', .34, .02, .02, -1.35, y + .1, .02, -.5, i * PI / 3, 0);
    s.kasten('anthrazit', .72, .2, .14, -.72, y + .17, .02).kasten('zarge', .74, .012, .16, -.72, y + .275, .02); for (const v of [-1, 1]) s.kasten('schwarz', .05, .07, .12, -.72 + v * .28, y + .035, .02).zyl('metall', .012, .09, -.72 + v * .28 + .05, y + .04, .1, { rz: PI / 2 });
    s.kasten('weiss', .6, .44, .018, .12, y + .32, 0, -.06).kasten('alu', .62, .015, .024, .12, y + .1, .013, -.06).kasten('alu', .62, .015, .024, .12, y + .54, -.013, -.06).kasten('blau', .36, .035, .03, .14, y + .52, .02, -.06); for (const v of [-1, 1]) s.kasten('rot', .022, .13, .02, .14 + v * .025, y + .45, .02, 0, 0, v * .35).kasten('schwarz', .035, .03, .3, .12 + v * .16, y + .015, .02).kasten('schwarz', .02, .09, .02, .12 + v * .16, y + .07, -.02);
    for (const [x, Y] of [[.02, .37], [.25, .33]]) s.zyl('metall', .058, .03, x, y + Y, .035, { rx: PI / 2, n: 30 }).zyl('papier', .05, .032, x, y + Y, .036, { rx: PI / 2, n: 30 }).kasten('schwarz', .003, .04, .002, x + .008, y + Y + .015, .053, 0, 0, -.4).kasten('metall', .16, .012, .012, x, y + Y - .02, .02, 0, 0, .3);
    s.kasten('weiss', 1.0, .075, .012, .98, y + .06, .06, -.5).kasten('hellgrau', 1.0, .01, .09, .98, y + .012, .03); for (let i = 0; i < 9; i++) s.kasten('schwarz', .004, .03, .002, .54 + i * .11, y + .07, .072, -.5);
    s.kasten('schwarz', .46, .03, .05, 1.35, y + .1, -.08, 0, .5, .45).kasten('schwarz', .4, .03, .05, 1.42, y + .06, -.06, 0, -.6, -.1).zyl('schwarz', .1, .02, 1.3, y + .19, -.08, { rx: .9, n: 24 });
    s.zyl('dunkelholz', .16, .028, 1.78, y + .52, 0, { n: 30 }).zyl('schwarz', .05, .05, 1.78, y + .48, 0); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) s.rohr('schwarz', [[1.78 + x * .05, y + .48, z * .05], [1.78 + x * .16, y + .012, z * .16]], .02, 4, false).kasten('schwarz', .06, .012, .06, 1.78 + x * .165, y + .006, z * .165); for (const [a, c] of [[1, 0], [0, 1]]) for (const v of [-1, 1]) s.kasten('schwarz', a ? .22 : .02, .02, a ? .02 : .22, 1.78 + c * v * .11, y + .17, a * v * .11);
  },
  aufschrank314(s) { // Fotos 121426, 121448, 121452, von links nach rechts; der Nullpunkt liegt bei x = 5,4
    const y = 2.06, B = s.basis.clone(), bei = (x, Y, z, f, w = 0, kipp = 0) => { s.basis = B.clone().multiply(new THREE.Matrix4().makeRotationY(w).setPosition(x, y + Y, z)).multiply(new THREE.Matrix4().makeRotationX(kipp)); f(); s.basis = B; };
    bei(-4.98, .15, .1, () => lochstativ(s), .12); s.kasten('schwarz', .13, .035, .16, -4.12, y + .018, .1).kasten('schwarz', 1.1, .012, .1, -2.95, y + .006, .12, 0, .03).kasten('dunkelblech', 1.0, .01, .05, -2.9, y + .017, .1, 0, -.02).kasten('schwarz', .05, .03, .05, -3.2, y + .03, .1);
    s.kasten('klarweiss', .86, .006, .4, -1.75, y + .003, 0); for (const v of [-1, 1]) s.kasten('klarweiss', .86, .19, .006, -1.75, y + .098, v * .2).kasten('klarweiss', .006, .19, .4, -1.75 + v * .43, y + .098, 0); s.kasten('klarweiss', .89, .012, .43, -1.75, y + .196, 0);
    // Experimentiermotor treibt über einen Riemen den kleinen Generator, daneben zwei schwarze Zylinder
    s.kasten('dunkelholz', 1.02, .016, .24, -.38, y + .008, .09); bei(-.7, .016, .08, () => experimentiermotor(s)); for (const x of [0, .085]) s.zyl('schwarz', .023, .085, x, y + .06, .13, { n: 28 }).zyl('schwarz', .03, .004, x, y + .018, .13, { n: 28 });
    { const x = .74, h = .38; s.kasten('eisen', .44, .014, .1, x, y + .007, .1).zyl('eisen', .005, h, x, y + h / 2, .1).kasten('eisen', .3, .007, .007, x, y + h - .012, .1, 0, 0, -.1).kasten('eisen', .012, .05, .006, x, y + h + .01, .1); // Balkenwaage: Schalen hängen an Drahtbügeln
      for (const v of [-1, 1]) { const X = x + v * .145, Y = y + h - .012 - v * .0145, u = Y - .28; s.rohr('eisen', [[X - .055, u, .1], [X - .055, u + .19, .1], [X - .035, u + .235, .1], [X, u + .25, .1], [X + .035, u + .235, .1], [X + .055, u + .19, .1], [X + .055, u, .1]], .0016, 5).zyl('eisen', .0012, .034, X, u + .265, .1, { n: 5 }).zyl('eisen', .062, .006, X, u, .1, { n: 28 }); } }
    s.kasten('schwarz', .035, .13, .13, 1.27, y + .066, .1).kasten('papier', .05, .12, .12, 1.225, y + .06, .1).kasten('schwarz', .16, .008, .16, 1.28, y + .138, .1, 0, 0, .1);
    // Satellitenschüssel an der Wand, davor zwei Vierkantständer und die lange Papierrolle im Karton
    bei(2.27, 0, -.17, () => satschuessel(s), 0, -.1); for (const [x, z, h] of [[2.76, -.13, .98], [2.86, -.12, .94]]) s.kasten('hellgrau', .05, h, .05, x, y + h / 2, z).kasten('schwarz', .052, .012, .052, x, y + h + .006, z).kasten('grau', .1, .012, .16, x, y + .006, z).kasten('schwarz', .006, h - .1, .003, x, y + h / 2, z + .0255);
    s.kasten('karton', 1.62, .136, .136, 2.11, y + .07, .165, 0, .008).kasten('schrank', 1.624, .128, .1385, 2.11, y + .07, .165, 0, .008).kasten('papier', .28, .06, .001, 1.75, y + .08, .2355, 0, .008).zyl('papier', .055, 1.628, 2.11, y + .07, .165, { rz: PI / 2, ry: .008, n: 28 }).zyl('karton', .021, 1.63, 2.11, y + .07, .165, { rz: PI / 2, ry: .008, n: 20 });
  },
  runderTisch(s) { s.zyl('papier', .45, .022, 0, .74, 0, { n: 48 }).zyl('hellgrau', .452, .012, 0, .728, 0, { n: 48 }).zyl('chrom', .035, .7, 0, .37, 0).zyl('chrom', .24, .012, 0, .012, 0, { r2: .1, n: 36 }); },
  abfall(s) { // heller Behälter, dunkler Sack über den Rand gezogen (Foto 123056)
    s.zyl('weiss', .17, .5, 0, .25, 0, { r2: .19, n: 30 }).dazu('sack', new THREE.LatheGeometry([[.188, .3], [.205, .33], [.212, .45], [.206, .58], [.214, .66], [.19, .7], [.12, .69]].map(([x, y]) => new THREE.Vector2(x, y)), 30)).dazu('hellgrau', new THREE.TorusGeometry(.165, .028, 10, 34).rotateX(PI / 2), 0, .715, 0).zyl('schwarz', .15, .006, 0, .69, 0, { n: 26 });
  },
  vitrine(s, { b }, raum, ziel) {
    const x0 = -b / 2, H = 3.1, y0 = .95, y1 = 2.2, g = 1.5; s.kasten('holz', b, y0, .05, 0, y0 / 2, .025).kasten('holz', b, H - y1, .05, 0, (H + y1) / 2, .025); for (const v of [-1, 1]) s.kasten('holz', (b - g) / 2, y1 - y0, .05, v * (b / 2 - (b - g) / 4), (y0 + y1) / 2, .025);
    s.kasten('grau', g, y1 - y0, .006, 0, (y0 + y1) / 2, .004).kasten('glas', g, y1 - y0, .005, 0, (y0 + y1) / 2, .045).kasten('metall', g, .02, .03, 0, y0 + .01, .05).kasten('metall', g, .02, .03, 0, y1 - .01, .05).kasten('metall', .012, y1 - y0, .012, 0, (y0 + y1) / 2, .052);
  },
};
export const baueArt = (s, m, raum, ziel, art = m.art) => ART[art](s, m, raum, ziel);
export function baueMoebel(ziel) {
  const s = {};
  for (const m of MOEBEL) { if (BEWEGLICH.has(m.art) || m.art === 'tafel') continue; /* bauen beweglich.js, pult.js und tafel.js */ const q = s[m.raum] ||= new Sammler(m.raum); q.ort(m.x, m.y || 0, m.z, m.dreh); if (!ART[m.art]) { console.warn('Möbel?', m.art); continue; } ART[m.art](q, m, m.raum, ziel); }
  // Garderobe und Kabel an der Wand in A315
  const q = s.A315; q.ort(1.9, 0, RAEUME.A315.z1, 180); q.kasten('metall', .55, .05, .012, 0, 1.85, .006).kasten('metall', .5, .04, .012, .65, 1.6, .006);
  for (let i = 0; i < 26; i++) kabel(q, i < 18 ? 'schwarz' : 'papier', -.25 + i * .02, 1.86, i < 18 ? zw(.75, 1.15) : zw(1.4, 1.6), .03, .003); for (let i = 0; i < 7; i++) q.rohr('gruen', Array.from({ length: 9 }, (_, k) => [.5 + Math.cos(k * .785) * .09 + i * .004, 1.45 + Math.sin(k * .785) * .13, .03 + i * .003]), .003, 4); q.rohr('schwarz', [[.55, 1.5, .03], [.7, 1.58, .03], [.85, 1.5, .03]], .012, 6).kasten('schwarz', .32, .012, .012, .7, 1.49, .03);
  q.ort(1.95, 0, 10.18, 90); q.kasten('orange', .4, .75, .12, 0, 1.35, .05).kasten('orange', .13, .62, .1, -.24, 1.32, .07, 0, 0, -.12).kasten('orange', .13, .62, .1, .24, 1.32, .07, 0, 0, .12).kasten('schwarz', .35, .55, .24, 0, .29, .18); // Warnjacke, Koffer
  q.ort(6.2, 0, 14.36, 180).kasten('schwarz', .62, .34, .3, 0, .18, .02).kasten('hellgrau', .1, .02, .02, 0, .3, .18); 
  // Oben auf den Hängeschränken: Winkelprofil und ein flaches graues Gestell mit zwei schwarzen Platten. Daneben steht der Wellenkanal (wellenkanal.js), hinter ihm lehnt eine dunkle Platte
  q.ort(0, 2.12, 14.35, 0).kasten('weiss', .05, .27, .006, 6.93, .135, -.03).kasten('hellgrau', .006, .27, .06, 6.905, .135, 0).kasten('hellgrau', .05, .006, .06, 6.96, .266, 0).kasten('grau', .46, .045, .2, 6.46, .0225, 0).zyl('hellgrau', .013, .03, 6.54, .025, -.112, { rx: Math.PI / 2, n: 20 }).zyl('schwarz', .009, .004, 6.54, .025, -.128, { rx: Math.PI / 2, n: 20 }); for (const x of [6.58, 6.32]) q.kasten('schwarz', .17, .008, .19, x, .062, 0, 0, 0, .13).zyl('weiss', .02, .008, x + .08, .078, -.05, { n: 20 });
  q.kasten('schwarz', .69, .19, .008, 5.44, .1, .125, .1, 0, 0);
  for (const n in s) s[n].fertig(ziel);
  // Vitrine: Aushang
  haengen(ziel, 'FLUR', bildmat('assets/bilder/kaenguru.webp', 'FLUR'), 15.55, 1.6, 'W', 8.762, .5, .71, .004);
  const zettel = texturMat(leinwand(256, 360, (g, b, h) => { g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, b, h); g.fillStyle = '#23508a'; g.fillRect(24, 30, 150, 14); g.fillRect(24, 56, 96, 14); g.fillStyle = '#999'; for (let i = 0; i < 12; i++) g.fillRect(24, 112 + i * 18, 130 + (i * 53) % 75, 5); }), 'FLUR'); haengen(ziel, 'FLUR', zettel, 14.85, 1.6, 'W', 8.762, .3, .42, .003);
}
