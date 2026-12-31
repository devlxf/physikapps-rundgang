// Halleffekt in Germanium: Hall-Effekt-Grundgerät 586 850, Leiterplatte n-Ge 586 853 und PHYWE-Trägerplatine, dazu der Magnet
// aus U-Kern, zwei Spulen mit 250 Windungen und durchbohrten Polschuhen. Maße nach den Anleitungen, Texturen selbst gezeichnet.
import * as THREE from 'three';
import { front, zahl as n } from './versuchsaufbau.js';
import { neueMaterialien } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, strich, bild, seiten, reihe, tief, quer } from './nachbau.js';
import { werte } from './laborplatz.js';
import { knopf, tasten } from './messgeraete.js';
import { vc272, vcAnzeige, vcBuchse } from './vc272.js';
import { regler, um } from './sammlungsplatz.js';
import { ausruesten } from './schrankplatz.js';
import { hallgermanium as rechne, spulenfeld } from './sammlungsauftraege.js';

const { PI, sin, cos, min, exp } = Math, PB = .125, PH = .275, MU = .09;   // Frontplatte: Mitte des Fensters liegt 90 mm über der Unterkante
const px = 8000, U = x => (x + PB / 2) * px, V = y => (PH - MU - y) * px;
// ---------------------------------------------------------------- Texturen
neueMaterialien({
  hgPlatte: front(1000, 2200, '#f1f2ef', [['I', U(-.021), 118, 46, '#17191c', 700], ['U', U(.01), 118, 46, '#17191c', 700], ['ON', U(.042), 112, 34, '#17191c', 600], ['COMP.', U(.01), 300, 34, '#17191c', 600], ['mA', U(-.021), 300, 34, '#17191c', 600], ['OFF', U(.042), 268, 34, '#17191c', 600], ['0', U(-.034), 262, 30], ['30', U(-.007), 262, 30],
    ['12 V⎓', U(-.035), 772, 34, '#17191c', 600], ['+', U(-.035), 706, 60, '#17191c', 700], ['–', U(.055), 706, 60, '#17191c', 700], ['HEATER', U(.036), 800, 32, '#17191c', 600], ['+15 V', U(-.052), 655, 1], ['Hall-Effekt', U(-.044), 1960, 42, '#17191c', 700, 'left'], ['586 850', U(.055), 2090, 44, '#17191c', 600, 'right']], g => {
    g.strokeStyle = g.fillStyle = '#17191c'; g.lineWidth = 6; const Y = V(.108);
    g.setLineDash([22, 14]); strich(g, U(-.021), V(.148), U(-.021), Y); g.setLineDash([]); strich(g, U(-.035), Y, U(-.0096), Y); g.beginPath(); g.arc(U(-.021), Y, 12, 0, 7); g.fill(); strich(g, U(-.0096), Y, U(.055), Y); strich(g, U(.0097), V(.132), U(.0097), V(.0843)); g.fillStyle = '#f1f2ef'; g.fillRect(U(-.0005), Y - 42, 164, 84); g.strokeRect(U(-.0005), Y - 42, 164, 84);
    for (const [t, y] of [['UH', .132], ['UH', .0843]]) schrift(g, t, U(.0215), V(y), 38, '#17191c', 700); for (const x of [-.021, .01]) for (let i = 0; i <= 10; i++) { const a = PI * .75 + i * PI * .15; g.lineWidth = 4; strich(g, U(x) + cos(a) * 66, V(.16) + sin(a) * 66, U(x) + cos(a) * 80, V(.16) + sin(a) * 80); }
    g.fillStyle = '#17191c'; g.beginPath(); g.arc(U(-.044), V(-.079), 42, 0, 7); g.fill(); g.strokeStyle = '#f1f2ef'; g.lineWidth = 9; g.beginPath(); g.arc(U(-.044), V(-.081), 21, -.5, 3.6); g.stroke(); strich(g, U(-.044), V(-.079), U(-.044), V(-.079) + 40);
  }),
  hgHolz: { color: '#6d3b24', roughness: .7 }, hgGehaeuse: { color: '#1b1d20', roughness: .55 }, hgLeiste: { color: '#5b9a3c', roughness: .5 }, hgKristall: { color: '#c3cbd0', roughness: .22, metalness: .55 }, hgLot: { color: '#d3d7da', roughness: .3, metalness: .7 }, hgSmd: { color: '#d9853a', roughness: .5 },
  hgPlatine: front(1000, 860, '#c8a04a', [['n-Ge', 366, 806, 34, '#f2e6c4', 500], ['586 853', 640, 806, 34, '#f2e6c4', 500]], g => {
    g.fillStyle = '#a66a33'; g.fillRect(205, 270, 595, 465); g.fillStyle = '#ad6f38'; g.fillRect(115, 28, 770, 58); for (const x of [115, 810]) g.fillRect(x, 28, 72, 242); g.fillStyle = '#b87c40'; g.fillRect(330, 90, 330, 130); g.fillStyle = '#c8a04a'; g.fillRect(187, 86, 143, 184); g.fillRect(670, 86, 140, 184);
    g.strokeStyle = '#d5d8d6'; g.lineWidth = 11; g.lineJoin = 'round'; for (const L of [[[415, 30], [415, 90], [395, 104], [265, 104], [243, 126], [243, 478], [262, 497], [390, 497]], [[590, 30], [590, 90], [610, 104], [745, 104], [762, 126], [762, 478], [742, 497], [612, 497]], [[450, 30], [450, 80], [500, 132], [500, 452]], [[500, 548], [500, 716]], [[520, 30], [520, 96], [556, 132], [620, 132], [634, 150], [634, 390], [590, 440]], [[555, 30], [555, 84], [576, 112], [634, 112]]]) { g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
    for (const x of [55, 945]) for (const y of [70, 385, 610]) { g.fillStyle = '#c9cdcb'; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); } for (const x of [225, 500, 775]) { g.fillStyle = '#c9cdcb'; g.beginPath(); g.arc(x, 806, 16, 0, 7); g.fill(); } for (const x of [55, 945]) { g.fillStyle = '#f7f4ea'; g.beginPath(); g.arc(x, 226, 15, 0, 7); g.fill(); }
  }),
  hgPhywe: front(730, 700, '#9ba548', [['n-Ge', 130, 60, 44, '#eef0d8', 600], ['PHYWE', 600, 60, 40, '#eef0d8', 600], ['11802.01', 600, 640, 34, '#eef0d8', 500]], g => { g.strokeStyle = '#cfd3c0'; g.lineWidth = 9; for (const L of [[[250, 700], [250, 520], [180, 440], [180, 350], [260, 350]], [[480, 700], [480, 520], [560, 440], [560, 350], [470, 350]], [[330, 700], [330, 560], [365, 520], [365, 400]], [[400, 700], [400, 600], [650, 560], [650, 180], [365, 180], [365, 300]]]) { g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } }),
  hgSpule: front(600, 480, '#d6d9d6', [['250', 300, 268, 96, '#1f2a5a', 700], ['Wdg.', 300, 336, 34, '#1f2a5a', 600], ['5 A', 96, 440, 30, '#1f2a5a', 600], ['0,6 Ω', 504, 440, 30, '#1f2a5a', 600]], g => { g.fillStyle = '#23262b'; for (const x of [40, 430]) for (let i = 0; i < 7; i++) { g.beginPath(); g.roundRect(x, 170 + i * 32, 130, 15, 7); g.fill(); } g.strokeStyle = '#aeb2b0'; g.lineWidth = 5; g.strokeRect(8, 8, 584, 464); }),
  hgSpulseite: front(480, 480, '#cdd1ce', [], g => { g.fillStyle = '#23262b'; for (let i = 0; i < 9; i++) { g.beginPath(); g.roundRect(90, 70 + i * 38, 300, 15, 7); g.fill(); } }), hgSpulgrau: { color: '#c9cdca', roughness: .5 },
  hgEisen: { color: '#5b6268', roughness: .38, metalness: .55 }, hgBlech: { color: '#474d53', roughness: .55, metalness: .4 }, hgKarton: { color: '#c4a273', roughness: .9 },
});
// ---------------------------------------------------------------- Magnet: Spalt um x = 0, Feld längs x, Achse in 165 mm Höhe
const sechs = (r, l) => { const f = new THREE.Shape(); for (let i = 0; i < 8; i++) { const w = PI / 8 + i * PI / 4; i ? f.lineTo(r * cos(w), r * sin(w)) : f.moveTo(r * cos(w), r * sin(w)); } return new THREE.ExtrudeGeometry(f, { depth: l, bevelEnabled: false }); };
// Polschuh: achtkantiger Block mit kegeligem Ende, der Zusatzpolschuh reicht bis an die Leiterplatte, dazu der Spannbügel mit Rändelschraube
export function polschuh(s, a, spalt) {
  s.kasten('hgEisen', .04, .012, .04, a * .08, .139, 0); s.dazu('hgEisen', sechs(.0245, .07).rotateY(PI / 2).translate(-.035, 0, 0), a * .085, .165, 0); s.zyl('hgEisen', .0225, .018, a * .129, .165, 0, { rz: -a * PI / 2, r2: .006, n: 8 });
  s.zyl('hgEisen', .0225, .01, a * .046, .165, 0, { ...quer, n: 40 }).zyl('hgEisen', .0225, .041 - spalt / 2 - .012, a * ((.041 + spalt / 2 + .012) / 2), .165, 0, { rz: a * PI / 2, r2: .0125, n: 40 }).zyl('chrom', .0125, .012, a * (spalt / 2 + .006), .165, 0, { ...quer, n: 34 });
  for (const c of seiten) s.kasten('hgBlech', .012, .078, .006, a * .08, .167, c * .0285); s.kasten('hgBlech', .012, .008, .063, a * .08, .208, 0).zyl('chrom', .0038, .03, a * .08, .214, 0, { n: 14 }).zyl('schwarz', .0085, .02, a * .08, .24, 0, { n: 18 }); for (const i of reihe(9)) s.kasten('hgGehaeuse', .0012, .018, .0175, a * .08, .24, 0, 0, i * PI / 9);
}
export function hallmagnet(s, spalt = .012, ohne = 0) {
  s.kasten('hgBlech', .2, .04, .04, 0, .02, 0); for (const x of [-.075, -.025, .025, .075]) s.zyl('schwarz', .0042, .0412, x, .02, 0, { ...tief, n: 16 }); for (const z of reihe(7)) s.kasten('hgEisen', .2004, .0006, .0012, 0, .0402, -.0165 + z * .0055);
  for (const a of seiten) {
    s.kasten('hgBlech', .04, .13, .04, a * .08, .085, 0);
    s.kasten('hgSpulgrau', .073, .078, .083, a * .08, .086, 0); bild(s, 'hgSpule', .072, .076, a * .08, .086, .0417); bild(s, 'hgSpule', .072, .076, a * .08, .086, -.0417, 0, PI); for (const c of seiten) bild(s, 'hgSpulseite', .08, .076, a * .08 + c * .0367, .086, 0, 0, c * PI / 2);
    for (const y of [.0455, .1265]) s.kasten('hgSpulgrau', .077, .005, .087, a * .08, y, 0); for (const c of seiten) s.zyl(c > 0 ? 'rot' : 'blau', .0056, .009, a * .08 + c * .024, .108, .0455, { ...tief, n: 18 }).zyl('chrom', .0022, .0094, a * .08 + c * .024, .108, .0457, { ...tief, n: 12 });
    if (a !== ohne) polschuh(s, a, spalt);
  }
}
// ---------------------------------------------------------------- Platinen, Ursprung im Kristall, Vorderseite +z
export function gePlatine(s) {
  s.kasten('hgSmd', .1, .086, .0002, 0, .0068, -.0004).dazu('hgPlatine', new THREE.PlaneGeometry(.1, .086), 0, .0068, 0); s.kasten('obOcker', .1, .086, .0016, 0, .0068, -.0012);
  s.kasten('hgKristall', .02, .0098, .001, 0, 0, .0007); for (const a of seiten) s.kasten('hgLot', .0036, .0104, .0014, a * .0098, 0, .0008); for (const [x, y] of [[-.009, .013], [.0085, -.0135]]) s.kasten('hgSmd', .0072, .0042, .002, x, y, .001);
  for (const i of reihe(10)) s.kasten('chrom', .0005, .012, .0005, -.0158 + i * .0035, .0555, .0002); for (const x of seiten) for (const y of [.043, .0113, -.0112]) s.zyl('hgLot', .0016, .0018, x * .0445, y, .0004, { ...tief, n: 14 });
}
export function phywePlatine(s) { s.kasten('obOcker', .073, .07, .003, 0, 0, -.0016).dazu('hgPhywe', new THREE.PlaneGeometry(.073, .07), 0, 0, 0); s.kasten('hgKristall', .02, .0098, .001, 0, 0, .0006); for (const a of seiten) s.kasten('hgLot', .003, .0104, .0013, a * .0098, 0, .0007); s.kasten('schwarz', .034, .008, .006, 0, -.033, .003); for (const i of reihe(8)) s.kasten('chrom', .0006, .007, .0006, -.0133 + i * .0038, -.0395, .003); }
// Hall-Effekt-Grundgerät: Frontplatte mit Fenster, dahinter das dunkle Gehäuse mit der Elektronik
export const HG = { quer: [[-.035, .108], [.055, .108]], hall: [[.0097, .132], [.0097, .0843]], seite: [.1, .087] };
export function grundgeraet(s, platine = true) {
  const f = new THREE.Shape(), r = .004, w = PB / 2, o = PH - MU, u = -MU; f.moveTo(-w + r, u); f.lineTo(w - r, u); f.quadraticCurveTo(w, u, w, u + r); f.lineTo(w, o - r); f.quadraticCurveTo(w, o, w - r, o); f.lineTo(-w + r, o); f.quadraticCurveTo(-w, o, -w, o - r); f.lineTo(-w, u + r); f.quadraticCurveTo(-w, u, -w + r, u);
  const l = new THREE.Path(); l.moveTo(-.043, -.04); l.lineTo(-.043, .04); l.lineTo(.043, .04); l.lineTo(.043, -.04); l.closePath(); f.holes.push(l);
  s.dazu('hgHolz', new THREE.ExtrudeGeometry(f, { depth: .0036, bevelEnabled: false }), 0, 0, 0); const v = new THREE.ShapeGeometry(f), P = v.attributes.position, T = v.attributes.uv; for (let i = 0; i < P.count; i++) T.setXY(i, (P.getX(i) + w) / PB, (P.getY(i) + MU) / PH); s.dazu('hgPlatte', v, 0, 0, .0038);
  s.kasten('hgGehaeuse', .119, .113, .043, 0, .1235, -.0218); s.kasten('hgLeiste', .062, .009, .011, 0, .0628, -.0072).kasten('hgGehaeuse', .05, .001, .003, 0, .0578, -.0072);
  for (const [x, m] of [[-.021, 0], [.01, 0]]) s.zyl('hgGehaeuse', .0062, .015, x, .16, .0113, { ...tief, n: 26 }).kasten('weiss', .0008, .006, .0004, x + .0015, .1625, .019, 0, 0, -.5 - m); s.zyl('chrom', .0042, .004, .042, .16, .0058, { ...tief, n: 6 }).zyl('chrom', .0014, .012, .042, .162, .011, { rx: PI / 2 - .4, n: 12 });
  for (const [m, x, y] of [['rot', ...HG.quer[0]], ['blau', ...HG.quer[1]], ['gruen', -.0096, .108], ['gruen', ...HG.hall[0]], ['gruen', ...HG.hall[1]]]) s.zyl(m, .0052, .0035, x, y, .0054, { ...tief, n: 26 }).zyl('schwarz', .0024, .0036, x, y, .0056, { ...tief, n: 14 }); s.zyl('schwarz', .0055, .003, .036, .0955, .0053, { ...tief, n: 24 });
  for (const a of seiten) for (const [i, y] of HG.seite.entries()) s.zyl(i ? 'blau' : 'rot', .0056, .003, a * .0605, y, -.022, { ...quer, n: 24 }).zyl('schwarz', .0024, .0032, a * .0606, y, -.022, { ...quer, n: 14 });
  s.zyl('chrom', .0062, .05, 0, -.085, -.006, { n: 22 }).zyl('chrom', .005, .042, 0, -.128, -.006, { n: 20 }); for (const y of [-.07, -.082]) s.zyl('hgLot', .003, .001, 0, y, .0042, { ...tief, n: 16 });
  if (platine) { const M = s.basis; s.basis = M.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, -.0014)); gePlatine(s); s.basis = M; }
}
const liegend = (s, y, fn) => { const M = s.basis; s.basis = M.clone().multiply(new THREE.Matrix4().makeTranslation(0, y, 0).multiply(new THREE.Matrix4().makeRotationX(-PI / 2))); fn(s); s.basis = M; };
MODELLE.hgGrundgeraet = { baue: s => liegend(s, .0435, s => { const M = s.basis; s.basis = M.clone().multiply(new THREE.Matrix4().makeTranslation(0, -.047, 0)); grundgeraet(s, false); s.basis = M; }), blick: 1.2, schatten: [.45] };
MODELLE.hgPlatine = { baue: s => liegend(s, .0022, gePlatine), blick: 1.1, schatten: [.35] };
MODELLE.hgPhywe = { baue: s => liegend(s, .0032, phywePlatine), blick: 1.1, schatten: [.35] };
// ---------------------------------------------------------------- Versuch
const feld = z => z.an && !z.offen ? z.pol * spulenfeld(z.M) : 0, hall = z => z.an ? rechne(z.I, feld(z), z.T, z.komp ? z.c : 0) : 0;          // mV
export const germanium = quelle => ({
  strom: true, blick: [.0, .14, .02, 1.12, .56, -.18, .38], details: [[-.05, .2, .06, .36, .3, -.4, .24, .1], [-.06, .165, .02, .1, .07, -.5, .12, .05], [.33, .03, .1, .3, .24, 0, 1.0]], blicke: ['Aufbau', 'Grundgerät', 'Kristall', 'Messgeräte'],
  wissen: 'Der vordere Polschuh verdeckt den Kristall. Nimm ihn ab, dann siehst du die Leiterplatte im Fenster. Der Kristall ist 20 mm lang, 10 mm breit und 1 mm dick. Im Modell enthält er 1,2 · 10²¹ frei bewegliche Elektronen je Kubikmeter. Das sind fast hundert Millionen Mal weniger als in Silber. Wird er heiß, entstehen zusätzlich Paare aus Elektronen und Löchern. Beide werden zur selben Seite gelenkt, deshalb wird die Hallspannung dann kleiner. Aufheizen und Abkühlen laufen im Modell etwa so schnell wie im echten Versuch.',
  start: { an: true, I: 0, M: 0, pol: 1, komp: true, c: 0, T: 22, heizt: false, offen: false },
  felder: (p, z) => [
    tasten(um(p, 'an', 'Netzgeräte ein', 'Netzgeräte aus', () => { if (!z.an) z.heizt = false; }, true), um(p, 'offen', 'Polschuh abnehmen', 'Polschuh ansetzen')), regler(p, 'Querstrom durch den Kristall', 'I', 0, 32, 1, 'mA', 0), regler(p, 'Magnetstrom', 'M', 0, 5, .25, 'A', 2), regler(p, 'Drehknopf COMP.', 'c', -1, 1, .01, '', 2),
    tasten(knopf(() => z.pol > 0 ? 'Magnet umpolen' : 'Magnet zurückpolen', () => { z.pol *= -1; }), um(p, 'heizt', 'Taster HEATER drücken', 'Heizung aus', null, false, () => !z.an)),
    werte(['Hallspannung', () => z.an ? n(hall(z), 1) + ' mV' : 'aus'], ['Feld laut Kalibrierkurve', () => n(1000 * feld(z)) + ' mT'], ['Temperatur des Kristalls', () => n(z.T) + ' °C'])
  ],
  gesperrt: z => !z.an, zeile: z => [n(z.I), n(1000 * feld(z)), n(z.T), n(hall(z), 1)],
  takt(z, dt, p) { const soll = z.heizt ? 235 : 22; z.T = soll + (z.T - soll) * exp(-dt / 70); if (z.T > 165) { z.heizt = false; p.melde('Bei 165 °C schaltet das Gerät die Heizung selbst ab. Beobachte jetzt die Hallspannung, während der Kristall abkühlt.'); } },
  bau(A, p) {
    ausruesten(A); const mx = -.06, mz = .02, w = .92, M = A.gruppe(s => hallmagnet(s, .008, -1), mx, 0, mz), P = A.gruppe(s => polschuh(s, -1, .008), 0, 0, 0, M); M.rotation.y = w; const G = A.gruppe(s => grundgeraet(s), 0, .165, 0, M); G.rotation.y = -PI / 2; G.position.x = -.0008;
    const c = cos(w), s0 = sin(w), welt = (x, y, z) => [mx + x * c + z * s0, y, mz - x * s0 + z * c], auf = (u, v, d = .02) => welt(-d, .165 + v, u);
    const kx = .33, kz = .1, mag = A.labor(.33, -.2), Q = quelle(A, -.44, -.12, 'kristall'); A.leiste([-.44, -.205], [.33, -.33, .05]); A.gruppe(s => { vc272(s, kx - .055, kz, 'V'); vc272(s, kx + .055, kz, 'V'); });
    const Uh = vcAnzeige({ ...A.W, eben: (...a) => A.eben(...a) }, kx - .055, kz, { art: 'mV' }), Up = vcAnzeige({ ...A.W, eben: (...a) => A.eben(...a) }, kx + .055, kz, { art: 'V' });
    // Leitungen: 12 V für den Querstrom, 15 V für die Heizung, Hallspannung, Temperaturausgang, Spulen
    const [r, b] = HG.quer, [h1, h2] = HG.hall; A.kabel('rot', Q.buchse(0, 1), [[-.44, .02, .05], [-.3, .12, .12]], auf(...r), .0019); A.kabel('blau', Q.buchse(0, -1), [[-.49, .02, .08], [-.32, .06, .19], [-.12, .16, .2]], auf(...b), .0019);
    const hz = i => welt(.022, .165 + HG.seite[i], -.068), tz = i => welt(.022, .165 + HG.seite[i], .068); A.kabel('rot', Q.buchse(1, 1), [[-.36, .02, .02], [-.26, .15, -.03]], hz(0), .0019); A.kabel('blau', Q.buchse(1, -1), [[-.38, .015, .04], [-.27, .1, .0]], hz(1), .0019);
    const C1 = vcBuchse('COM', kx - .055, kz), V1 = vcBuchse('V', kx - .055, kz), C2 = vcBuchse('COM', kx + .055, kz), V2 = vcBuchse('V', kx + .055, kz);
    A.kabel('gruen', auf(...h1), [[-.02, .3, .16], [.1, .12, .25]], V1, .0016); A.kabel('schwarz', auf(...h2), [[-.03, .2, .16], [.08, .06, .26]], C1, .0016); A.kabel('rot', tz(0), [[.1, .26, .08], [.26, .1, .22]], V2, .0016); A.kabel('blau', tz(1), [[.1, .22, .08], [.24, .07, .24]], C2, .0016);
    A.kabel('rot', mag.ort('plus'), [[.28, .02, -.05], [.16, .01, .02]], welt(.104, .108, .052)); A.kabel('blau', mag.ort('minus'), [[.24, .02, -.04], [.08, .01, .1]], welt(-.056, .108, .052)); A.kabel('gelb', welt(-.104, .108, .052), [welt(-.09, .04, .1), welt(.03, .03, .1)], welt(.056, .108, .052), .002);
    const led = A.punkt(.0018, '#ff4030', .048, .0955, .0045, G); A.klick([.09, .09, .09], welt(-.06, .165, 0), () => p.z.offen ? 'Polschuh ansetzen' : 'Polschuh abnehmen', () => { p.z.offen = !p.z.offen; }); A.klick([.05, .02, .02], welt(-.01, .262, .036), () => p.z.heizt ? 'Heizung ausschalten' : 'Taster HEATER drücken', () => { p.z.heizt = !p.z.heizt; }, () => p.z.an);
    let u = 0; A.zeige = (z, dt) => { P.position.set(z.offen ? -.07 : 0, z.offen ? -.139 : 0, z.offen ? .17 : 0); u += (hall(z) - u) * (dt ? min(1, dt * 5) : 1); Uh(z.an ? u / 1000 : 0, z.an); Up(z.an ? z.T / 100 : 0, z.an); mag.zeige(z.an, z.M * 1.2, z.M); Q.zeige[0](z.an ? n(12, 1) : ''); Q.zeige[1](z.an ? n(z.heizt ? 15 : 0, 1) : ''); led.visible = z.an && z.heizt; };
  }
});
