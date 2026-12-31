// Gravitations-Drehwaage nach Cavendish aus Schrank A314-4 (Foto 121730). Sie ist hinten an der Schrankwand
// festgeschraubt und bleibt dort. Ein Laser auf einem Stativ vor dem Schrank trifft den Spiegel am
// Drehbalken, der Laserpunkt wandert vorn an der Tafel über eine Skala. Werden die großen Bleikugeln umgeschwenkt,
// lässt sich die Gravitationskonstante auf drei Wegen bestimmen: aus der Beschleunigung am
// Anfang, aus dem Endausschlag und aus der gedämpften Schwingung.
import * as THREE from 'three';
import { neueMaterialien, leinwand } from './material.js';
import { MODELLE } from './modelle.js';
import { schrift, ring, kugel, seiten, reihe, tief, quer } from './nachbau.js';
import { lage } from './mechanikteile.js';
import { knopf, tasten } from './messgeraete.js';
import { Bodenplatz, tabelle } from './bodenplatz.js';
import { werkbank, zahl, klemm, weich, schein, leuchten } from './versuchsaufbau.js';
import { diagramm } from './diagramm.js';
import { schraenke, schalte } from './schrank.js';
import { GERAEUSCH as Ton } from './ton.js';
import { amTerminal } from './bodenkabel.js';

const { PI, sin, cos, abs, hypot, atan2, round, min, max } = Math;
// ---------------------------------------------------------------- Rechnung (auch von werkzeuge/pruefe_cavendish.mjs benutzt)
// M große, m kleine Kugeln; d Drehachse–kleine Kugel, b Abstand der Kugelmitten in Endlage, T Schwingungsdauer; L Lichtweg Spiegel–Tafel
export const CW = { G: 6.674e-11, M: 1.5, m: .015, d: .05, b: .0465, T: 600, daempfung: .001, L: 9.4 };
const TRAEGE = 2 * CW.m * CW.d ** 2, RICHT = 4 * PI * PI * TRAEGE / CW.T ** 2, WEITE = hypot(CW.d, CW.b);
export const LAGE = [atan2(CW.b, CW.d), PI - atan2(CW.b, CW.d)];     // Winkel des Schwenkarms in Endlage I und II
export function moment(arm, phi = 0) { // Drehmoment aller vier Kugelpaare auf den Balken, wenn der Schwenkarm unter dem Winkel arm steht
  let D = 0; for (const u of [1, -1]) { const x = u * CW.d * cos(phi), y = u * CW.d * sin(phi); for (const v of [1, -1]) { const a = v * WEITE * cos(arm) - x, b = v * WEITE * sin(arm) - y, r = hypot(a, b), F = CW.G * CW.M * CW.m / r ** 2; D += (x * b - y * a) / r * F; } } return D;
}
export const ruhewinkel = i => { let p = 0; for (let k = 0; k < 6; k++) p = moment(LAGE[i], p) / RICHT; return p; };
export function rechne(z, dt, arm) { // z = [Winkel, Winkelgeschwindigkeit]; Schritte von höchstens 0,5 s, die Schwingung dauert zehn Minuten
  const n = Math.max(1, Math.ceil(dt / .5)), h = dt / n, f = (p, v) => (moment(arm, p) - RICHT * p) / TRAEGE - 2 * CW.daempfung * v; for (let i = 0; i < n; i++) { const a = f(z[0], z[1]), b = f(z[0] + z[1] * h / 2, z[1] + a * h / 2); z[0] += (z[1] + a * h / 2) * h; z[1] += b * h; } return z;
}
export const ausschlag = phi => 2 * CW.L * phi;                       // Weg des Lichtpunkts in Metern: Der Spiegel dreht um phi, der Strahl um 2·phi
// Auswertung wie im Unterricht: S in m, t und T in s
export const ausBeschleunigung = steigung => steigung * CW.b ** 2 * CW.d / (2 * CW.M * CW.L), ausEndlage = (S, T) => PI ** 2 * CW.b ** 2 * CW.d * S / (CW.M * T * T * CW.L);
export function steigung(punkte) { let a = 0, b = 0; for (const [x, y] of punkte) { a += x * y; b += x * x; } return b ? a / b : 0; } // Ursprungsgerade
// ---------------------------------------------------------------- Ende der Rechnung

const Y = .19, R = .067, KR = .0316, GROSS = .0076;                  // Gehäusemitte, Gehäuseradius, große und kleine Kugel
neueMaterialien({
  waagegrau: { color: '#c3c7c6', roughness: .42 }, waageweiss: { color: '#eceeec', roughness: .34 }, waageinnen: { color: '#30343a', roughness: .8 }, bleischwarz: { color: '#1c1d20', roughness: .38, metalness: .25 }, bleimatt: { color: '#55585c', roughness: .5, metalness: .4 }, styroporblock: { color: '#f2f4f3', roughness: .95 }, bandrolle: { color: '#d8344a', roughness: .5 }, laserschwarz: { color: '#17181b', roughness: .4 },
  laserschild: { map: () => leinwand(420, 210, (g, b, h) => { g.fillStyle = '#f6cf1d'; g.fillRect(0, 0, b, h); g.strokeStyle = '#15161a'; g.lineWidth = 7; g.strokeRect(8, 8, b - 16, h - 16); schrift(g, 'LASERSTRAHLUNG', b / 2, 52, 36, '#15161a', 800); schrift(g, 'Nicht in den Strahl blicken', b / 2, 104, 26, '#15161a', 600); schrift(g, 'Laserklasse 2', b / 2, 156, 34, '#15161a', 800); }), roughness: .5 },
  tafelskala: { map: () => leinwand(3600, 120, (g, b, h) => { g.fillStyle = '#f7f6f0'; g.fillRect(0, 0, b, h); for (let i = 0; i < 12; i += 2) { g.fillStyle = '#d8383a'; g.fillRect(i * 300, 0, 300, 34); } for (let i = 0; i <= 120; i++) { const x = i * 30; g.fillStyle = '#17181b'; g.fillRect(x - 1.5, 34, 3, i % 5 ? 22 : i % 10 ? 32 : 40); if (i % 10 === 0) schrift(g, i, klemm(x, 34, b - 40), 97, 42, '#17181b', 800); } }), roughness: .8 },
  skalenband: { map: () => leinwand(2400, 80, (g, b, h) => { g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, b, h); for (let i = 0; i < 10; i += 2) { g.fillStyle = '#cf3b3d'; g.fillRect(i * 240, 8, 240, h - 16); } g.fillStyle = '#17181b'; for (let i = 0; i <= 100; i++) g.fillRect(i * 24 - 1, 0, 2, i % 5 ? 12 : 26); }), roughness: .8 },
  waagenheft: { map: () => leinwand(594, 260, (g, b, h) => { g.fillStyle = '#f5f4ef'; g.fillRect(0, 0, b, h); schrift(g, 'Gravitations-Drehwaage', 24, 44, 28, '#22262b', 700, 'left'); schrift(g, 'Gebrauchsanweisung', 24, 78, 18, '#4b5056', 500, 'left'); g.fillStyle = '#d8474a'; g.fillRect(b - 170, 24, 140, 150); g.fillStyle = '#9a9ea2'; for (let i = 0; i < 6; i++) g.fillRect(24, 112 + i * 20, i % 3 === 2 ? 180 : 330, 6); }), roughness: .85 },
});
const scheibe = (() => { let g = null; return () => g ||= (() => { // Frontplatte mit zwei runden Fenstern, Schlitz für den Balken und Fenster für den Spiegel
  const f = new THREE.Shape(); f.absarc(0, 0, R - .003, 0, 2 * PI); for (const v of seiten) { const q = new THREE.Path(); q.absarc(v * CW.d, 0, .0125, 0, 2 * PI, true); f.holes.push(q); } const q = new THREE.Path(), r = .0072; q.moveTo(-r, -.012); q.absarc(0, -.012, r, PI, 2 * PI); q.lineTo(r, .046); q.absarc(0, .046, r, 0, PI); q.lineTo(-r, -.012); f.holes.push(q);
  for (const v of seiten) { const p = new THREE.Path(), a = min(v * .0092, v * .0355), e = max(v * .0092, v * .0355); p.moveTo(a, -.0028); p.lineTo(a, .0028); p.lineTo(e, .0028); p.lineTo(e, -.0028); f.holes.push(p); } return new THREE.ExtrudeGeometry(f, { depth: .0022, bevelEnabled: false, curveSegments: 40 }); })(); })();
export function gestell(s) { // alles, was sich nicht bewegt; Ursprung: Mitte der Waage auf dem Regalboden, die Wand liegt 0,11 m dahinter
  for (const v of seiten) lage(s, [0, .052, -.05], [.32, 0, v * .52], q => q.kasten('geraet', .024, .115, .016, 0, -.03, 0).kasten('grau', .012, .1, .018, 0, -.03, 0)); for (const v of seiten) s.zyl('schwarz', .012, .016, v * .058, .009, -.022, { n: 20 }); s.kasten('geraet', .07, .03, .03, 0, .075, -.062).zyl('chrom', .006, .12, 0, .075, 0, { n: 18 });
  s.kasten('geraet', .026, .03, .05, 0, .07, -.026).zyl('schwarz', .008, .024, .026, .07, -.012, { ...quer, n: 14 }).zyl('chrom', .003, .03, -.022, .07, -.03, { ...quer, n: 10 });
  for (const y of [.36, .075]) { s.kasten('metall', .06, .022, .003, 0, y, -.1055).kasten('metall', .012, .02, .1, 0, y, -.055); for (const v of seiten) s.zyl('chrom', .0045, .004, v * .021, y, -.1025, { ...tief, n: 6 }); } ring(s, 'metall', .0105, .0025, 0, .36, 0, PI / 2); // Haltewinkel an der Schrankwand
  s.dazu('waageweiss', new THREE.CylinderGeometry(R, R, .027, 72, 1, true).rotateX(PI / 2), 0, Y, 0); for (const z of seiten) ring(s, 'waagegrau', R, .0022, 0, Y, z * .0135); s.zyl('waageinnen', R - .001, .002, 0, Y, -.011, { ...tief, n: 60 }).zyl('waageweiss', R - .001, .002, 0, Y, -.0128, { ...tief, n: 60 }).dazu('waageweiss', scheibe().clone(), 0, Y, .0105).zyl('glas', R - .003, .0008, 0, Y, .0132, { ...tief, n: 60 });
  for (const i of reihe(4)) { const a = PI / 4 + i * PI / 2; s.zyl('chrom', .0036, .031, cos(a) * R, Y + sin(a) * R, 0, { ...tief, n: 16 }); }
  s.zyl('waagegrau', .0105, .02, 0, Y + R + .008, 0, { n: 24 }).zyl('waagegrau', .0074, .238, 0, Y + R + .13, 0, { n: 24 }).zyl('waageweiss', .0115, .011, 0, Y + R + .252, 0, { n: 30 }).zyl('messing', .004, .018, 0, Y + R + .266, 0, { n: 16 }).zyl('schwarz', .0045, .013, -.0145, Y + R + .243, 0, { ...quer, n: 14 }); s.zyl('waagegrau', .012, .012, 0, Y - R - .008, 0, { n: 24 });
}
export function balken(s) { // Drehbalken mit den beiden kleinen Bleikugeln, Spiegel und Band
  s.zyl('metall', .0011, 2 * CW.d, 0, 0, 0, { ...quer, n: 10 }); for (const v of seiten) kugel(s, 'bleimatt', GROSS, v * CW.d, 0, 0, 24); s.kasten('schwarz', .0035, .036, .002, 0, .008, 0).kasten('spiegelblank', .0105, .0105, .001, 0, .012, .0032).kasten('messing', .0005, .026, .0004, 0, .036, 0);
}
export function schwenkarm(s, mitKugeln) { // Ursprung in Gehäusemitte
  const y = -R - .014; s.zyl('waagegrau', .015, .008, 0, y, 0, { n: 28 }).kasten('waagegrau', 2 * WEITE, .006, .017, 0, y - .001, 0); for (const v of seiten) { const x = v * WEITE; s.zyl('waageweiss', .0185, .044, x, y + .024, 0, { n: 36, offen: true }).zyl('waagegrau', .0185, .004, x, y + .003, 0, { n: 36 }); ring(s, 'waageweiss', .0178, .0012, x, y + .046, 0, PI / 2); if (mitKugeln) kugel(s, 'bleischwarz', KR, x, 0, 0, 40); }
}
const ganze = (s, mit) => { gestell(s); lage(s, [0, Y, 0], [0, 0, 0], balken); lage(s, [0, Y, 0], [0, -LAGE[0], 0], q => schwenkarm(q, mit)); };
MODELLE.drehwaage = { baue: s => ganze(s, false), schatten: [.3] };
MODELLE.schaumblock = { baue: s => { s.kasten('styroporblock', .1, .034, .19, 0, .017, 0); for (const z of seiten) { s.dazu('styroporblock', new THREE.CylinderGeometry(KR + .003, KR + .003, .008, 36, 1, true), 0, .038, z * .044); ring(s, 'styroporblock', KR + .006, .005, 0, .037, z * .044, PI / 2); } }, schatten: [.4] };
MODELLE.bleikugeln = { baue: s => { for (const z of seiten) kugel(s, 'bleischwarz', KR, 0, KR, z * .044, 40); }, schatten: [.4] };
MODELLE.klebeband = { baue: s => { ring(s, 'bandrolle', .019, .0065, 0, .0075, 0, PI / 2); s.zyl('papier', .0135, .013, 0, .0068, 0, { n: 28, offen: true }); }, schatten: [.3] };
MODELLE.skalenband = { baue: s => { s.dazu('skalenband', new THREE.PlaneGeometry(.62, .02).rotateX(-PI / 2), 0, .001, 0); }, schatten: [.1] };
MODELLE.waagenheft = { baue: s => { s.kasten('papier', .297, .003, .13, 0, .0015, 0); s.dazu('waagenheft', new THREE.PlaneGeometry(.295, .129).rotateX(-PI / 2), 0, .0034, 0); }, schatten: [.25], blick: 1.1 };
MODELLE.linsefassung = { baue: s => { s.kasten('laserschwarz', .055, .008, .045, 0, .004, 0); ring(s, 'messing', .0165, .003, 0, .0115, 0, PI / 2); s.zyl('glas', .0155, .003, 0, .0115, 0, { n: 32 }); }, schatten: [.3] };
// Laser auf einem Dreibein; Ursprung am Boden, der Strahl geht nach hinten (-z) aus der Spitze
const LASER = { y: 1.609, z: -.1 };
function laserstativ(s, neig = 0) {
  for (const i of reihe(3)) { const a = PI / 2 + i * 2 * PI / 3, x = cos(a) * .33, z = sin(a) * .33; s.rohr('laserschwarz', [[cos(a) * .028, 1.12, sin(a) * .028], [cos(a) * .19, .56, sin(a) * .19]], .0115, 12, false).rohr('alu', [[cos(a) * .18, .6, sin(a) * .18], [x, .012, z]], .0085, 12, false).zyl('schwarz', .014, .02, x, .01, z, { n: 14 }).rohr('grau', [[0, .62, 0], [cos(a) * .165, .65, sin(a) * .165]], .0045, 8, false); }
  s.zyl('laserschwarz', .034, .05, 0, 1.13, 0, { n: 24 }).zyl('alu', .0125, .92, 0, 1.02, 0, { n: 20 }).zyl('laserschwarz', .018, .03, 0, 1.47, 0, { n: 20 }).kasten('laserschwarz', .06, .012, .07, 0, 1.545, 0).zyl('laserschwarz', .008, .06, 0, 1.51, 0, { n: 14 }).zyl('schwarz', .006, .12, .05, 1.5, .03, { ...quer, n: 12 });
  lage(s, [0, LASER.y, 0], [neig, .104, 0], q => { q.zyl('laserschwarz', .022, .19, 0, 0, 0, { ...tief, n: 36 }).zyl('metall', .0226, .026, 0, 0, -.045, { ...tief, n: 36 }).zyl('laserschwarz', .025, .012, 0, 0, .09, { ...tief, n: 36 }).zyl('laserschwarz', .025, .012, 0, 0, -.09, { ...tief, n: 36 }).zyl('rot', .003, .002, 0, 0, -.097, { ...tief, n: 12 }).kasten('laserschwarz', .03, .02, .06, 0, -.03, 0); q.dazu('laserschild', new THREE.PlaneGeometry(.06, .03).rotateX(-PI / 2), 0, .0224, .03); q.dazu('laserschild', new THREE.PlaneGeometry(.06, .03).rotateY(PI / 2), .0224, 0, .03); });
  s.rohr('schwarz', [[0, LASER.y - .01, .1], [0, 1.45, .16], [.02, 1.0, .1], [.05, .5, .14], [.1, .03, .22], [.02, .008, .3]], .0032, 30);
}
MODELLE.cavendish = { baue: s => laserstativ(s, .031), schatten: [.12] };

// ---------------------------------------------------------------- Der Versuch
const METHODEN = ['Beschleunigung', 'Endausschlag', 'Schwingung'], RAFFER = [1, 10, 60], ALLE = [0, 10, 30];
const minuten = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')} min`;
export class Cavendish extends amTerminal(Bodenplatz) {
  leuchtet = true;                                                    // der Laser; ohne Strom fehlt der Punkt an der Tafel
  netzweg() { return [[.04, .01, .287], [.02, .008, .3]]; }
  zieheKabel(dt) { if (!this.stromAus('leuchtet') && this.strom) this.leuchtet = true; return super.zieheKabel(dt); }
  titel = 'Gravitationsdrehwaage nach Cavendish';
  get art() { return this.methode; }                                  // für das Tafelbild
  wissen = '<li><b>Aufbau</b> · Zwei kleine Bleikugeln hängen an einem dünnen Band. Zwei große Kugeln ziehen sie an. Der Spiegel am Balken lenkt den Laserpunkt an der Tafel ab.</li><li><b>Beschleunigungsmethode</b> · Direkt nach dem Umschwenken bewegen sich die kleinen Kugeln gleichmäßig beschleunigt. Trage den Weg S gegen t² auf. Nur die ersten 90 Sekunden taugen dafür, danach bremst das Band.</li><li><b>Endausschlagsmethode</b> · Warte, bis der Punkt wieder ruht. S ist der Abstand der beiden Ruhelagen. Die Schwingungsdauer brauchst du auch.</li><li><b>Schwingungsmethode</b> · Du musst nicht bis zur Ruhe warten: Aus drei Umkehrpunkten nacheinander folgt die neue Ruhelage (x₁ + 2·x₂ + x₃) : 4.</li><li><b>Lichtzeiger</b> · Dreht sich der Spiegel um einen Winkel, dreht sich der Strahl um das Doppelte.</li><li><b>Zu klein gemessen?</b> · Jede große Kugel zieht auch an der entfernten kleinen Kugel, und zwar in die falsche Richtung. Das macht 7 bis 8 % aus.</li>';
  ort = { raum: 'A314', x: 4.355, z: 1.105, g: 0, stellen: [[4.355, 1.105]], radius: .22, nachbarn: ['riesenpendel'], nur: 'Die Drehwaage ist in A314 im Schrank festgeschraubt. Baue den Versuch dort auf.', voll: 'Vor dem Schrank mit der Drehwaage muss Platz für den Laser sein.' };
  constructor(app) {
    super(); const dabei = t => ['drehwaage', 'bleikugeln', 'skalenband'].includes(t.modell) || (t.modell === 'lampe' && t.bogen.bild === '121730'); this.richteEin(app, { name: 'Gravitationsdrehwaage mit Laser', kurz: 'Cavendish-Versuch', modell: 'cavendish', mass: [.7, 1.65, .7], teile: t => dabei(t) || t.modell === 'drehwaageAlt', einzeln: dabei, leiste: [0, 0, 0] }); this.t.griffmass = [.3, 1.6, .3]; this.t.u = ['drehwaage']; this.schrank = schraenke.find(s => s.id === 'A314-4'); this.beginne();
    const M = (...n) => () => n.includes(this.methode);
    this.felder = [
      this.wahl('Methode', 'methode', METHODEN, i => { this.methode = i; this.vonVorn(); }),
      tasten(knopf(() => this.ziel ? 'Zurück in Lage I' : 'Bleikugeln umschwenken', () => this.schwenke(), true, () => this.faehrt), knopf('Von vorn', () => this.vonVorn())),
      { art: 'werte', liste: [['Zeit seit dem Umschwenken', () => this.uhr === null ? '–' : minuten(this.uhr)]] },
      this.wahl('Zeitraffer', 'raffer', RAFFER.map(r => r + '×')), this.wahl('Blick', 'sicht', ['Skala an der Tafel', 'Drehwaage', 'Laser'], i => { this.sicht = i; this.app.geraeteplatz.passe(true); }),
      tasten(knopf(() => this.methode === 2 ? 'Umkehrpunkt notieren' : 'Stand notieren', () => this.notiere(), true), knopf('Tabelle leeren', () => { this.liste = []; }, false, () => !this.liste.length)), this.wahl('Von selbst notieren', 'von', ['nein', ...ALLE.slice(1).map(s => `alle ${s} s`)]),
      { art: 'bild', name: 'Messwerttabelle', b: 340, h: 196, zeichne: (g, b, h) => tabelle(g, b, h, [['Lage', 34], ['t / s', 118], ['Skala / cm', 212], ['S / cm', 300]], this.liste.slice(-8).map(q => [q.lage ? 'II' : 'I', q.t === null ? 'vorher' : zahl(q.t), zahl(q.x, 1), q.t === null ? '0' : zahl(abs(q.x - q.null), 1)])), wenn: () => this.liste.length > 0 },
      { ...this.wahl('Diagramm', 'quadrat', ['S über t', 'S über t²']), wenn: M(0) }, { art: 'bild', name: 'Diagramm der Messwerte', b: 340, h: 210, zeichne: (g, b, h) => this.kurve(g, b, h) },
      { ...tasten(knopf(() => this.gerade ? 'Gerade entfernen' : 'Ausgleichsgerade', () => { this.gerade = !this.gerade; }, false, () => !this.quadrat || this.punkte.length < 3)), wenn: M(0) },
      { art: 'werte', liste: [['Große Kugel M', () => '1,50 kg'], ['Abstand der Kugelmitten b', () => '46,5 mm'], ['Achse bis kleine Kugel d', () => '50 mm'], ['Spiegel bis Tafel L', () => zahl(CW.L, 2) + ' m'], [() => this.gerade && this.quadrat && this.methode === 0 && this.punkte.length > 2 ? 'Steigung S / t²' : 'Strahlengang', () => this.gerade && this.quadrat && this.methode === 0 && this.punkte.length > 2 ? zahl(steigung(this.punkte.map(([t, s]) => [t * t, s])) * 10, 4) + ' mm/s²' : this.strahl ? 'eingeblendet' : 'unsichtbar']] },
      tasten(knopf(() => this.strahl ? 'Strahl ausblenden' : 'Strahl einblenden', () => { this.strahl = !this.strahl; this.zeige(); })),
    ];
  }
  beginne() { Object.assign(this, { methode: 0, raffer: 1, sicht: 0, von: 0, quadrat: 1, gerade: false, strahl: false, wackeln: 0 }); this.vonVorn(); }
  vonVorn() { Object.assign(this, { arm: LAGE[0], ziel: 0, faehrt: false, z: [ruhewinkel(0), 0], uhr: null, liste: [], gerade: false, naechste: 0 }); this.raffer = [1, 2, 2][this.methode]; this.quadrat = 1; this.zeige?.(); this.app?.unruhe(600); }
  schwenke() { if (this.liste.at(-1)?.t !== null || this.liste.at(-1).lage !== this.ziel) this.notiere(true); this.ziel = 1 - this.ziel; this.faehrt = true; this.uhr = null; this.nullstand = this.skala; this.naechste = ALLE[this.von] || 0; Ton.rutscht(); this.app.unruhe(900); }
  get stand() { return ausschlag(this.z[0]); }                      // Weg des Lichtpunkts in m, von der Mitte aus
  get skala() { return round((60 + this.stand * 100) * 10) / 10; }  // abgelesen in cm, auf den Millimeter
  notiere(vorher = false) { if (!this.leuchtet) return; this.liste.push({ lage: this.ziel, t: vorher || this.uhr === null ? null : this.uhr, x: this.skala, null: this.nullstand ?? this.skala }); if (this.liste.length > 260) this.liste.shift(); if (!vorher) Ton.riegel(); }
  get punkte() { const i = this.liste.findLastIndex(q => q.t === null); return this.liste.slice(i + 1).filter(q => q.t !== null).map(q => [q.t, abs(q.x - q.null)]); }
  tasten = { KeyL: () => { if (!this.faehrt) this.schwenke(); } };
  leer(an) { if (an) this.notiere(); }
  tipp() {
    if (!this.leuchtet) return 'Der Laser hat keinen Strom. Schalte die Steckdosen am Bedienfeld ein.'; if (this.faehrt) return 'Die Bleikugeln schwenken langsam herum. Sie dürfen das Gehäuse nicht berühren.'; if (this.uhr === null) return 'Notiere zuerst den Stand des Laserpunkts. Schwenke dann die großen Bleikugeln um.';
    if (this.methode === 0) return this.uhr < 100 ? 'Notiere jetzt alle 10 Sekunden, wo der Punkt steht. Die Leertaste geht schneller.' : 'Nach anderthalb Minuten wird die Kurve flacher. Für die Beschleunigung zählen nur die ersten Punkte.'; if (this.methode === 1) return this.uhr < 3000 ? 'Der Punkt schwingt noch. Warte, bis er ruht, und notiere dann die neue Ruhelage.' : 'Der Punkt ruht. Wie weit liegen die beiden Ruhelagen auseinander?';
    return 'Notiere jeden Umkehrpunkt. Zwischen zwei Umkehrpunkten liegt eine halbe Schwingungsdauer.';
  }
  geheHin() { this.app.steuerung.setze(3.6, 1.75, -2.55 + PI, .02); this.app.unruhe(1500); }
  stelleAuf(...w) { const r = super.stelleAuf(...w); if (this.schrank) schalte(this.schrank, 1); return r; }
  raeumeEin() { super.raeumeEin(); if (this.schrank) schalte(this.schrank, 0); }
  blick() {
    const w = this.t.ort.g; if (this.sicht === 1) return { mitte: this.ortWaage(0, .02, 0), w, a: .32, b: .14, breite: .42, hoch: .3, von: .4, bis: 1.2 }; if (this.sicht === 2) return { mitte: this.welt(-.05, 1.5, -.35), w, a: .75, b: .16, breite: 1.5, hoch: 1.1, von: 1.2, bis: 2.4 };
    return { mitte: this.T?.skala?.getWorldPosition(new THREE.Vector3()) || this.welt(-.7, 1.94, 8.4), w, a: PI, b: .04, breite: 1.35, hoch: .7, von: .8, bis: 2.2 };
  }
  ortWaage(x, y, z) { return this.T.waage.localToWorld(new THREE.Vector3(x, Y + y, z)); }
  kurve(g, b, h) {
    const P = this.punkte, f = '#ffd35a'; if (this.methode === 0) { const q = !!this.quadrat, m = steigung(P.map(([t, s]) => [t * t, s])); diagramm(g, b, h, { x: q ? [0, 14400, 't² in s²'] : [0, 120, 't in s'], y: [0, 24, 'S in cm'], nx: 6, rand: [38, 18, 12, 26] }, [...q && this.gerade && P.length > 2 ? [{ farbe: '#7fd0ff', linie: true, punkte: [[0, 0], [14400, m * 14400]] }] : [], { farbe: f, punkte: P.map(([t, s]) => [q ? t * t : t, s]) }]); return; }
    const ab = this.liste.findLastIndex(q => q.t === null), L = this.liste.slice(max(0, ab)).map(q => [(q.t || 0) / 60, q.x]); diagramm(g, b, h, { x: [0, max(60, ...L.map(q => q[0])), 't in min'], y: [0, 120, 'Skala in cm'], nx: 6, ny: 6, rand: [38, 18, 12, 26] }, [{ farbe: '#4f7386', linie: true, dick: 1.2, punkte: this.methode === 1 ? L : [] }, { farbe: f, punkte: L, r: L.length > 40 ? 2 : 3.6 }]);
  }
  // ------------------------------------------------------------ Aufbau
  baueTeile(g, k, raum) {
    const W = werkbank(g, k, raum), T = this.T = {}, O = this.ort, S = this.schrank, W0 = new THREE.Vector3(...WAAGENPLATZ); S.drin.updateWorldMatrix(true, false); S.drin.localToWorld(W0); const p = [W0.x - O.x, W0.y, W0.z - O.z]; // Lage der Waage, vom Laserstativ aus gemessen
    T.waage = new THREE.Group(); T.waage.position.set(...p); g.add(T.waage); W.gruppe(gestell, 0, 0, 0, T.waage); T.balken = W.gruppe(balken, 0, Y, 0, T.waage); T.arm = W.gruppe(s => schwenkarm(s, true), 0, Y, 0, T.waage);
    const zT = 9.545 - O.z, xM = p[0], yM = p[1] + Y + .012, von = [0, LASER.y, LASER.z], fx = (0 - xM) / (0 - p[2]), X0 = xM - fx * (zT - p[2]), Y1 = 1.932; // Spiegelbild: gleicher Winkel auf der anderen Seite
    Object.assign(this, { spiegelOrt: [xM, yM, p[2] + .012], punktOrt: [X0, Y1, zT], von }); T.skala = W.gruppe(s => { s.dazu('tafelskala', new THREE.PlaneGeometry(1.2, .04).rotateY(PI), 0, -.026, 0); for (const v of seiten) s.dazu('bandrolle', new THREE.PlaneGeometry(.02, .05).rotateY(PI), v * .598, -.026, .0004 - .001); }, X0, Y1, zT);
    T.punkt = W.eben(new THREE.CircleGeometry(.0042, 24).rotateY(PI), leuchten({ color: '#ff4a36' }), X0, Y1, zT - .004); T.hof = W.punkt(.05, '#ff2a18', X0, Y1, zT - .012); T.fleck = W.punkt(.02, '#ff2a18', ...this.spiegelOrt); T.fleck.position.z += .006;
    const faden = () => { const n = W.eben(new THREE.CylinderGeometry(.0011, .0011, 1, 6).rotateX(PI / 2), schein({ color: '#ff3a26', opacity: .55 }), 0, 0, 0); n.visible = false; return n; }; T.strahl = [faden(), faden()];
    this.griff(T.arm, [.2, .12, .2], [0, -.03, 0], () => 'Bleikugeln umschwenken', () => { if (!this.faehrt) this.schwenke(); }); this.zeige();
  }
  zeige() {
    const T = this.T; if (!T?.arm) return; T.arm.rotation.y = -this.arm; T.balken.rotation.y = -this.z[0]; const [x, y, z] = this.punktOrt, zt = .0003 * sin(this.wackeln * 9.1) + .0002 * sin(this.wackeln * 23.7), X = x - this.stand + zt; // Der Spiegel dreht sich um phi, der Strahl zur anderen Seite um 2·phi
    T.punkt.position.set(X, y, z - .004); T.hof.position.set(X, y, z - .012); T.punkt.visible = T.hof.visible = T.fleck.visible = this.leuchtet;
    T.strahl.forEach((n, i) => { n.visible = this.strahl && this.leuchtet; if (!n.visible) return; const a = new THREE.Vector3(...(i ? [X, y, z] : this.von)), b = new THREE.Vector3(...this.spiegelOrt), d = b.clone().sub(a); n.scale.z = d.length(); n.position.copy(a).addScaledVector(d, .5); n.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize()); });
  }
  aktualisiere(dt) {
    this.wackeln += dt; const f = this.faehrt ? 1 : RAFFER[this.raffer]; if (this.faehrt) { const e = LAGE[this.ziel], v = (LAGE[1] - LAGE[0]) / 3.2, war = this.arm; this.arm += klemm(e - this.arm, -v * dt, v * dt); if ((war - PI / 2) * (this.arm - PI / 2) <= 0 && this.uhr === null) this.uhr = 0; else if (this.uhr !== null) this.uhr += dt; rechne(this.z, dt, this.arm); if (this.arm === e) { this.faehrt = false; Ton.riegel(); } }
    else { let rest = dt * f; const s = ALLE[this.von]; while (rest > 0) { const bis = s && this.uhr !== null && this.naechste ? min(rest, max(1e-6, this.naechste - this.uhr)) : rest; rechne(this.z, bis, this.arm); if (this.uhr !== null) this.uhr += bis; rest -= bis; if (s && this.uhr !== null) { if (!this.naechste) this.naechste = (Math.floor(this.uhr / s) + 1) * s; else if (this.uhr >= this.naechste - 1e-5) { this.uhr = this.naechste; this.naechste += s; if (this.liste.length < 250) this.notiere2(); } } } }
    this.zeige(); return true;
  }
  notiere2() { if (!this.leuchtet) return; this.liste.push({ lage: this.ziel, t: this.uhr, x: this.skala, null: this.nullstand ?? this.skala }); }
}
// Stelle im Schrank: x von links, Regalboden, z von der Vorderkante nach hinten (auch fachinhalt.js)
export const WAAGENPLATZ = [.585, 1.347, -.385];
