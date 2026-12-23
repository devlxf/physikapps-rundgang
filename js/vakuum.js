// Vakuumpumpe mit Glasglocke auf dem Rolltisch am Eingang von A313 (Fotos 121955,
// 121931, 121959): zweistufige Drehschieberpumpe, Teller mit Rezipient, dazu
// Auftriebswaage, Klingel und Schaumkuss für unter die Glocke.
//
// vakuumtisch() baut, was stillsteht. Die Klasse Vakuum bewegt Zeiger, Waage und
// Klöppel und rechnet den Druck: Die Pumpe senkt ihn exponentiell bis auf etwa
// 0,5 hPa, durch den geöffneten Hahn strömt die Luft in gut zwei Sekunden zurück.
// Achsen des Tisches: +x nach Norden, +z zur Fensterseite; Y = Tischfläche.
import * as THREE from 'three';
import { Sammler } from './bau.js';
import { neueMaterialien, zufall } from './material.js';
import { moebel, beiFahrt } from './beweglich.js';
import { kugel, ring, drehteil, rund, bild, schrift, strich, flaeche, tief, quer, seiten, reihe } from './nachbau.js';
import { GERAEUSCH as Ton, summen } from './ton.js';

const PI = Math.PI, { sin, cos } = Math, Y = .752, klemm = (x, a, b) => Math.min(b, Math.max(a, x)), zahl = (x, n = 0) => x.toFixed(n).replace('.', ',');
const P0 = 1013, REST = .5, TAU = 2.7, TAU_AUF = .55; // hPa, Sekunden
const B = { x: .0, z: -.04, teller: .1 };                 // Mitte und Höhe des Tellers
const A = { y: .083, z: .11 }, UHR = [-.396, .285, .062]; // Motorachse; Mitte des Manometers
const TUELLE = [-.396, .196, .026], HAHN = [-.168, .062, -.132]; // hier stecken die Schläuche

neueMaterialien({
  pumpenblau: { color: '#24479c', roughness: .38 }, pumpenalu: { color: '#c3c8cd', roughness: .36, metalness: .55 }, pumpenfuge: { color: '#5b6066', roughness: .6, metalness: .3 }, tellerschwarz: { color: '#24262a', roughness: .42 }, gummischlauch: { color: '#93463a', roughness: .62 }, orangeschlauch: { color: '#e5793c', roughness: .42 }, kastennacht: { color: '#141a33', roughness: .32 }, oel: { color: '#b9791c', roughness: .15 },
  rezipient: { color: '#c3d0d1', roughness: .02, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, spiegelstaerke: 3.4, glasrand: .92 }, styropor: { color: '#f7f7f4', roughness: .85 }, schoko: { color: '#3a2014', roughness: .3 }, waffel: { color: '#cf9d5b', roughness: .8 },
  luefter: flaeche(256, 256, '#b7bcc1', (g, b) => { const m = b / 2; g.fillStyle = '#17191c'; g.beginPath(); g.arc(m, m, 9, 0, 7); g.fill(); for (let i = 0; i < 6; i++) { g.save(); g.translate(m, m); g.rotate(i * PI / 3); for (let j = 0; j < 5; j++) { const h = 14 + j * 9; g.beginPath(); g.roundRect(26 + j * 15, -h / 2 - 4, 8, h + 8, 4); g.fill(); } g.restore(); } }, { roughness: .4, metalness: .4 }),
  pumpenschild: flaeche(256, 192, '#d9dcdd', (g, b, h) => { schrift(g, 'VAKUUMPUMPE', b / 2, 30, 26, '#1c2b55', 800); g.fillStyle = '#1c2b55'; g.fillRect(16, 48, b - 32, 3); ['zweistufig', '230 V ~  50 Hz', '250 W   51 l/min', 'Enddruck 0,3 Pa'].forEach((t, i) => schrift(g, t, 18, 72 + i * 30, 20, '#26282c', 600, 'left')); }, { roughness: .5 }),
  manometer0: flaeche(256, 256, '#f6f5f0', (g, b) => { const m = b / 2; g.strokeStyle = '#17181b'; for (let i = 0; i <= 50; i++) { const w = winkel(i / 50), k = i % 5 ? 100 : 90; g.lineWidth = i % 5 ? 2 : 4; strich(g, m + sin(w) * k, m - cos(w) * k, m + sin(w) * 112, m - cos(w) * 112); } for (let i = 0; i <= 5; i++) { const w = winkel(i / 5); schrift(g, i ? '−' + zahl(i / 5, 1) : '0', m + sin(w) * 72, m - cos(w) * 72, 23, '#17181b', 700); } schrift(g, 'bar', m, m + 44, 26, '#17181b', 700); }, { roughness: .4 }),
  sortiment: flaeche(512, 320, '#c9cdd0', (g, b, h) => { const r = zufall(12); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = 8 + i * 84, y = 8 + j * 78; g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x, y, 78, 72); g.strokeStyle = '#33363a'; g.lineWidth = 4 + (i + j) % 3; for (let n = 0; n < 9; n++) { g.beginPath(); g.arc(x + 14 + r() * 50, y + 14 + r() * 44, 5 + j * 3, 0, 7); g.stroke(); } } g.fillStyle = 'rgba(244,244,240,.92)'; g.fillRect(170, 96, 250, 130); schrift(g, 'O-Ringe · 419 Teile', 295, 122, 24, '#b3372a', 700); g.fillStyle = '#6a6e72'; for (let i = 0; i < 5; i++) g.fillRect(186, 146 + i * 15, 215 - r() * 40, 5); }, { roughness: .15 }),
  netzanleitung: flaeche(256, 360, '#f7f7f4', (g, b, h) => { schrift(g, 'Bedienungsanleitung', b / 2, 34, 21, '#23252a', 700); g.fillStyle = '#2a4f93'; g.fillRect(0, h - 62, b, 62); g.fillStyle = '#3a3d42'; g.fillRect(48, 96, 160, 104); g.fillStyle = '#c9ccd0'; for (let i = 0; i < 3; i++) g.fillRect(58 + i * 50, 108, 40, 28); g.fillStyle = '#8c9094'; for (let i = 0; i < 4; i++) g.fillRect(40, 224 + i * 14, 176, 5); }, { roughness: .6 }),
});
// Skala über drei Viertel des Kreises: 0 bar rechts unten, −1 bar links unten
function winkel(t) { return (.75 - 1.5 * t) * PI; }

// ---------------------------------------------------------------- Was stillsteht
function pumpe(s) {
  const y = Y + A.y, z = A.z, x0 = -.665, x1 = -.45; // Motor von x0 bis x1
  s.kasten('pumpenblau', .225, .006, .135, -.42, Y + .013, z); for (const v of seiten) s.kasten('pumpenblau', .225, .016, .005, -.42, Y + .02, z + v * .066); for (const a of seiten) for (const b of seiten) s.zyl('schwarz', .009, .01, -.42 + a * .095, Y + .005, z + b * .05, { r2: .011, n: 16 });
  // Motor: gerippter Mantel, runde Lüfterkappe
  s.zyl('pumpenfuge', .054, x1 - x0 - .05, (x0 + .05 + x1) / 2, y, z, { ...quer, n: 40 }); for (const i of reihe(36)) { const a = i * PI / 18; if (Math.abs(a - PI / 2) > .5) s.kasten('pumpenalu', x1 - x0 - .055, .0085, .0032, (x0 + .05 + x1) / 2, y + sin(a) * .057, z + cos(a) * .057, -a + PI / 2, 0, 0); }
  drehteil(s, 'pumpenalu', [[.0001, 0], [.045, .0006], [.056, .004], [.0625, .012], [.0645, .024], [.0645, .056], [.061, .058], [.0001, .058]], x0, y, z, 0, 0, -PI / 2, 52); s.dazu('luefter', new THREE.CircleGeometry(.0535, 44), x0 - .0008, y, z, 0, -PI / 2, 0); s.zyl('pumpenalu', .0645, .012, x1 - .004, y, z, { ...quer, n: 52 });
  bild(s, 'pumpenschild', .062, .046, -.535, y + .006, z + .0628); s.kasten('pumpenalu', .066, .05, .003, -.535, y + .006, z + .0608);
  // Klemmenkasten mit Schalter, Tragegriff
  const k = y + .083; s.kasten('pumpenblau', .125, .05, .078, -.525, k, z).kasten('pumpenblau', .129, .006, .082, -.525, k + .026, z).kasten('papier', .03, .0006, .045, -.565, k + .0295, z).kasten('gelb', .012, .0008, .03, -.555, k + .0296, z); for (const v of seiten) s.zyl('metall', .004, .002, -.525 + v * .05, k + .03, z + .03, { n: 12 }); s.kasten('schwarz', .026, .02, .004, -.478, k, z + .0405).kasten('rot', .02, .014, .006, -.478, k, z + .043, .18).zyl('schwarz', .009, .02, -.594, k - .008, z - .02, { ...quer, n: 16 });
  s.zyl('metall', .005, .07, -.452, k + .05, z - .02, { n: 12 }).dazu('pumpenblau', new THREE.CapsuleGeometry(.0135, .1, 8, 20), -.505, k + .09, z - .02, 0, 0, PI / 2 + .08); for (const i of reihe(6)) ring(s, 'pumpenblau', .0135, .0016, -.545 + i * .016, k + .0932 - i * .0013, z - .02, 0, PI / 2);
  // Zwischenflansch und Ölgehäuse mit Rippen und Schauglas
  s.kasten('pumpenblau', .02, .165, .128, -.438, Y + .1, z); for (const i of reihe(7)) for (const v of seiten) s.kasten('pumpenblau', .023, .005, .006, -.438, Y + .035 + i * .021, z + v * .066);
  const f = new THREE.Shape([[-.428, .024], [-.302, .024], [-.284, .046], [-.284, .124], [-.306, .152], [-.428, .152]].map(p => new THREE.Vector2(...p))); s.dazu('pumpenalu', new THREE.ExtrudeGeometry(f, { depth: .112, bevelThickness: .005, bevelSize: .004, bevelSegments: 3 }), 0, Y, z - .056);
  for (const v of seiten) for (const i of reihe(5)) s.kasten('pumpenfuge', .118 - (i === 4 ? .012 : 0), .0036, .0012, -.362, Y + .042 + i * .023, z + v * .0612); s.zyl('schwarz', .0165, .006, -.2785, Y + .085, z, { ...quer, n: 30 }).zyl('oel', .0125, .0064, -.2782, Y + .085, z, { ...quer, n: 26 }); for (const [dy, dz] of [[.052, -.035], [.122, -.035]]) s.zyl('metall', .0055, .008, -.279, Y + dy, z + dz, { ...quer, n: 6 });
  // Auspuffilter
  s.zyl('metall', .0365, .006, -.352, Y + .156, z + .004, { n: 40 }).zyl('schwarz', .0345, .062, -.352, Y + .189, z + .004, { n: 40 }); drehteil(s, 'schwarz', [[.0345, 0], [.034, .005], [.029, .009], [.014, .0095], [.013, .015], [.0001, .0155]], -.352, Y + .22, z + .004, 0, 0, 0, 40); for (const i of reihe(20)) s.kasten('schwarz', .002, .05, .003, -.352 + cos(i * PI / 10) * .0348, Y + .19, z + .004 + sin(i * PI / 10) * .0348, 0, -i * PI / 10);
  // Messingarmatur mit rotem Gasballasthahn, Manometer
  const [ux, uy, uz] = UHR; s.zyl('messing', .0085, .05, ux, Y + .176, uz, { n: 6 }).zyl('messing', .007, .05, ux, Y + .222, uz, { n: 18 }).zyl('messing', .0105, .012, ux, Y + .204, uz, { n: 6 }).zyl('messing', .0065, .04, ux, Y + .196, uz - .02, { ...tief, n: 18 }); for (const i of reihe(3)) s.zyl('messing', .0078, .005, ux, Y + .196, uz - .026 - i * .006, { rx: -PI / 2, r2: .006, n: 18 });
  s.zyl('messing', .0055, .03, ux + .02, Y + .204, uz, { ...quer, n: 14 }).kasten('rot', .012, .036, .006, ux - .012, Y + .172, uz + .012, 0, 0, .15); s.zyl('schwarz', .0335, .024, ux, Y + uy, uz + .002, { rx: PI / 2 - .12, n: 44 }); ring(s, 'schwarz', .0318, .0028, ux, Y + uy + .0015, uz + .0142, -.12); s.dazu('manometer0', new THREE.CircleGeometry(.031, 44), ux, Y + uy + .0015, uz + .0145, -.12);
}
function teller(s) {
  const { x, z } = B, y = Y + B.teller; s.zyl('weiss', .1265, .006, x, y - .009, z, { n: 72 }).zyl('tellerschwarz', .1255, .006, x, y - .003, z, { n: 72 }); ring(s, 'tellerschwarz', .125, .0026, x, y - .003, z, PI / 2);
  for (const i of reihe(3)) { const a = i * 2 * PI / 3 + PI / 2; s.zyl('weiss', .0062, .072, x + cos(a) * .088, Y + .053, z + sin(a) * .088, { n: 18 }).zyl('schwarz', .0082, .018, x + cos(a) * .088, Y + .009, z + sin(a) * .088, { r2: .0075, n: 18 }); }
  // Saugstutzen in der Mitte, zwei Durchführungen, darunter der Absperrhahn am Rohr
  s.zyl('metall', .0085, .003, x, y + .0015, z, { n: 6 }).zyl('metall', .0055, .012, x, y + .006, z, { n: 20 }).zyl('schwarz', .0022, .0128, x, y + .0062, z, { n: 12 }); for (const [v, m] of [[-1, 'schwarz'], [1, 'rot']]) s.zyl(m, .0045, .004, x + .03, y + .002, z - .03 + v * .008, { n: 14 });
  const [hx, hy, hz] = HAHN; s.rohr('metall', [[x, y - .012, z], [x, Y + hy + .01, z], [x - .02, Y + hy, z - .012], [hx + .03, Y + hy, hz + .017]], .005, 10); const w = Math.atan2(-(z - hz), x - hx); s.zyl('metall', .0085, .05, hx + .018, Y + hy, hz + .011, { rz: PI / 2, ry: w, n: 18 }).zyl('metall', .0065, .034, hx + .018, Y + hy + .012, hz + .011, { n: 14 }).zyl('metall', .0062, .026, hx - .008, Y + hy, hz - .005, { rz: PI / 2, ry: w, n: 16 });
  // Glocke mit geschliffenem Rand und Knauf
  const p = [[.103, .0005], [.103, .005], [.0885, .0075], [.0865, .014], [.086, .06], [.0855, .1], [.083, .13], [.074, .153], [.056, .17], [.033, .18], [.014, .185], [.0105, .191], [.0105, .196]]; drehteil(s, 'rezipient', p, x, y, z, 0, 0, 0, 72); drehteil(s, 'rezipient', rund([[.0105, .194], [.017, .199], [.0215, .211], [.019, .224], [.009, .2315], [.0001, .2325]], 20), x, y, z, 0, 0, 0, 40); ring(s, 'rezipient', .0103, .0028, x, y + .195, z, PI / 2); s.zyl('schwarz', .1035, .0012, x, y + .0006, z, { n: 64, offen: true });
}
function drumherum(s) {
  // Netzgerät mit weißen Streifen und Griffen, Anleitung darauf; graue Messleitung davor
  s.kasten('schwarz', .25, .088, .24, .53, Y + .052, -.18).kasten('anthrazit', .254, .092, .006, .53, Y + .052, -.058); for (const d of [-.03, .0, .03]) s.kasten('weiss', .252, .004, .0008, .53, Y + .052 + d, -.0546); for (const v of seiten) for (const w of seiten) { const X = .53 + v * .137, Z = -.18 + w * .08; s.kasten('schwarz', .02, .012, .012, X, Y + .085, Z).kasten('schwarz', .02, .012, .012, X, Y + .02, Z).kasten('schwarz', .008, .078, .014, X + v * .012, Y + .052, Z); }
  for (const i of reihe(14)) s.kasten('anthrazit', .2, .0014, .004, .53, Y + .0968, -.28 + i * .012); s.dazu('netzanleitung', new THREE.PlaneGeometry(.15, .21).rotateX(-PI / 2), .52, Y + .1, -.185, 0, .2); s.kasten('papier', .15, .003, .21, .52, Y + .0982, -.185, 0, .2); for (const a of seiten) for (const b of seiten) s.zyl('schwarz', .008, .008, .53 + a * .11, Y + .004, -.18 + b * .1, { n: 12 });
  const r = zufall(8), buendel = (m, x, z, a, b, n, d) => s.rohr(m, reihe(n * 9).map(i => { const w = i / 9 * 2 * PI, k = 1 + .12 * sin(i * 2.7); return [x + cos(w) * a * k + (r() - .5) * .006, Y + .005 + d * (.5 + (i % 9) * .3 + r()) * .7, z + sin(w) * b * k + (r() - .5) * .006]; }), d, 6); buendel('grau', .57, .02, .085, .026, 5, .0038); s.zyl('schwarz', .007, .032, .668, Y + .011, .026, { rz: 1.2, n: 14 });
  // dunkelblauer Kasten mit vier Fächern
  { const q = (b, h, t, x, y, z) => s.kasten('kastennacht', b, h, t, .465 + x * cos(.06), Y + y, .235 - x * sin(.06) + z, 0, .06); q(.4, .005, .13, 0, .004, 0); for (const v of seiten) { q(.4, .098, .005, 0, .05, v * .064); q(.005, .098, .13, v * .1985, .05, 0); } for (const x of [-.1, 0, .1]) q(.004, .085, .126, x, .046, 0); s.kasten('papier', .0006, .034, .07, .2648, Y + .06, .2465, 0, .06); }
  // Sortimentskasten mit O-Ringen, Rolle Dichtband, Glasfläschchen, Spritzflasche
  s.kasten('klarweiss', .2, .03, .125, -.49, Y + .016, .292, 0, .05); s.dazu('sortiment', new THREE.PlaneGeometry(.196, .121).rotateX(-PI / 2), -.49, Y + .0315, .292, 0, .05); s.dazu('papier', new THREE.CylinderGeometry(.027, .027, .014, 40, 1, true), -.635, Y + .008, .315).dazu('papier', new THREE.RingGeometry(.013, .027, 36).rotateX(-PI / 2), -.635, Y + .0152, .315).zyl('hellgrau', .0131, .0145, -.635, Y + .0078, .315, { n: 28, offen: true }).zyl('schwarz', .0065, .014, -.7, Y + .007, .335, { ...quer, n: 14 });
  s.zyl('petrol', .0068, .022, .11, Y + .011, .29, { n: 16 }).zyl('klarweiss', .007, .034, .11, Y + .017, .29, { n: 16 }).zyl('schwarz', .0055, .01, .11, Y + .038, .29, { n: 14 }); drehteil(s, 'folienweiss', [[.0001, 0], [.027, .001], [.0285, .006], [.0285, .1], [.025, .112], [.0125, .121], [.0125, .13]], .15, Y, -.29, 0, 0, 0, 36); s.zyl('weiss', .0145, .017, .15, Y + .136, -.29, { n: 26 });
  // dünne Leitungen aus dem Teller, Aluschiene an der Tischkante, Schlauchring auf der unteren Platte
  for (const [m, d] of [['rot', 0], ['schwarz', .008]]) s.rohr(m, [[B.x + .03, Y + .088, B.z - .03], [.1, Y + .05, -.11 - d], [.17, Y + .008, -.15 - d], [.24, Y + .005, -.21 + d], [.31, Y + .005, -.14 + d], [.27, Y + .005, -.07 + d], [.2, Y + .006, -.09 + d]], .0017, 6).zyl(m, .0045, .034, .192, Y + .007, -.095 + d, { rz: PI / 2, ry: -.5, n: 12 });
  s.kasten('alu', 1.6, .036, .022, 0, .7355, .386).kasten('grau', 1.6, .004, .001, 0, .744, .3976).kasten('grau', 1.6, .003, .001, 0, .727, .3976).kasten('alu', 1.6, .003, .034, 0, .754, .38); s.rohr('schlauch', reihe(40).map(i => [.42 + cos(i * .5) * (.15 + .004 * sin(i)), .338 + i * .0009, .06 + sin(i * .5) * .15]), .0085, 8);
}
export function vakuumtisch(s) { pumpe(s); teller(s); drumherum(s); }

// ---------------------------------------------------------------- Schläuche und Netzkabel: erst wie auf dem Foto lose, dann angeschlossen
const h = (l, d = Y) => l.map(([x, y, z]) => [x, d + y, z]);
const LAGE = [
  s => { // lose
    const g = .0125; s.rohr('gummischlauch', h([[TUELLE[0], TUELLE[1], TUELLE[2] - .004], [-.4, .19, -.022], [-.43, .11, -.045], [-.49, .03, -.05], [-.58, g, -.062], [-.69, g, -.105], [-.765, g, -.098], [-.785, g, -.045], [-.765, g, .005], [-.7, g, .022], [-.63, .016, .02], [-.575, .036, -.02], [-.54, .036, -.075], [-.535, .014, -.14], [-.56, g, -.21], [-.61, g, -.27]]), g, 16, 9);
    s.rohr('orangeschlauch', h([[HAHN[0] - .012, HAHN[1], HAHN[2] - .008], [-.205, .05, -.13], [-.27, .012, -.09], [-.34, .0105, -.1], [-.37, .0105, -.17], [-.33, .0105, -.25], [-.24, .0105, -.285], [-.12, .0105, -.25], [0, .0105, -.19], [.09, .0105, -.1], [.128, .0105, .0], [.1, .0105, .095], [.0, .0105, .165], [-.1, .0105, .198], [-.2, .0105, .212]]), .0105, 16, 9);
    s.rohr('schwarz', h([[-.6, .155, .09], [-.63, .13, .05], [-.63, .03, .012], [-.56, .006, -.03], [-.47, .006, -.1], [-.4, .006, -.21], [-.33, .02, -.16], [-.3, .006, -.05], [-.36, .006, -.0], [-.44, .006, -.08], [-.5, .006, -.17], [-.49, .006, -.31], [-.62, .006, -.34], [-.73, .006, -.27], [-.73, .008, -.19], [-.7, .016, -.165]]), .0042, 8, 8); s.zyl('schwarz', .0185, .036, -.683, Y + .02, -.15, { rz: PI / 2, ry: -.7, n: 20 }); for (const v of seiten) s.zyl('metall', .0024, .019, -.662 + v * .0065, Y + .02, -.132 - v * .0065, { rz: PI / 2, ry: -.7, n: 8 });
  },
  s => { // Pumpe am Hahn, Kabel über die Tischkante zur Steckdosenleiste auf der unteren Platte
    const g = .0125; s.rohr('gummischlauch', h([[TUELLE[0], TUELLE[1], TUELLE[2] - .004], [-.4, .19, -.022], [-.425, .11, -.06], [-.49, .03, -.12], [-.57, g, -.2], [-.6, g, -.27], [-.54, g, -.32], [-.44, g, -.305], [-.34, .016, -.24], [-.25, .044, -.17], [HAHN[0] - .012, HAHN[1], HAHN[2] - .008]]), g, 16, 9);
    s.rohr('orangeschlauch', h([[-.26, .0105, -.352], [-.14, .0105, -.366], [0, .0105, -.356], [.14, .0105, -.366], [.28, .0105, -.352], [.36, .0105, -.36]]), .0105, 16, 9);
    s.rohr('schwarz', h([[-.6, .155, .09], [-.63, .13, .05], [-.64, .03, .012], [-.68, .006, -.08], [-.7, .006, -.2], [-.69, .006, -.34], [-.68, -.01, -.384], [-.66, -.15, -.395], [-.6, -.3, -.37], [-.5, -.395, -.29], [-.42, -.385, -.22]]), .0042, 8, 8); const u = .326; s.kasten('weiss', .3, .034, .052, -.3, u + .02, -.2, 0, .1); for (const i of reihe(4)) s.zyl('hellgrau', .0195, .002, -.4 + i * .064, u + .038, -.19 - i * .0064, { n: 24 }); s.zyl('schwarz', .0185, .034, -.4, u + .055, -.19, { n: 20 });
  },
];

// ---------------------------------------------------------------- Unter der Glocke; Ursprung: Mitte des Tellers
const STAND = .092; // Drehpunkt der Waage über dem Teller
const INHALT = {
  leer: () => ({}),
  waage(teil) {
    const g = teil(s => { const f = new THREE.Shape([[-.043, 0], [.043, 0], [.031, .026], [-.031, .026]].map(p => new THREE.Vector2(...p))); s.dazu('weiss', new THREE.ExtrudeGeometry(f, { depth: .044, bevelThickness: .001, bevelSize: .001, bevelSegments: 1 }), 0, .001, -.022).zyl('metall', .0022, .07, 0, .06, 0, { n: 12 }).kasten('schwarz', .009, .01, .009, 0, STAND, 0).zyl('metall', .0012, .016, 0, STAND, .002, { ...tief, n: 8 }); });
    const balken = teil(s => { s.zyl('metall', .0011, .094, -.004, 0, .0065, { ...quer, n: 10 }).zyl('metall', .0038, .012, -.03, 0, .0065, { ...quer, n: 18 }).zyl('schwarz', .0016, .0016, -.03, .004, .0065, { n: 8 }); }, g); balken.position.y = STAND; const faden = teil(s => { s.zyl('metall', .0004, .008, 0, -.004, 0, { n: 5 }); kugel(s, 'styropor', .0185, 0, -.0255, 0, 36); }, balken); faden.position.set(.041, 0, .0065);
    return { g, balken, faden, w: 0, v: 0 };
  },
  klingel(teil) {
    const g = teil(s => { s.kasten('acryl', .098, .003, .046, 0, .03, 0); for (const v of seiten) s.kasten('acryl', .003, .03, .046, v * .0475, .015, 0); s.kasten('hellgrau', .006, .012, .024, .004, .038, 0).zyl('kupfer', .0075, .02, -.008, .0405, 0, { ...quer, n: 26 }); for (const v of seiten) s.zyl('schwarz', .009, .0016, -.008 + v * .0108, .0405, 0, { ...quer, n: 24 }); drehteil(s, 'messing', rund([[.0001, .0105], [.009, .0098], [.0145, .006], [.0165, 0]], 14), .032, .035, -.004, 0, 0, 0, 36); s.zyl('metall', .0017, .014, .032, .038, -.004, { n: 8 }); for (const z of [-.014, 0, .014]) s.zyl('schwarz', .0042, .012, -.037, .0375, z, { n: 14 }); for (const [m, z] of [['rot', 1], ['schwarz', -1]]) s.rohr(m, [[-.037, .044, z * .014], [-.03, .075, z * .02], [.0, .088, z * .012 - .01], [.025, .05, -.034], [.03, .006, -.03 + z * .008]], .0014, 6); });
    const kloeppel = teil(s => { s.kasten('metall', .03, .0008, .005, .015, 0, 0); kugel(s, 'metall', .0032, .031, .001, 0, 14); }, g); kloeppel.position.set(-.004, .0505, .012); return { g, kloeppel, takt: 0 };
  },
  schaumkuss(teil) {
    const g = teil(s => s.zyl('waffel', .0255, .004, 0, .002, 0, { n: 36 })), haube = teil(s => drehteil(s, 'schoko', rund([[.0245, 0], [.0262, .008], [.0258, .02], [.021, .033], [.011, .0415], [.0001, .0435]], 30), 0, 0, 0, 0, 0, 0, 44), g); haube.position.y = .004; return { g, haube, alt: 1 };
  },
};
const ART = Object.keys(INHALT), NAME = ['nichts', 'Waage', 'Klingel', 'Schaumkuss'];

class Vakuum {
  titel = 'Vakuumpumpe mit Glocke'; knopf = 'Experimentieren'; p = P0; an = false; auf = true; dreht = 0; inhalt = 0; lautet = false; angeschlossen = false; zeiger = 0; gemeldet = {};
  constructor(app, T) {
    this.app = app; this.T = T; const g = T.g; this.lagen = LAGE.map(f => this.teil(f, g)); this.lagen[1].visible = false;
    this.nadel = this.teil(s => s.kasten('schwarz', .0016, .03, .0008, 0, .0095, 0).zyl('schwarz', .0028, .0012, 0, 0, .0002, { ...tief, n: 16 }), g); this.nadel.position.set(UHR[0], Y + UHR[1] + .0016, UHR[2] + .0156); this.nadel.rotation.order = 'XYZ'; this.nadel.rotation.x = -.12;
    this.griffHahn = this.teil(s => s.kasten('schwarz', .034, .006, .009, 0, .003, 0).zyl('schwarz', .0065, .008, 0, .003, 0, { n: 16 }), g); this.griffHahn.position.set(HAHN[0] + .018, Y + HAHN[1] + .028, HAHN[2] + .011);
    this.drin = ART.map(n => { const G = new THREE.Group(); G.position.set(B.x, Y + B.teller, B.z); G.visible = false; g.add(G); const o = INHALT[n]((f, ziel = G) => this.teil(f, ziel)); o.G = G; if (n !== 'schaumkuss') G.scale.setScalar(1.18); return o; });
    const kiste = (b, h, t, x, y, z, o) => { const k = new THREE.Mesh(new THREE.BoxGeometry(b, h, t)); k.visible = false; k.position.set(x, Y + y, z); k.userData.aktion = { raeume: [T.raum], reichweite: 2.4, geraet: this, u: ['vakuum'], ...o }; this.aktionen.push(k.userData.aktion); g.add(k); }; this.aktionen = [];
    kiste(.42, .27, .17, -.47, .14, .1, { text: () => `Vakuumpumpe ${this.an ? 'ausschalten' : 'einschalten'} · Manometer ${this.manometer()}`, tun: () => this.schalte() });
    kiste(.09, .08, .09, HAHN[0] + .01, HAHN[1] + .01, HAHN[2], { text: () => this.auf ? 'Hahn schließen' : 'Hahn öffnen und belüften', tun: () => this.auf ? this.schliesse() : this.belueften() });
    kiste(.22, .27, .22, B.x + .01, .22, B.z + .01, { text: () => app.geraeteplatz.offen ? (this.fest() ? 'Die Glocke sitzt fest' : 'etwas anderes unter die Glocke stellen') : 'Mit der Vakuumglocke experimentieren', tun: () => { if (!app.geraeteplatz.offen) app.geraeteplatz.oeffne(this); else if (this.fest()) app.melde('Die Glocke lässt sich nicht abheben: Der Luftdruck drückt sie auf den Teller. Erst belüften.', 3600); else this.stelle((this.inhalt + 1) % ART.length); } });
    beiFahrt.push(t => { if (t === T) for (const k of this.aktionen) k.raeume.splice(0, 9, ...T.aktion.raeume); });
    this.felder = [
      { art: 'knoepfe', liste: [{ haupt: true, titel: 'Pumpe (P)', text: () => this.an ? 'Pumpe ausschalten' : 'Pumpe einschalten', tun: () => this.schalte() }, { titel: 'Hahn (H)', text: () => this.auf ? 'Hahn schließen' : 'Belüften', tun: () => this.auf ? this.schliesse() : this.belueften() }] },
      { art: 'wahl', name: 'Unter der Glocke', werte: NAME, lies: () => this.inhalt, stelle: i => this.stelle(i), fest: i => this.fest() && i !== this.inhalt },
      { art: 'knoepfe', wenn: () => ART[this.inhalt] === 'klingel', liste: [{ text: () => this.lautet ? 'Klingel ausschalten' : 'Klingel einschalten', tun: () => { this.lautet = !this.lautet; app.unruhe(); } }] },
      { art: 'werte', liste: [['Manometer', () => this.manometer()]] },
    ];
    this.tasten = { KeyP: () => this.schalte(), KeyH: () => this.auf ? this.schliesse() : this.belueften() }; this.richte();
  }
  teil(baue, ziel) { const s = new Sammler(this.T.raum), g = new THREE.Group(); baue(s); s.fertig(g); ziel.add(g); return g; }
  get raum() { return this.T.raum; }
  blick() { const M = this.T.g.localToWorld(new THREE.Vector3(-.2, Y + .125, .03)); return { mitte: M, w: this.T.w, a: .22, b: .27, breite: .84, hoch: .4 }; }
  wissen = '<li><b>Auftriebswaage:</b> In Luft halten sich Styroporkugel und Gegengewicht die Waage. Beim Abpumpen sinkt die Kugel. Sie ist also schwerer als das Gegengewicht, nur trägt die Luft sie stärker, weil sie mehr davon verdrängt.</li><li><b>Klingel:</b> Beim Abpumpen wird sie leiser, obwohl der Klöppel weiter schlägt. Schall braucht einen Stoff, der ihn weiterträgt; Licht nicht.</li><li><b>Schaumkuss:</b> Die eingeschlossene Luft dehnt sich aus, wenn der Druck außen fehlt. Beim Belüften schrumpft er stärker, als er vorher war, denn ein Teil der Luft ist entwichen.</li><li><b>Druck:</b> Das Manometer zeigt, wie viel kleiner der Druck innen ist als außen. Außen sind es 1,013 bar. Wie groß ist er unter der Glocke?</li><li><b>Kraft:</b> F = Δp·A. Die Glocke hat 17 cm Innendurchmesser. Mit welcher Kraft drückt die Luft sie auf den Teller, und welche Masse hätte dieselbe Gewichtskraft?</li><li><b>Druck und Zeit:</b> die Pumpe einschalten und das Manometer alle 2 Sekunden ablesen. Um welchen Bruchteil sinkt der Druck unter der Glocke jedes Mal?</li>';
  manometer() { return zahl((this.p - P0) / 1000, 2).replace('-', '−').replace('−0,00', '0,00') + ' bar'; } // mehr zeigt das Gerät nicht: Druck und Kraft soll man selbst ausrechnen
  fest = () => this.p < P0 - 25;
  nah(d) { const s = this.app.steuerung; return s.raum === this.T.raum && Math.hypot(s.x - this.T.x, s.z - this.T.z) < d; }
  tipp() {
    const n = ART[this.inhalt], leer = this.p < 12;
    if (this.an && this.auf) return 'Der Hahn ist offen: Die Pumpe saugt nur Luft aus dem Raum an. Schließe ihn.';
    if (this.fest() && !this.an) return leer ? 'Der Hahn ist zu, das Vakuum hält. Belüfte langsam und schau noch einmal hin.' : 'Schalte die Pumpe wieder ein oder belüfte, um die Glocke abheben zu können.';
    if (n === 'leer') return this.an ? 'Die Pumpe läuft. Achte auf das Manometer.' : 'Stelle etwas unter die Glocke und schalte dann die Pumpe ein.';
    if (n === 'waage') return leer ? 'Die Kugel ist abgesunken, obwohl nichts dazugekommen ist. Was hat sie vorher getragen?' : this.an ? 'Beobachte den Balken der Waage.' : 'Der Balken steht waagrecht. Bleibt er das auch ohne Luft?';
    if (n === 'klingel') return !this.lautet ? 'Schalte die Klingel ein und danach die Pumpe.' : leer ? 'Der Klöppel schlägt, aber man hört fast nichts mehr.' : 'Höre genau hin, während der Druck sinkt.';
    return leer ? 'Und nun belüften: Wie groß ist er danach?' : this.an ? 'Der Schaumkuss wächst. Warum?' : this.drin[3].alt < 1 ? 'Er ist eingefallen. Stelle etwas anderes und dann einen neuen Schaumkuss unter die Glocke.' : 'Was passiert mit den vielen kleinen Luftblasen im Schaum?';
  }

  // ------------------------------------------------------------ Bedienung
  schalte(an = !this.an) {
    if (an === this.an) return; this.an = an; Ton.lampe(); if (an) { if (!this.angeschlossen) { this.angeschlossen = true; this.lagen[0].visible = false; this.lagen[1].visible = true; this.app.melde('Der Schlauch der Pumpe steckt jetzt am Hahn der Glocke.', 3000); } this.schliesse(); } this.app.unruhe();
  }
  belueften() { if (this.auf) return; if (this.an) this.schalte(false); this.auf = true; if (this.fest() && this.nah(6)) Ton.zischt?.(1.6, .5 * (P0 - this.p) / P0); this.app.unruhe(); }
  schliesse() { if (!this.auf) return; this.auf = false; Ton.rad(); this.app.unruhe(); }
  stelle(i) { if (this.fest() || i === this.inhalt) return; this.inhalt = i; this.lautet = ART[i] === 'klingel' && this.lautet; this.drin[3].alt = 1; Ton.plopp(.3); this.richte(); this.app.unruhe(); }
  richte() { // alles, was vom Druck abhängt
    this.drin.forEach((o, i) => { o.G.visible = i === this.inhalt; }); this.nadel.rotation.z = -winkel(klemm(this.zeiger, 0, 1)); this.griffHahn.rotation.y = .56 + (this.auf ? 0 : PI / 2);
    const W = this.drin[1]; W.balken.rotation.z = W.w; W.faden.rotation.z = -W.w; const S = this.drin[3], f = this.p / P0, k = S.alt * (1 + 1.05 * (1 - f) ** 1.5); S.haube.scale.set(1 + (k - 1) * .62, k * (S.alt < 1 ? .86 : 1), 1 + (k - 1) * .62);
  }
  schritt(dt) {
    let bewegt = false; const alt = this.p; this.dreht += ((this.an ? 1 : 0) - this.dreht) * Math.min(1, dt * (this.an ? 5 : 2.5));
    if (this.auf) this.p += (P0 - this.p) * (1 - Math.exp(-dt / TAU_AUF)); else if (this.dreht > .3) this.p += (REST - this.p) * (1 - Math.exp(-dt * this.dreht / TAU)); if (P0 - this.p < .4) this.p = P0; if (this.p !== alt) bewegt = true;
    const z = (P0 - this.p) / 1000 + (this.an ? .004 * Math.random() : 0); if (Math.abs(z - this.zeiger) > 1e-5) { this.zeiger += (z - this.zeiger) * Math.min(1, dt * 9); bewegt = true; }
    const n = ART[this.inhalt], W = this.drin[1]; if (n === 'waage') { const soll = -.44 * (1 - this.p / P0); W.v += ((soll - W.w) * 26 - W.v * 2.1) * Math.min(dt, .05); W.w += W.v * Math.min(dt, .05); if (Math.abs(W.v) > 1e-4 || Math.abs(soll - W.w) > 1e-4) bewegt = true; } else { W.w = -.44 * (1 - this.p / P0); W.v = 0; }
    if (n === 'schaumkuss' && this.p < 60) this.drin[3].zuletzt = true; if (n !== 'schaumkuss') this.drin[3].zuletzt = false; if (this.drin[3].zuletzt && this.auf && this.p > 300) { this.drin[3].alt = 1 - .3 * klemm((this.p - 300) / 700, 0, 1); if (this.p === P0) this.drin[3].zuletzt = false; }
    if (n === 'klingel' && this.lautet) { const K = this.drin[2]; K.takt += dt; K.kloeppel.rotation.x = .12 * sin(K.takt * 62); K.kloeppel.rotation.y = -.1 + .16 * sin(K.takt * 62); bewegt = true; if (K.takt - (K.schlag || 0) > .1) { K.schlag = K.takt; if (this.nah(9)) { const s = this.app.steuerung, d = Math.hypot(s.x - this.T.x, s.z - this.T.z); Ton.glocke?.((.004 + .2 * (this.p / P0) ** .9) / (1 + .25 * d * d)); } } }
    if (this.dreht > .02) { bewegt = true; const s = this.app.steuerung, d = Math.hypot(s.x - this.T.x, s.z - this.T.z), laut = s.raum === this.T.raum ? (.1 + .05 * this.p / P0) * this.dreht / (1 + .3 * d * d) : 0; summen(laut, 24 + 25 * this.dreht, 'pumpe'); this.brummt = laut > 0; } else if (this.brummt) { summen(0, 0, 'pumpe'); this.brummt = false; }
    if (bewegt) this.richte(); return bewegt && this.nah(14);
  }
}
let vakuum = null;
export function baueVakuum(app) { const T = moebel.find(t => t.plan.belegt === 'vakuum'); if (T) app.vakuum = vakuum = new Vakuum(app, T); }
export const vakuumSchritt = dt => vakuum?.schritt(dt) || false;
