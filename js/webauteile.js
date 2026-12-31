// Ultraschallbaukasten. Maße in Metern, +x ist die Nullrichtung der langen Schiene.
import * as THREE from 'three';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { lage } from './mechanikteile.js';
import { bild, schrift, drehteil, seiten, quer, ring, reihe } from './nachbau.js';
import { front } from './versuchsaufbau.js';
import { einlage } from './elektrostatik.js';

const { PI, sin, cos } = Math, weiss = '#f9f9f5', blau = '#15528a';
const lineal = (n, start) => front(n * 6, 148, '#d6e5ec', [], g => {
  for (let i = 0; i <= n; i++) {
    g.fillStyle = blau; g.fillRect(i * 6, 65, 1.8, i % 10 ? i % 5 ? 18 : 28 : 39);
    if (!(i % 20) && i && i < n) schrift(g, i + start, i * 6, 42, 29, blau);
  }
  g.fillRect(0, 72, n * 6, 1);
}, { transparent: true, opacity: .8 });
neueMaterialien({
  wewand: { color: '#26262e', roughness: .48 }, wefilz: { color: '#43434b', roughness: 1 },
  weglas: { color: '#d8edf8', transparent: true, opacity: .36, depthWrite: false },
  webuchse: { color: '#2276b3' }, wegruen: { color: '#123c32' }, wehorn: { color: '#2b92db', side: THREE.DoubleSide },
  wezentral: front(430, 760, '#133a35', [
    ...['SNDR1', 'SNDR2', 'EMPFG'].map((t, i) => [t, 92 + i * 123, 92, 23, weiss]),
    ['AUS', 303, 297, 18, weiss], ['I', 293, 335, 21, weiss], ['II', 293, 373, 21, weiss],
    ['ANALOG', 215, 511, 20, weiss], ['OUTPUT', 215, 536, 20, weiss], ['MEKRUPHY', 124, 695, 27, '#65a2cb']
  ], g => { g.strokeStyle = '#65a2cb'; g.lineWidth = 3; g.strokeRect(30, 670, 188, 50); }),
  wewinkel: front(1600, 1600, '#1d1d24', [], g => {
    g.translate(800, 800);
    for (let i = -90; i <= 90; i++) {
      g.save(); g.rotate(i * PI / 180); g.fillStyle = weiss;
      g.fillRect(681, -2, i % 10 ? i % 5 ? 25 : 39 : 55, 4);
      if (!(i % 10) && Math.abs(i) < 90) schrift(g, i, 764, 0, 29, weiss);
      g.restore();
    }
  }),
  weskala: lineal(320, -10), wequer: lineal(260, -130),
  ...Object.fromEntries(reihe(5).map(i => ['wefront' + (i + 1), front(800, 280, '#24242c', [
    ['MEKRUPHY', 103, 37, 26, weiss], [i + 1, 106, 159, 158, weiss, 800], ['WE', 598, 155, 161, weiss, 800]
  ], g => { g.fillStyle = '#08090b'; g.beginPath(); g.arc(355, 88, 42, 0, 7); g.fill(); })]))
});

export function grundplatte(s, zerlegt = false) {
  s.kasten('wewand', .1, .008, .16, 0, .004, 0);
  for (const v of seiten) {
    s.zyl('wewand', .08, .008, v * .05, .004, 0, { n: 48 });
    s.dazu('wewinkel', new THREE.CircleGeometry(.08, 64), v * .05, .0082, 0, -PI / 2, 0, v < 0 ? PI : 0);
    if (!zerlegt) s.zyl('chrom', .0026, .024, v * .05, .015, 0);
    for (const z of seiten) s.zyl('metall', .003, .011, v * .048, .006, z * .062);
  }
}
export function schiene(s, kurz = false) {
  const b = kurz ? .26 : .32, x = kurz ? 0 : .15;
  s.kasten('weglas', b, .005, .029, x, .0025, 0);
  bild(s, kurz ? 'wequer' : 'weskala', b, .028, x, .0052, 0, -PI / 2);
}
export function reiter(s, klein = false) {
  const a = klein ? .0185 : .0235;
  for (const v of seiten) s.kasten('wewand', 2*a, .013, .005, 0, .0065, v * .017)
    .kasten('wewand', .008, .013, .03, v * (a-.004), .0065, 0);
  s.kasten('rot', .0008, .0006, .03, 0, .012, 0)
    .zyl('chrom', .002, .016, 0, .007, .023, { rx: PI / 2 })
    .zyl('webuchse', .0055, .009, 0, .007, .033, { rx: PI / 2, n: 10 });
}
export function kopf(s, empfang = false) {
  s.zyl('metall', .004, .163, 0, .0815, 0)
    .zyl('wewand', .012, .037, 0, .163, 0, { ...quer, n: 24 })
    .zyl('schwarz', .009, .014, .025, .163, 0, { ...quer, n: 22 })
    .zyl('metall', .006, .001, .032, .163, 0, quer)
    .zyl(empfang ? 'gruen' : 'rot', .0045, .012, -.024, .163, 0, quer);
  for (const i of reihe(7)) s.zyl('schwarz', .00095, .0013, .0321, .163 + .0036 * sin(i * PI / 3), .0036 * cos(i * PI / 3), quer);
}
export const horn = s => drehteil(s, 'wehorn', [[.009, 0], [.011, 0], [.011, .011], [.017, .022], [.024, .044], [.028, .063], [.026, .063], [.022, .044], [.015, .023], [.009, .012]], 0, 0, 0, 0, 0, -PI / 2, 28);
export function zentrale(s) {
  s.kasten('wegruen', .082, .031, .142, 0, .0155, 0);
  bild(s, 'wezentral', .078, .138, 0, .0312, 0, -PI / 2);
  for (const x of [-.022, 0, .022]) s.zyl('schwarz', .0055, .008, x, .018, -.072, { rx: PI / 2 }).zyl('weglas', .0036, .002, x, .032, -.043);
  s.zyl('rot', .007, .007, 0, .034, -.008, { n: 22 });
  for (const v of seiten) s.zyl(v > 0 ? 'rot' : 'webuchse', .007, .005, v * .02, .033, .026).zyl('schwarz', .0026, .006, v * .02, .033, .026);
}
export function blendenhalter(s) {
  s.kasten('wewand', .04, .025, .16, 0, .0125, 0);
  for (const v of seiten) s.zyl('webuchse', .005, .009, -.012, .027, v * .066);
}
// Lücken zwischen den Teilplatten bleiben auch bei schrägem Blick offen.
export function blende(s, n) {
  const teile = n === 10 ? [[-.095, .13], [0, .04], [.095, .13]] : n === 11 ? [[-.08625, .1475], [.08625, .1475]] : [[0, .32]];
  for (const [z, b] of teile) s.kasten('wewand', .003, .204, b, 0, .102, z);
  s.kasten('wewand', .003, .018, .32, 0, .009, 0);
}
export function dreieck(s, stahl, beine = false) {
  const h = beine ? stahl ? .054 : .079 : 0;
  s.zyl(stahl ? 'alu' : 'weglas', .103, .004, 0, h + .002, 0, { n: 3 });
  if (beine) for (const i of reihe(3)) {
    const x = .088 * sin(i * 2 * PI / 3), z = .088 * cos(i * 2 * PI / 3);
    s.zyl('chrom', .0035, h, x, h / 2, z).zyl(stahl ? 'webuchse' : 'schwarz', .006, .006, x, h + .006, z);
  }
}
export const schaumblock = s => s.kasten('wefilz', .034, .109, .095, 0, .0545, 0);

// Packplan der beiden Lagen. Die Einlagen sind zugleich die einzeln entnehmbaren Modelle.
const packplan = [];
function fach(id, name, baue, orte, unten = false) {
  MODELLE[id] = { baue, blick: .95, schatten: [.36] };
  for (const ort of orte) packplan.push({ id, name, ort, unten });
}
fach('weplatte', 'Grundplatte mit Winkelskalen', s => grundplatte(s,true), [[0, .014, -.068, PI / 2]], true);
fach('welang', 'Skalenschiene A', s => schiene(s), [[-.096, .036, .117, PI / 2], [-.063, .036, .117, PI / 2]]);
fach('wekurz', 'Skalenschiene B', s => schiene(s, true), [[-.099, .014, -.064, PI / 2]], true);
fach('wezentralgeraet', 'Ultraschall-Zentralgerät', zentrale, [[.069, .036, .118]]);
fach('wesender', 'Sender mit Stab', s => lage(s, [0, .012, -.08], [PI / 2], kopf), [[.052, .036, -.111], [.052, .061, -.111]]);
fach('weempfang', 'Empfänger mit Stab', s => lage(s, [0, .012, -.08], [PI / 2], s => kopf(s, true)), [[.081, .036, -.057, PI]]);
fach('wereiter', 'Skalenreiter A', reiter, [[-.083, .042, .088], [-.083, .057, .088]]);
fach('wereiterb', 'Skalenreiter B', s => reiter(s,true), [[-.083, .042, .013], [-.083, .057, .013]]);
fach('weparabol', 'Parabolaufsatz', s => lage(s, [-.029, .028, 0], [], horn), [[-.08, .036, .166], [-.009, .036, .166]]);
fach('webefestigung', 'Blendenhalter', blendenhalter, [[-.009, .036, .041]]);
for (const [i, name] of [[0, 'Vollblende und Spiegel'], [10, 'Doppelspaltblende'], [11, 'Einfachspaltblende']])
  fach('weblende' + i, name, s => lage(s, [.102, .0015, 0], [0, 0, PI / 2], s => blende(s, i)), [[0, .004 + (i ? i - 9 : 0) * .0032, 0]], true);
for (const stahl of [0, 1]) fach('wedreieck' + stahl, 'Dreieckplatte aus ' + (stahl ? 'Stahl' : 'Kunststoff'), s => dreieck(s, stahl), [[-.004, .014 + .0042 * stahl, .095]], true);
fach('wefuesse', 'Drei lange und drei kurze Stativfüße', s => {
  for (const i of reihe(6)) s.zyl('metall', .003, i < 3 ? .079 : .054, 0, .0035, (i - 2.5) * .008, quer);
}, [[0, .023, -.102]], true);
fach('weschrauben', 'Rändelschrauben und Muttern', s => {
  for (const i of reihe(8)) s.zyl(i < 5 ? 'rot' : 'webuchse', .005, .006, 0, .003, i * .013 - .046, { n: 8 }).zyl('metall', .002, .014, 0, .007, i * .013 - .046);
}, [[.011, .036, -.132]]);
fach('wekabel', 'Experimentierkabel, rot und blau', s => {
  for (const v of seiten) for (const i of reihe(3)) ring(s, v > 0 ? 'rot' : 'blau', .03 + i * .004, .0018, v * .041, .002, 0, PI / 2);
}, [[0, .024, .092]], true);
fach('weschaum', 'Schaumstoffblock', s => lage(s, [.0545, .017, 0], [0, 0, PI / 2], schaumblock), [[-.056, .042, -.123]]);
export function packeWE(app, k, nr) {
  k.modell = 'wekoffer'; k.n = 'MEKRUPHY · Wellenkoffer WE ' + nr; k.u = ['we'];
  for (const { id, name, ort, unten } of packplan) {
    const t = einlage(app, k, name, id, { ort, unten }); t.gruppe = name; t.u = ['we'];
  }
  k.extra = { inhalt: k.inhalt, nr }; return k;
}
MODELLE.wekoffer = {
  blick: 1.05, stufen: ['Einsatz zurücklegen', 'Einsatz anheben und Blenden ansehen'], schatten: [.5, .5],
  baue(s, offen, { inhalt, nr }) {
    s.kasten('wewand', .252, .004, .416, 0, .002, 0);
    for (const v of seiten) s.kasten('wewand', .004, .092, .416, v * .124, .046, 0).kasten('wewand', .244, .092, .004, 0, .046, v * .206);
    bild(s, 'wefront' + nr, .246, .088, 0, .046, .2082);
    const dx = offen ? .268 : 0;
    s.kasten('wefilz', .243, .004, .403, dx, .034, 0);
    for (const v of seiten) s.kasten('wefilz', .008, .04, .402, dx + v * .116, .062, 0);
    for (const t of inhalt) if (!t.fort && !t.draussen && (offen || !t.extra.unten)) {
      const [x, y, z, w] = t.extra.ort;
      lage(s, [x + (t.extra.unten ? 0 : dx), y, z], [0, w], q => MODELLE[t.modell].baue(q));
    }
  }
};
