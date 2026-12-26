// Coulombsches Gesetz: Kraft zwischen zwei geladenen Kugeln, gemessen mit dem Sensor-CASSY 2.
// Aufbau nach den Fotos aus 063_Elektrostatik/06_Coulomb-Kraft: Kugel 1 fährt auf dem roten
// Messwagen, Kugel 2 sitzt am Kraftsensor, der Bewegungsaufnehmer an der linken Tischkante
// misst den Weg. Die Kiste mit Kugeln, Wagen und Sensoren liegt in A313, das CASSY in A315.
// Auf den Fotos fehlt, womit geladen wird; das Hochspannungsnetzgerät 25 kV (A313) steht hier
// nach dem Handblatt P3.1.2.2 mit auf dem Tisch.
//
//   q = C·U − (a/r)·q' mit C = 1,6 nC/kV. So stimmt die Kraft mit der Messung des Kurses überein
//   (1,5 bis 1,8 mN bei s = 0 und 15 kV); das Handblatt nennt etwas kleinere Ladungen (36 nC bei 25 kV)
//   F = k·[q1·q2/r² − 2a³·(q1² + q2²)/r⁵] mit dem Kugelradius a = 1,9 cm: Der zweite Teil ist
//   die Influenz, sie schwächt die Abstoßung bei kleinem Abstand (Näherung für zwei Kugeln)
//   r = s + 5 cm: Bei s = 0 sind die Mittelpunkte noch 5 cm auseinander (Messblatt des Kurses)
// Die Kugeln verlieren ihre Ladung langsam über die Isolierstäbe. Rauschen, Nullpunkt und Drift
// des Kraftsensors sind angenommen.
import * as THREE from 'three';
import { neueMaterialien, leinwand, mat } from './material.js';
import { MODELLE } from './modelle.js';
import * as lehr from './lehrmittel.js';
import { moebel } from './beweglich.js';
import { flaeche, schrift, strich, reihe, seiten, tief, quer, ring, kugel } from './nachbau.js';
import { stelle, cassy, sensorbox, CASSY, hv25, HV25, hvAnzeige, laptop, laptopSchirm } from './laborgeraete.js';
import { Aufbau, werkbank, stecker, leitung, leiste, netzstecker, leuchten, schein, klemm, zahl, weich } from './versuchsaufbau.js';
import { sondenhalter, sonde } from './hallwachs.js';
import { GERAEUSCH as Ton } from './ton.js';

const PI = Math.PI, { sin, cos, abs, exp, round, sqrt, random, hypot } = Math, K = 8.988e9;
export const COULOMB = { a: .019, r0: .05, C: 1.6e-9, smax: .3, tau: 900 }; // Kugelradius, kleinster Abstand der Mittelpunkte, Ladung je kV, Fahrweg, Zeitkonstante der Verluste
export const kraft = (q1, q2, r) => K * (q1 * q2 / r ** 2 - 2 * COULOMB.a ** 3 * (q1 * q1 + q2 * q2) / r ** 5);
const RZ = .125, X2 = -.09, HOCH = .305, X1 = X2 - COULOMB.r0, BAHN = [-.56, -.05], CA = [-.4, -.175], ST = [-.125, -.2], LT = [.2, -.085], LW = -.1, HV = [.5, -.03], SO = [.49, .16], LEISTE = [.34, .036, -.285]; // Schienenmitte, Kugel 2, Höhe der Kugeln, Kugel 1 bei s = 0, CASSY, Stativ, Laptop, Netzgerät, Sondenhalter

neueMaterialien({
  wagenrot: { color: '#b3232f', roughness: .42 }, schieneschwarz: { color: '#17181a', roughness: .38, metalness: .3 }, kugelchrom: { color: '#f2f3f4', roughness: .05, metalness: 1, spiegelstaerke: 1.5 }, dosenklar: { color: '#e6eaec', roughness: .22, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide }, dosenrand: { color: '#e3e8ea', roughness: .25, transparent: true, opacity: .55 }, stativgrau: { color: '#474b52', roughness: .5, metalness: .25 },
  schienenskala: flaeche(2000, 48, '#17181a', (g, b, h) => { for (let i = 0; i < 50; i++) { g.fillStyle = [0, 1, 4, 5, 8, 9].includes(Math.floor(i / 5)) ? '#c8322d' : '#ededea'; g.fillRect(i * 40 + 4, 12, 32, 24); } }),
  sensorpfeil: flaeche(420, 200, '#3c4147', g => { g.strokeStyle = g.fillStyle = '#0e1012'; g.lineWidth = 9; strich(g, 60, 74, 360, 74); for (const v of [-1, 1]) { g.beginPath(); g.moveTo(210 + v * 172, 74); g.lineTo(210 + v * 130, 54); g.lineTo(210 + v * 130, 94); g.fill(); } schrift(g, '−', 90, 138, 50, '#0e1012', 700); schrift(g, '+', 330, 138, 50, '#0e1012', 700); }),
  kistenblatt: flaeche(600, 800, '#f3f2ec', (g, b) => { schrift(g, 'Coulomb-Gesetz', b / 2, 90, 58, '#1d1f22', 700); g.fillStyle = '#c9cbc9'; g.fillRect(90, 160, 420, 270); g.fillStyle = '#55595c'; g.fillRect(150, 350, 250, 14); g.beginPath(); g.arc(210, 250, 22, 0, 7); g.arc(390, 250, 22, 0, 7); g.fill(); g.fillStyle = '#9b9d9b'; for (let i = 0; i < 9; i++) g.fillRect(90, 480 + i * 30, i % 4 === 3 ? 260 : 420, 7); }),
});

// ---------------------------------------------------------------- Teile
function schiene(s, x0, x1, z) { // Präzisions-Metallschiene 0,5 m mit Endstücken
  const l = x1 - x0, m = (x0 + x1) / 2; s.kasten('schieneschwarz', l, .008, .05, m, .008, z); for (const v of seiten) s.kasten('schieneschwarz', l, .024, .005, m, .018, z + v * .0235).kasten('schieneschwarz', l, .004, .01, m, .03, z + v * .021); s.dazu('schienenskala', new THREE.PlaneGeometry(l - .05, .0115), m, .0165, z + .0264);
  for (const v of seiten) { const x = v < 0 ? x0 + .013 : x1 - .013; s.kasten('klemmschwarz', .027, .032, .062, x, .017, z).kasten('klemmschwarz', .009, .02, .012, x, .04, z - .02); s.zyl('klemmschwarz', .0145, .006, x, .036, z + .004, { n: 30 }); for (const i of reihe(12)) { const a = i / 12 * 2 * PI; s.kasten('klemmschwarz', .003, .006, .003, x + cos(a) * .015, .036, z + .004 + sin(a) * .015, 0, -a); } }
}
function wagen(s, mitKugel = true) { // Mitte des Wagens; Isolierstab mit Kugel
  s.kasten('wagenrot', .1, .046, .054, 0, .06, 0).kasten('schwarz', .09, .012, .038, 0, .034, 0); for (const x of [-.032, .032]) for (const v of seiten) s.zyl('metall', .0026, .0016, x, .046, v * .0275, { ...tief, n: 12 }).zyl('schwarz', .008, .005, x, .036, v * .0155, { ...tief, n: 20 }); s.zyl('schwarz', .0044, .003, .0508, .066, 0, { ...quer, n: 16 });
  s.kasten('metall', .026, .0012, .013, -.034, .0838, .002, .12, .25).kasten('metall', .014, .006, .01, -.031, .0868, .004, .3, .25).kasten('rot', .014, .01, .008, -.057, .05, 0).kasten('rot', .005, .02, .006, -.063, .052, 0); if (!mitKugel) return; s.zyl('schwarz', .0062, .006, 0, .086, 0, { n: 24 }).zyl('schwarz', .0034, HOCH - .086 - .015, 0, (HOCH + .071) / 2, 0, { n: 20 }).zyl('gummirot', .0036, .004, 0, HOCH - .0205, 0, { n: 16 }); kugel(s, 'kugelchrom', COULOMB.a, 0, HOCH, 0, 56);
}
function stativ(s, x, z) { // V-Fuß, Stange, Muffe und Kraftsensor; die Kugel zeigt nach vorn
  const arm = (a, b, q) => { const l = hypot(b[0] - a[0], b[1] - a[1]); s.kasten('stativgrau', l, .022, .024, (a[0] + b[0]) / 2, .017 + q, (a[1] + b[1]) / 2, 0, -Math.atan2(b[1] - a[1], b[0] - a[0])); }, A = [x + .085, z + .05], B = [x - .07, z - .035], C = [x - .055, z + .115]; arm(A, B, 0); arm(A, C, 0); arm([x - .02, z - .012], [x - .012, z + .085], .002); s.zyl('stativgrau', .017, .034, x, .022, z, { n: 26, r2: .014 }).zyl('chrom', .009, .012, ...[A[0] - .01, .034, A[1] - .003], { n: 20, r2: .003 }).zyl('metall', .002, .05, A[0] + .02, .02, A[1], { ...quer, n: 10 });
  for (const [a, c] of [B, C]) { s.zyl('stativgrau', .013, .016, a, .008, c, { n: 22 }).zyl('metall', .003, .036, a, .04, c, { n: 12 }).zyl('klemmschwarz', .013, .01, a, .06, c, { n: 6 }); for (const i of reihe(5)) { const w = i / 5 * 2 * PI; s.zyl('klemmschwarz', .0052, .0105, a + cos(w) * .0125, .06, c + sin(w) * .0125, { n: 14 }); } }
  s.zyl('chrom', .006, .32, x, .18, z, { n: 24 }).kasten('metall', .03, .034, .03, x + .004, HOCH + .004, z).kasten('schwarz', .012, .012, .031, x + .004, HOCH + .004, z).zyl('metall', .003, .03, x - .024, HOCH + .008, z, { ...quer, n: 12 }).kasten('klemmschwarz', .005, .013, .03, x - .04, HOCH + .008, z, 0, 0, .15).zyl('metall', .003, .04, x + .012, HOCH + .008, z - .022, { ...tief, n: 12 }).kasten('klemmschwarz', .03, .013, .005, x + .012, HOCH + .008, z - .044, 0, 0, .3);
  sensor(s, X2, HOCH, z + .075); s.zyl('metall', .0036, .03, X2 - .018, HOCH, z, { ...quer, n: 14 });
}
function sensor(s, x, y, z) { // Kraftsensor: heller Kasten, dunkle Stirn mit Pfeil, Isolierstab, Kugel 2
  s.kasten('hvbeige', .036, .034, .155, x, y, z).kasten('stativgrau', .0365, .0345, .02, x, y, z + .086).dazu('sensorpfeil', new THREE.PlaneGeometry(.034, .0162), x, y + .006, z + .0962); for (const w of [-.06, .06]) for (const v of seiten) s.zyl('metall', .0016, .0008, x + v * .014, y + .0172, z + w, { n: 10 }); s.zyl('schwarz', .0034, .012, x - .02, y - .002, z - .05, { ...quer, n: 14 }).zyl('schwarz', .0045, .02, x, y - .025, z + .086, { n: 16 }).zyl('metall', .002, .012, x, y - .012, z + .086, { n: 10 });
}
const stab2 = s => { const z0 = ST[1] + .075 + .096; s.zyl('schwarz', .0034, RZ - z0 - .012, X2, HOCH, (RZ + z0 - .012) / 2, { ...tief, n: 20 }); kugel(s, 'kugelchrom', COULOMB.a, X2, HOCH, RZ, 56); };
function kiste(s, stufe) { // klare Kunststoffkiste aus A313; Deckel mit Anleitung
  const B = .56, H = .15, T = .36, w = .004; const hin = (m, b, h, t, x, y, z) => s.kasten(m, b, h, t, x, y, z); hin('dosenklar', B - .02, w, T - .02, 0, .003, 0); for (const v of seiten) { hin('dosenklar', B - .01, H, w, 0, H / 2, v * (T / 2 - .006)); hin('dosenklar', w, H, T - .012, v * (B / 2 - .006), H / 2, 0); hin('dosenrand', B + .012, .012, .012, 0, H, v * T / 2); hin('dosenrand', .012, .012, T, v * B / 2, H, 0); }
  schiene(s, -.255, .255, .11); stelle(s, .14, -.02, .2, m => wagen(m, false)); s.kasten('hvbeige', .155, .034, .036, -.14, .025, -.06, 0, .08).kasten('stativgrau', .02, .0345, .0365, -.055, .025, -.067, 0, .08); for (const [x, z, a] of [[-.02, .045, .1], [.02, -.12, -.06]]) { s.zyl('schwarz', .0034, .2, x - .11 * cos(a), .022, z + .11 * sin(a), { rz: PI / 2, ry: a, n: 14 }); kugel(s, 'kugelchrom', COULOMB.a, x, .0245, z, 40); }
  s.rohr('schwarz', reihe(52).map(i => [.18 + cos(i * .4) * .04, .012 + i * .0007, -.12 + sin(i * .4) * .035]), .0026, 7).kasten('cassyweiss', .05, .018, .062, .06, .016, -.13, 0, .3).kasten('cassyweiss', .05, .018, .062, -.23, .016, .02, 0, 1.2); s.zyl('schwarz', .026, .008, -.21, .012, -.13, { n: 40 }).kasten('klemmschwarz', .045, .03, .045, -.2, .02, -.12, 0, .4);
  const deckel = d => { d.kasten('dosenklar', B, .004, T, 0, .012, 0); for (const v of seiten) d.kasten('dosenrand', B + .016, .016, .006, 0, .006, v * (T / 2 + .004)).kasten('dosenrand', .006, .016, T + .012, v * (B / 2 + .006), .006, 0); d.dazu('kistenblatt', new THREE.PlaneGeometry(.21, .28), .01, .0148, .01, -PI / 2, 0, -PI / 2 - .12); }, A = s.basis; s.basis = A.clone().multiply(stufe ? new THREE.Matrix4().makeRotationX(-1.22).setPosition(0, .172, -T / 2 - .075) : new THREE.Matrix4().setPosition(0, H + .001, 0)); deckel(s); s.basis = A;
}
MODELLE.coulombkiste = { baue: kiste, laengs: true, stufen: ['schließen', 'öffnen'], schatten: [.3, .3] };

function aufbau(s) {
  schiene(s, ...BAHN, RZ); stativ(s, ...ST); stab2(s); stelle(s, ...CA, 0, cassy); const top = CASSY.h + .0036; for (const k of ['A', 'B']) stelle(s, CA[0] + CASSY.input[k][0], CA[1] + CASSY.input[k][1], 0, sensorbox, top); stelle(s, ...LT, LW, laptop); hv25(s, ...HV); sondenhalter(s, ...SO);
  // Kabel: Kraftsensor zum Eingang B, USB zum Laptop, 12 V und Netz
  const kx = CA[0] + CASSY.input.B[0], kz = CA[1] + CASSY.input.B[1], kab = [[kx, top + .076, kz], [kx + .004, top + .1, kz + .006], [kx + .03, .12, kz + .01], [kx + .052, .04, kz + .02], [-.29, .004, -.13]]; for (let i = 0; i <= 14; i++) { const a = i / 14 * 4 * PI; kab.push([-.255 + i * .003 + cos(a) * .024, .003 + (i % 7) * .0008, -.1 + sin(a) * .02]); } kab.push([-.185, .003, -.11], [-.165, .05, -.165], [-.16, .2, -.19], [-.135, .29, -.18], [X2 - .026, HOCH - .002, ST[1] + .025]); s.rohr('schwarz', kab, .0019, 8, 5);
  leitung(s, 'kabelgrau', [[CA[0] - .062, .024, CA[1] + CASSY.usb], [CA[0] - .085, .022, CA[1] + CASSY.usb]], [[-.53, .004, -.12], [-.52, .004, -.29], [-.3, .004, -.33], [.1, .004, -.33], [.38, .004, -.24], [.385, .006, -.1]], [[LT[0] + .165, .01, LT[1] - .03], [LT[0] + .18, .01, LT[1] - .035]], .002); s.kasten('kabelgrau', .02, .006, .013, LT[0] + .163, .01, LT[1] - .03, 0, LW).kasten('kabelgrau', .024, .007, .012, CA[0] - .068, .024, CA[1] + CASSY.usb);
  leiste(s, LEISTE[0], LEISTE[2], .2); leitung(s, 'schwarz', [[HV[0] + .04, .04, HV[1] - HV25.t], [HV[0] + .04, .035, HV[1] - HV25.t - .02]], [[HV[0] - .01, .012, -.315]], netzstecker(s, LEISTE[0] + .056, LEISTE[2]), .0032); { const o = [CA[0] - .03, top, CA[1] + .086]; s.zyl('schwarz', .0045, .018, o[0], o[1] + .011, o[2], { n: 16 }); leitung(s, 'schwarz', [[o[0], o[1] + .02, o[2]], [o[0] - .006, o[1] + .035, o[2] + .004]], [[CA[0] - .08, .02, -.05], [-.545, .004, -.1], [-.535, .004, -.3], [-.3, .004, -.342], [.1, .004, -.342], [.24, .03, -.31]], netzstecker(s, LEISTE[0] - .056, LEISTE[2]), .0018); }
}
MODELLE.coulombversuch = { baue: aufbau, schatten: [.24] };

const FARBEN = ['#ffb84d', '#5fb4ff', '#7ddc8a', '#ff8fa6'], TINTE = ['#c0392b', '#1f5fc4', '#1c7a3c', '#8a3fb0'];
class Coulombversuch extends Aufbau {
  titel = 'Coulomb-Kraft mit CASSY'; s = .3; ziel = .3; q1 = 0; q2 = 0; U = 0; plus = true; lade = null; null_ = 0; drift = 0; F = 0; sNull = 0; misst = false; reihen = []; art = 0; plusR = 0; kante = .7; haengt = true; B = null; zeit = 0;
  constructor(app) {
    super(); let cassyfrei = 1; this.richteEin(app, { name: 'Coulombsches Gesetz mit Sensor-CASSY 2', kurz: 'Coulomb-Versuch', modell: 'coulombversuch', mass: [1.16, .35, .58], stamm: ['A313', 10.93, 2.45], leiste: LEISTE, teile: t => t.modell === 'coulombkiste' || t.modell === 'cassy', einzeln: t => t.modell === 'coulombkiste' || t.modell === 'hv25' || t.modell === 'cassy' && cassyfrei-- > 0 }); app.coulomb = this;
    const cm = v => zahl(v * 100, 1) + ' cm';
    this.felder = [
      { art: 'bild', name: 'Messwerte am Laptop', b: 340, h: 216, zeichne: (g, b, h) => this.diagramm(g, b, h) },
      { art: 'werte', liste: [['Weg s (Eingang A)', () => zahl(this.sAnzeige * 100, 2) + ' cm'], ['Kraft F (Eingang B)', () => zahl(this.FAnzeige * 1e3, 2) + ' mN']] },
      { art: 'knoepfe', liste: [{ haupt: true, titel: 'Messwerte bei jeder Bewegung des Wagens aufnehmen (Leertaste)', text: () => this.misst ? 'Messung stoppen' : 'Messung starten', tun: () => this.miss() }, { text: () => 'Messungen löschen', tun: () => { this.reihen = []; this.misst = false; }, fest: () => !this.reihen.length }] },
      { art: 'regler', name: 'Messwagen', min: 0, max: COULOMB.smax, stufe: .001, sprung: .005, lies: () => this.ziel, stelle: v => { this.ziel = v; app.unruhe(); }, text: () => cm(this.s) + ' vom Anschlag' },
      { art: 'knoepfe', liste: [{ titel: 'Anzeige der Kraft auf null setzen (K)', text: () => 'Kraft → 0 ←', tun: () => this.nulleKraft() }, { titel: 'Anzeige des Weges auf null setzen (W)', text: () => 'Weg → 0 ←', tun: () => { this.sNull = this.s; } }] },
      { art: 'regler', name: 'Hochspannung', min: 0, max: 25, stufe: .5, sprung: 1, lies: () => this.U, stelle: v => { this.U = v; app.unruhe(); }, text: v => zahl(v, 1) + ' kV' },
      { art: 'wahl', name: 'Hochspannungskabel am', werte: ['Pluspol', 'Minuspol'], lies: () => this.plus ? 0 : 1, stelle: i => this.pole(!i), fest: () => !!this.lade },
      { art: 'knoepfe', liste: [{ titel: 'Kugel auf dem Wagen mit der Spitze berühren (1)', text: () => 'Kugel 1 laden', tun: () => this.ladeKugel(1), fest: () => !!this.lade }, { titel: 'Kugel am Kraftsensor mit der Spitze berühren (2)', text: () => 'Kugel 2 laden', tun: () => this.ladeKugel(2), fest: () => !!this.lade }, { titel: 'Beide Kugeln mit der Hand berühren (E)', text: () => 'Beide entladen', tun: () => this.entlade(), fest: () => !!this.lade }] },
      { art: 'wahl', name: 'Diagramm', werte: ['Kraft über s', 'Kraft über 1/r²'], lies: () => this.art, stelle: i => { this.art = i; } },
      { art: 'regler', name: 'Zum Weg addieren: kleinster Abstand', min: 0, max: .08, stufe: .001, sprung: .005, lies: () => this.plusR, stelle: v => { this.plusR = v; }, text: v => cm(v), wenn: () => this.art === 1 },
    ];
    this.extra = { text: () => 'Abbauen', titel: 'Alles zurück in die Schränke', tun: () => this.abbauen() }; this.tasten = { Digit1: () => this.ladeKugel(1), Digit2: () => this.ladeKugel(2), KeyE: () => this.entlade(), KeyK: () => this.nulleKraft(), KeyW: () => { this.sNull = this.s; } };
  }
  wissen = '<li><b>So wird gemessen:</b> Fahre den Wagen weit weg, setze die Kraft auf null und lade beide Kugeln mit 15 kV. Drehe die Hochspannung danach auf null zurück, starte die Messung und fahre den Wagen langsam an die Kugel 2 heran.</li><li><b>Ladung:</b> Das Handblatt gibt für 5, 10, 15, 20 und 25 kV die Ladungen 7, 14, 22, 28 und 36 nC an. Prüfe, ob die Kraft proportional zu jeder der beiden Ladungen ist.</li><li><b>Abstand:</b> Das CASSY misst nur den Weg s. Bei s = 0 sind die Mittelpunkte der Kugeln schon 5 cm voneinander entfernt, also gilt r = s + 5 cm. Wähle das Diagramm F über 1/r² und addiere diesen Abstand. Was ändert sich?</li><li><b>Coulombsches Gesetz:</b> Aus der Steigung der Geraden folgt k·q₁·q₂. Berechne daraus die elektrische Feldkonstante ε₀ und vergleiche sie mit 8,85 · 10⁻¹² As/(Vm).</li><li><b>Vorzeichen:</b> Lade eine Kugel positiv und die andere negativ. Vergleiche die Beträge der Kräfte bei gleichem Abstand.</li><li><b>Influenz:</b> Nur eine Kugel ist geladen. Wirkt trotzdem eine Kraft? Warum weichen die Messwerte bei kleinem Abstand von der Geraden ab?</li><li><b>Verluste:</b> Warte einige Minuten und miss noch einmal. Wo ist die Ladung geblieben?</li>';
  tipp() {
    if (!this.strom) return 'Das Terminal führt keinen Strom. Schalte die Steckdosen am Bedienfeld ein.'; if (this.lade) return 'Die Spitze des Hochspannungskabels berührt die Kugel. Hochspannung nie an Körper oder Kleidung bringen.'; const l1 = abs(this.q1) > 1e-9, l2 = abs(this.q2) > 1e-9;
    if (!l1 && !l2) return this.s < .15 ? 'Fahre den Wagen zuerst weit weg, damit sich die Kugeln beim Laden nicht beeinflussen.' : abs(this.FAnzeige) > 1.2e-4 ? 'Beide Kugeln sind ungeladen, trotzdem zeigt der Kraftsensor etwas an. Setze die Kraft auf null.' : this.U < 1 ? 'Stelle die Hochspannung ein, zum Beispiel 15 kV, und lade beide Kugeln.' : 'Lade nun Kugel 1 und Kugel 2 mit der Spitze des Hochspannungskabels.';
    if (!l1 || !l2) return 'Erst eine Kugel ist geladen. Lade die andere, oder prüfe, ob schon jetzt eine Kraft wirkt.'; if (!this.misst && !this.reihen.length) return 'Starte die Messung und fahre den Wagen langsam an die Kugel 2 heran.'; if (this.misst) return this.s < .004 ? 'Näher geht es nicht. Stoppe die Messung.' : 'Bei jeder Bewegung des Wagens kommen Messwerte dazu. Fahre ihn über den ganzen Weg.';
    if (this.art === 0) return 'Die Kraft nimmt mit dem Abstand schnell ab. Wechsle zum Diagramm F über 1/r².'; return this.plusR < .02 ? 'Das ist noch keine Gerade: s ist nur der Weg des Wagens. Addiere den kleinsten Abstand der beiden Mittelpunkte, er beträgt 5 cm.' : 'Passt eine Gerade? Miss auch mit halber Ladung und mit entgegengesetzten Vorzeichen.';
  }

  // ------------------------------------------------------------ Aufstellen: linke Tischkante suchen
  stelleAuf(o, dauer, danach) {
    const T = o.rt, k = T?.flaechen?.[0]; if (k) {
      const L = Math.max(k.b, k.t), c = cos(o.g), d = sin(o.g), lage = () => (T.x - o.x) * c - (T.z - o.z) * d, luft = L / 2 - lage() - .61; // so viel Platz bleibt links vom Aufbau
      if (luft > .01 && !lehr.teile.some(q => q !== this.t && q.draussen && q.ort?.rt === T)) o = { ...o, x: o.x - luft * c, z: o.z + luft * d };
      this.kante = L / 2 - lage(); const px = o.x - (this.kante + .07) * c, pz = o.z + (this.kante + .07) * d; this.haengt = !moebel.some(M => M !== T && M.raum === T.raum && M.flaechen?.some(f => { const x = px - M.x, z = pz - M.z, a = x * cos(M.w) - z * sin(M.w), b = x * sin(M.w) + z * cos(M.w); return abs(a - (f.u || 0)) < f.b / 2 + .04 && abs(b - (f.v || 0)) < f.t / 2 + .04; }));
    } else { this.kante = .62; this.haengt = true; } return super.stelleAuf(o, dauer, danach);
  }

  // ------------------------------------------------------------ Bewegliches
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), S = this.B = {}, E = this.kante - this.t.mitte[0]; S.wagen = W.gruppe(s => wagen(s), 0, 0, RZ); S.sonde = W.gruppe(s => sonde(s)); S.hv = hvAnzeige(W, ...HV);
    // Bewegungsaufnehmer an der linken Tischkante: Klemme, Kasten, Rad, Faden mit Massestück
    const rx = S.rx = -E - .045, ry = S.ry = .052; W.gruppe(s => { s.kasten('hammerschlag', .1, .011, .03, -E + .012, .0065, RZ - .012).kasten('hammerschlag', .02, .03, .03, -E - .03, .02, RZ - .012); if (this.haengt) s.kasten('hammerschlag', .016, .075, .028, -E - .016, -.036, RZ - .012).kasten('hammerschlag', .05, .012, .028, -E + .004, -.07, RZ - .012).zyl('metall', .0035, .03, -E + .014, -.054, RZ - .012, { n: 12 }).zyl('metall', .0052, .21, -E - .036, -.1, RZ - .012, { n: 18 }); s.kasten('klemmschwarz', .046, .05, .026, rx, ry, RZ - .022).kasten('schwarz', .04, .044, .004, rx, ry, RZ - .037); for (const a of seiten) for (const b of seiten) s.zyl('metall', .0018, .001, rx + a * .018, ry + b * .02, RZ - .0085, { ...tief, n: 10 });
      leitung(s, 'schwarz', [[rx + .02, ry - .01, RZ - .036], [rx + .03, ry - .02, RZ - .05]], [[-E + .05, .004, .04], [Math.max(-E + .04, -.54), .004, -.09], [CA[0] - .09, .02, -.2], [CA[0] - .03, .12, -.262]], [[CA[0] + CASSY.input.A[0], .125, CA[1] + CASSY.input.A[1]], [CA[0] + CASSY.input.A[0], .15, CA[1] + CASSY.input.A[1]]], .0019); });
    S.rad = W.gruppe(s => { s.zyl('schwarz', .0255, .007, 0, 0, 0, { ...tief, n: 48 }).zyl('anthrazit', .009, .0095, 0, 0, 0, { ...tief, n: 26 }).zyl('metall', .003, .011, 0, 0, 0, { ...tief, n: 14 }); ring(s, 'klemmschwarz', .0265, .0022, 0, 0, .003, 0, 0, 0); ring(s, 'klemmschwarz', .0265, .0022, 0, 0, -.003, 0, 0, 0); for (const i of reihe(6)) { const a = i / 6 * 2 * PI; s.zyl('anthrazit', .0045, .0076, cos(a) * .0165, sin(a) * .0165, 0, { ...tief, n: 16 }); } }, rx, ry, RZ + .002);
    const faden = () => { const n = new THREE.Mesh(new THREE.CylinderGeometry(.0006, .0006, 1, 6), mat('schwarz~', raum)); n.raycast = () => {}; g.add(n); return n; }; S.faden = faden(); S.senk = faden(); S.senk.visible = this.haengt; S.masse = W.gruppe(s => s.zyl('metall', .0048, .018, 0, -.012, 0, { n: 20 }).zyl('metall', .0012, .008, 0, 0, 0, { n: 10 })); S.masse.visible = this.haengt;
    // Hochspannungskabel und Erdung, je nach Pol
    S.kabel = new THREE.Mesh(new THREE.BufferGeometry(), mat('schwarz~', raum)); S.kabel.name = 'schwarz'; S.kabel.raycast = () => {}; g.add(S.kabel); k.userData.netze.push(S.kabel); this.kabelkey = ''; const [hx, hz] = HV, P = v => [hx + (v ? HV25.plus : HV25.minus)[0], (v ? HV25.plus : HV25.minus)[1], hz + .022]; S.pol = [true, false].map(v => W.gruppe(s => { stecker(s, 'schwarz', ...P(v), 0, .0062); const e = P(!v); leitung(s, 'erdgelb', stecker(s, 'erdgelb', ...e), [[e[0] * .55 + hx * .45, .012, hz + .1]], stecker(s, 'erdgelb', hx + HV25.erde[0], HV25.erde[1], hz + .004)); }));
    // Leuchtbalken am CASSY: rot an den Eingängen, grün an USB und rechts
    const by = CASSY.h / 2 + .0135; S.balken = []; for (const [v, z, l, f] of [[-1, -.055, .13, '#ff3528'], [-1, .083, .055, '#2dff55'], [1, -.088, .05, '#2dff55'], [1, .002, .05, '#2dff55']]) { S.balken.push(W.eben(new THREE.PlaneGeometry(l, .0145).rotateY(v * PI / 2), leuchten({ color: f }), CA[0] + v * (CASSY.b / 2 - .0002), by, CA[1] + z)); const q = W.eben(new THREE.PlaneGeometry(.16, l + .12).rotateX(-PI / 2), schein({ map: S.lampe ||= W.punkt(.01, '#fff', 0, -1, 0).material.map, color: f, opacity: .42 }), CA[0] + v * (CASSY.b / 2 + .025), .0012, CA[1] + z); S.balken.push(q); }
    this.schirm ||= leinwand(1160, 696, () => {}); S.schirm = laptopSchirm(W, this.schirm, ...LT, LW); this.schirmkey = ''; S.funke = W.punkt(.05, '#b9ccff', 0, HOCH, RZ); S.funke.visible = false;
    const zieh = (m, t, f) => { this.griff(g, ...m, t, f); this.griffe.at(-1).userData.aktion.zieht = true; S.griff = this.griffe.at(-1); }; zieh([[.12, .08, .08], [0, .06, RZ]], () => 'Messwagen verschieben', () => {}); this.griff(g, [.05, .05, .05], [0, HOCH, RZ], () => 'Kugel 1 laden', () => this.ladeKugel(1)); S.griff1 = this.griffe.at(-1); this.griff(g, [.05, .05, .05], [X2, HOCH, RZ], () => 'Kugel 2 laden', () => this.ladeKugel(2)); this.griff(g, [.05, .05, .19], [X2, HOCH, ST[1] + .08], () => 'Kraft auf null setzen', () => this.nulleKraft());
    this.griff(g, [.2, .24, .27], [HV[0], .12, HV[1] - .11], () => this.plus ? 'Kabel an den Minuspol stecken' : 'Kabel an den Pluspol stecken', () => this.pole(!this.plus)); this.griff(g, [.33, .22, .24], [LT[0], .11, LT[1]], () => this.misst ? 'Messung stoppen' : 'Messung starten', () => this.miss());
  }
  greift(strahl) { // Wagen folgt dem Zeiger in der Höhe des Wagens
    const bei = r => { const o = this.innen.worldToLocal(r.origin.clone()), d = this.innen.worldToLocal(r.origin.clone().add(r.direction)).sub(o), t = (.06 - o.y) / d.y; return t > 0 ? o.x + d.x * t : null; }, a = bei(strahl), s = this.s; if (a === null) return null; return { zieh: r => { const x = bei(r); if (x !== null) { this.ziel = klemm(round((s - (x - a)) * 1000) / 1000, 0, COULOMB.smax); this.app.unruhe(); } }, lass: () => {} };
  }
  zeige(dt) {
    const S = this.B, x1 = X1 - this.s; let neu = false; if (S.sicht !== this.s) { S.sicht = this.s; neu = true; S.wagen.position.x = S.griff.position.x = S.griff1.position.x = x1; S.rad.rotation.z = -this.s / .0265; const a = new THREE.Vector3(S.rx, S.ry + .0268, RZ + .002), b = new THREE.Vector3(x1 - .065, .052, RZ), d = b.clone().sub(a), l = d.length(); S.faden.scale.set(1, l, 1); S.faden.position.copy(a).addScaledVector(d, .5); S.faden.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); const h = .23 + this.s; S.senk.scale.set(1, h, 1); S.senk.position.set(S.rx - .0268, S.ry - h / 2, RZ + .002); S.masse.position.set(S.rx - .0268, S.ry - h, RZ + .002); }
    // Spitze des Hochspannungskabels: vom Halter zur Kugel und zurück
    let e = 0, A = [SO[0] - .016, .195, SO[1]], Z = A, w = 0; if (this.lade) { const L = this.lade; L.t += dt; e = weich(L.t < .7 ? L.t / .7 : L.t < 1.1 ? 1 : 1 - (L.t - 1.1) / .6); const x = L.n === 1 ? x1 : X2, a = .95; Z = [x + cos(a) * COULOMB.a, HOCH + sin(a) * COULOMB.a, RZ]; w = a; if (L.t >= .7 && !L.da) { L.da = true; this.uebertrage(L.n); } if (L.t > 1.7) this.lade = null; neu = true; }
    const p = S.sonde.position; p.set(A[0] + (Z[0] - A[0]) * e, A[1] + (Z[1] - A[1]) * e + .1 * sin(e * PI), A[2] + (Z[2] - A[2]) * e); S.sonde.rotation.z = w * Math.min(1, e * 1.6);
    const key = [e.toFixed(3), this.plus].join(); if (key !== this.kabelkey) { this.kabelkey = key; neu = true; const c = cos(S.sonde.rotation.z), d = sin(S.sonde.rotation.z), v = this.plus ? HV25.plus : HV25.minus, h = [HV[0] + v[0], v[1], HV[1] + .058], q = l => [p.x + c * l, p.y + d * l, p.z]; const P = [h, [h[0], h[1] - .012, h[2] + .025], [HV[0] + .09, .0045 + .1 * e, .075], [HV[0] + .13, .0045 + .16 * e, .16], [HV[0] + .13 - .1 * e, .03 + .24 * e, .17], q(.185), q(.15)].map(q => new THREE.Vector3(...q)); S.kabel.geometry.dispose(); S.kabel.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, false, 'centripetal'), 70, .0034, 8); S.pol.forEach((b, i) => { b.visible = i === (this.plus ? 0 : 1); }); }
    const an = this.strom; if (S.hv.zeige(an, this.U)) neu = true; if (S.an !== an) { S.an = an; neu = true; for (const b of S.balken) b.visible = an; } if (this.blitz > 0) { this.blitz = Math.max(0, this.blitz - dt * 5); S.funke.visible = this.blitz > .02; S.funke.material.opacity = this.blitz; S.funke.position.copy(p); neu = true; }
    this.schirmzeit = (this.schirmzeit || 0) + dt; if (this.schirmzeit > .2) { const k2 = [this.sAnzeige.toFixed(4), (this.FAnzeige * 1e3).toFixed(2), this.reihen.reduce((a, r) => a + r.length, 0), this.art, this.plusR, this.misst, an].join(); if (k2 !== this.schirmkey && (this.app.geraeteplatz.geraet === this || !this.schirmkey)) { this.schirmzeit = 0; this.schirmkey = k2; this.male(this.schirm.image.getContext('2d')); this.schirm.needsUpdate = true; neu = true; } } return neu;
  }

  // ------------------------------------------------------------ Bedienen und rechnen
  beginne() { Object.assign(this, { s: .25, ziel: .25, q1: 0, q2: 0, U: 0, plus: true, lade: null, null_: 0, versatz: (.35 + random() * .3) * 1e-3 * (random() < .5 ? -1 : 1), drift: 0, rausch: 0, F: 0, sNull: 0, misst: false, reihen: [], art: 0, plusR: 0, kabelkey: '', schirmkey: '', blitz: 0 }); }
  get r() { return this.s + COULOMB.r0; }
  get sAnzeige() { return this.strom ? this.s - this.sNull : 0; }
  get FAnzeige() { return this.strom ? this.F - this.null_ : 0; }
  nulleKraft() { this.null_ = this.F; Ton.rad(); this.app.unruhe(); }
  pole(plus) { if (this.plus === plus || this.lade) return; this.plus = plus; Ton.rad(); this.app.unruhe(); }
  ladeKugel(n) { if (this.lade) return; this.lade = { n, t: 0 }; this.app.unruhe(); }
  uebertrage(n) { const a = COULOMB.a / this.r, U = this.strom ? (this.plus ? 1 : -1) * this.U : 0, [von, zu] = n === 1 ? ['q2', 'q1'] : ['q1', 'q2'], q = COULOMB.C * U - a * this[von]; if (abs(q - this[zu]) > 3e-9) { this.blitz = 1; Ton.funke(0, .3); } this[zu] = q; }
  entlade() { if (this.lade) return; if (abs(this.q1) + abs(this.q2) > 3e-9) Ton.funke(0, .2); this.q1 = this.q2 = 0; this.app.unruhe(); }
  miss() { this.misst = !this.misst; if (this.misst) { if (this.reihen.length >= 4) this.reihen.shift(); this.reihen.push([]); this.letzt = null; } else if (!this.reihen.at(-1)?.length) this.reihen.pop(); Ton.rad(); this.app.unruhe(); }
  leer(an) { if (an) this.miss(); }
  blick() { return { mitte: this.welt(-.07, .14, .0), w: this.t.ort.g, a: 0, b: .5, breite: 1.34, hoch: .62, von: .5 }; }
  rechne(dt) {
    const v = this.misst ? .045 : .2, d = klemm(this.ziel - this.s, -v * dt, v * dt); this.s = abs(this.ziel - this.s) < 1e-5 ? this.ziel : this.s + d; const w = exp(-dt / COULOMB.tau); this.q1 *= w; this.q2 *= w;
    this.drift = klemm(this.drift + (random() - .5) * 2e-5 * sqrt(dt), -6e-5, 6e-5); this.rausch += ((random() - .5) * (2.4e-4 + abs(d / dt) * 2e-3) - this.rausch) * Math.min(1, dt * 14); const F = kraft(this.q1, this.q2, this.r) + this.versatz + this.drift + this.rausch; this.F += (F - this.F) * (1 - exp(-dt / .03));
    if (this.misst && this.strom) { const R = this.reihen.at(-1); if (R && (this.letzt === null || abs(this.s - this.letzt) >= .0025) && R.length < 400) { this.letzt = this.s; R.push([this.sAnzeige, this.FAnzeige]); } }
  }

  // ------------------------------------------------------------ Diagramm: im Bedienfeld dunkel, am Laptop hell
  punkte(R) { return this.art ? R.map(([s, F]) => [s + this.plusR, F]).filter(p => p[0] > .012).map(([r, F]) => [1e-4 / (r * r) * 1e3, F * 1e3]) : R.map(([s, F]) => [s * 100, F * 1e3]); } // cm und mN; 1/r² in 10⁻³ cm⁻²
  plot(g, x0, y0, x1, y1, hell, px) {
    const F = hell ? TINTE : FARBEN, text = hell ? '#33383d' : '#b9bcb8', netz = hell ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.12)', achse = hell ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.45)', D = this.reihen.map(R => this.punkte(R)), alle = D.flat(), schritt = (w, n) => { const r = w / n, p = 10 ** Math.floor(Math.log10(r)); return [1, 2, 5, 10].find(k => k * p >= r - 1e-12) * p; };
    let X = this.art ? Math.max(10, ...alle.map(p => p[0])) * 1.04 : 30, hi = Math.max(1, ...alle.map(p => p[1])), lo = Math.min(0, ...alle.map(p => p[1])); if (lo > -.15) lo = 0; else if (hi <= 1 && !alle.some(p => p[1] > .3)) hi = .2; const dy = schritt(hi - lo, 4), dx = schritt(X, 5); hi = Math.ceil(hi / dy - 1e-9) * dy; lo = Math.floor(lo / dy + 1e-9) * dy; const PX = x => x0 + (x1 - x0) * x / X, PY = y => y0 - (y0 - y1) * (y - lo) / (hi - lo);
    g.lineWidth = px / 11; for (let y = lo; y <= hi + 1e-9; y += dy) { g.strokeStyle = abs(y) < 1e-9 ? achse : netz; strich(g, x0, PY(y), x1, PY(y)); schrift(g, zahl(y, dy < .1 ? 2 : dy < 1 ? 1 : 0), x0 - px * .6, PY(y), px, text, 500, 'right'); } for (let x = 0; x <= X + 1e-9; x += dx) { g.strokeStyle = x ? netz : achse; strich(g, PX(x), y0, PX(x), y1); schrift(g, zahl(x), PX(x), y0 + px, px, text, 500); }
    schrift(g, 'F in mN', x0 - px * 2.4, y1 - px * 1.3, px, text, 600, 'left'); schrift(g, this.art ? (this.plusR ? `1/(s + ${zahl(this.plusR * 100, 1)} cm)² in 10⁻³/cm²` : '1/s² in 10⁻³/cm²') : 's in cm', x1, y0 + px * 2.35, px, text, 600, 'right');
    g.save(); g.beginPath(); g.rect(x0 - 2, y1 - 4, x1 - x0 + 4, y0 - y1 + 8); g.clip(); D.forEach((P, i) => { g.fillStyle = F[i]; for (const [x, y] of P) { g.beginPath(); g.arc(PX(x), PY(y), px * .23, 0, 7); g.fill(); } }); g.restore();
    let steigung = null; const P = D.at(-1); if (this.art && P?.length > 7) { const n = P.length, mx = P.reduce((a, p) => a + p[0], 0) / n, my = P.reduce((a, p) => a + p[1], 0) / n, m = P.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / P.reduce((a, p) => a + (p[0] - mx) ** 2, 0), b = my - m * mx; if (isFinite(m)) { g.save(); g.beginPath(); g.rect(x0, y1, x1 - x0, y0 - y1); g.clip(); g.strokeStyle = hell ? '#5a6066' : '#d6d9d6'; g.lineWidth = px / 9; g.setLineDash([px * .5, px * .35]); strich(g, PX(0), PY(b), PX(X), PY(b + m * X)); g.setLineDash([]); g.restore(); steigung = m * 1e3; } }
    if (D.length > 1) D.forEach((_, i) => { const x = x1 - (D.length - i) * px * 2.2; g.fillStyle = F[i]; g.beginPath(); g.arc(x, y1 - px * 1.3, px * .32, 0, 7); g.fill(); schrift(g, String(i + 1), x + px * .9, y1 - px * 1.3, px, text, 600); }); return steigung;
  }
  diagramm(g, b, h) { g.fillStyle = '#14171a'; g.fillRect(0, 0, b, h); const m = this.plot(g, 38, h - 34, b - 12, 30, false, 11); if (m !== null) schrift(g, `Steigung ${zahl(m, 0)} mN·cm²`, 44, 40, 11, '#eceeec', 600, 'left'); if (!this.reihen.length) schrift(g, 'noch keine Messwerte', b / 2 + 14, h / 2 - 8, 12, '#8b8f8c', 500); }
  male(g) { // Bildschirm des Laptops, angelehnt an CASSY Lab
    const b = 1160, h = 696; g.fillStyle = '#f4f5f6'; g.fillRect(0, 0, b, h); g.fillStyle = '#ffffff'; g.fillRect(0, 0, b, 30); ['Datei', 'Messung', 'Tabelle', 'Diagramm', 'Fenster', 'Hilfe'].forEach((t, i) => schrift(g, t, 16 + i * 92, 15, 15, '#4a4f54', 500, 'left')); g.fillStyle = '#e6e9ec'; g.fillRect(0, 30, b, 34); for (let i = 0; i < 16; i++) { g.fillStyle = ['#8fa2b4', '#c47c5a', '#7fa889'][i % 3]; g.fillRect(16 + i * 30, 39, 16, 16); }
    const feld = (y, t, w) => { g.fillStyle = '#ffffff'; g.fillRect(8, y, 232, 92); g.strokeStyle = '#c3c8cd'; g.lineWidth = 2; g.strokeRect(8, y, 232, 92); g.fillStyle = '#d7e3ef'; g.fillRect(9, y + 1, 230, 24); schrift(g, t, 16, y + 13, 14, '#33383d', 600, 'left'); schrift(g, w, 124, y + 58, 30, '#16181a', 700); }; feld(72, 'Weg s (A)', this.strom ? `s = ${zahl(this.sAnzeige * 100, 2)} cm` : 'kein CASSY'); feld(172, 'Kraft F (B)', this.strom ? `F = ${zahl(this.FAnzeige * 1e3, 2)} mN` : 'kein CASSY');
    g.fillStyle = '#ffffff'; g.fillRect(8, 272, 232, 416); schrift(g, 's in cm', 66, 288, 15, '#33383d', 600); schrift(g, 'F in mN', 178, 288, 15, '#33383d', 600); g.strokeStyle = '#d3d7da'; g.lineWidth = 1; strich(g, 8, 302, 240, 302); (this.reihen.at(-1) || []).slice(-17).forEach(([s, F], i) => { schrift(g, zahl(s * 100, 2), 92, 316 + i * 22, 15, '#33383d', 500, 'right'); schrift(g, zahl(F * 1e3, 2), 206, 316 + i * 22, 15, '#33383d', 500, 'right'); });
    g.fillStyle = '#ffffff'; g.fillRect(248, 72, 700, 616); this.plot(g, 318, 620, 928, 122, true, 20); g.fillStyle = '#ffffff'; g.fillRect(956, 72, 196, 616); schrift(g, 'Einstellungen', 968, 90, 16, '#33383d', 700, 'left'); ['Sensor-CASSY 2', '  Eingang A: BMW-Box', '  Eingang B: Kraftsensor', 'Rechner', '  Weg s', '  Kraft F', 'Darstellungen', '  Kraft über s', '  Kraft über 1/r²'].forEach((t, i) => schrift(g, t.trim(), 968 + (t[0] === ' ' ? 16 : 0), 120 + i * 25, 14, '#4a4f54', t[0] === ' ' ? 500 : 600, 'left')); if (this.misst) { g.fillStyle = '#c0392b'; g.beginPath(); g.arc(976, 660, 7, 0, 7); g.fill(); schrift(g, 'Messung läuft', 992, 660, 15, '#c0392b', 600, 'left'); }
  }
  schritt(dt) { const neu = this.pflege(dt); if (neu === null) return false; if (this.app.geraeteplatz.geraet === this) this.rechne(Math.min(dt, .1)); return (this.zeige(dt) || neu) && this.app.steuerung.raum === this.raum; }
}
let versuch = null;
export function baueCoulomb(app) { versuch = new Coulombversuch(app); }
export const coulombSchritt = dt => versuch?.schritt(dt) || false;
